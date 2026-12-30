const test=require('node:test');
const assert=require('node:assert/strict');
const C=require('../../assets/core/percurso.js');
const F=require('../../assets/core/forca.js');
const CURSO=require('../../data/curso.json');

test('registro opcional aceita o que o app grava e recusa o resto',()=>{
  const p=C.vazio();
  assert.ok(C.valido(p));
  C.associar(p,1,'  a porta da minha avó  ');
  C.registrar(p,'ambientes','2026-12-29',0);
  C.registrar(p,'dia-29','2026-12-29',2);
  C.registrar(p,'aulas-3','2026-12-29',5);
  assert.equal(p.associacoes[1],'a porta da minha avó');
  assert.ok(C.valido(JSON.parse(JSON.stringify(p))));
  for(const ruim of [null,[],{},{...p,v:2},{...p,associacoes:[]},{...p,associacoes:{x:'a'}},{...p,associacoes:{1:' '}},
    {...p,associacoes:{1:'a'.repeat(C.MAX+1)}},{...p,feitos:{outro:{data:'2026-12-29',erros:0}}},
    {...p,feitos:{'dia-1':{data:'2026-02-30',erros:0}}},{...p,feitos:{'dia-1':{data:'2026-12-29',erros:-1}}},{...p,feitos:{'dia-1':null}}])
    assert.equal(C.valido(ruim),false,JSON.stringify(ruim));
  C.associar(p,1,' ');
  assert.deepEqual(p.associacoes,{});
  C.associar(p,2,'a'.repeat(500));
  assert.ok(C.valido(p));
});
test('percursos seguem a ordem do palácio, inclusive no dia com quatro aulas',()=>{
  assert.deepEqual(C.pontos(CURSO,'ambientes').map(x=>x.nome),CURSO.ambientes.map(a=>a.nome));
  for(const d of new Set(CURSO.aulas.map(a=>a.dia))){
    const xs=C.pontos(CURSO,'dia-'+d);
    assert.deepEqual(xs.map(x=>x.nome),xs[0].env.locais.slice(0,xs.length));
    assert.deepEqual(C.pontos(CURSO,'aulas-'+d),xs);
  }
  assert.equal(C.pontos(CURSO,'dia-29').length,4);
});
test('embaralhar mantém todos os pontos e nunca entrega a ordem certa',()=>{
  for(const s of [()=>0,()=>.5,()=>.999999,Math.random]) for(const n of [2,4,5,8]){
    const r=C.embaralhar(n,s);
    assert.deepEqual([...r].sort((a,b)=>a-b),Array.from({length:n},(_,i)=>i));
    assert.ok(r.some((x,i)=>x!==i));
  }
  assert.deepEqual(C.diferencas([2,0,1],[2,1,0]),[1,2]);
  assert.deepEqual(C.diferencas([2,0,1],[2,0,1]),[]);
});
test('mapa mostra só aulas concluídas, da memória mais fraca para a menos fraca, sem alterar o progresso',()=>{
  const agora=new Date('2026-12-29T12:00:00Z');
  const feita={status:'concluido'};
  const estado={aulas:{1:feita,2:feita,3:feita,4:{status:'pendente'}},fsrs:{cartoes:{
    1:{pendente:true,desde:'2026-12-27'},2:{pendente:true,desde:'2026-12-20'},4:{pendente:true,desde:'2026-12-01'}}}};
  const antes=JSON.stringify(estado);
  const areas=C.mapa(CURSO,estado,id=>F.de(estado.fsrs.cartoes[id],agora));
  assert.equal(areas.length,8);
  assert.equal(areas[0].feitas,3);
  assert.deepEqual(areas[0].fracas.map(x=>x.aula.id),[2,1]);
  assert.equal(areas[0].aulas.find(x=>x.aula.id===3).nivel,'firme');
  assert.equal(areas[0].aulas.find(x=>x.aula.id===4).nivel,'vazia');
  assert.equal(areas[1].feitas,0);
  assert.equal(JSON.stringify(estado),antes);
});
