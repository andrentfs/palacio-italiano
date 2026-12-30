const test=require('node:test');
const assert=require('node:assert/strict');
const F=require('../../assets/core/fluencia.js');
const A=require('../../assets/core/acervo.js');
const E=require('../../assets/core/estado.js');

test('P7 tem os volumes por nível, caminhos e identificadores únicos em cada coleção',()=>{
  for (const [itens,n] of [[F.pessoas,5],[F.historias,8],[F.biblioteca,12],[F.simulados,6]]) {
    assert.equal(itens.length,n*5);
    for(const nivel of ['A1','A2','B1','B2','C1']) assert.equal(itens.filter(x=>x.nivel===nivel).length,n,nivel);
  }
  assert.equal(A.missoes.length,100);
  for(const itens of [A.missoes,F.pessoas,F.historias,F.biblioteca,F.simulados]){
    assert.equal(new Set(itens.map(x=>x.id)).size,itens.length);
    for(const x of itens) assert.match(x.id,/^[a-z]+$/);
  }
  for(const item of [...A.missoes,...F.historias]){
    const caminhos=item.caminhos||item.opcoes;
    assert.equal(caminhos.length,2,item.id);
    for(const i of [0,1,2]) assert.notEqual(caminhos[0][i],caminhos[1][i],item.id);
    for(const c of caminhos){
      assert.equal(c.length,item.caminhos?6:5,item.id);
      assert.notEqual(c[3],c[4],item.id);
      assert.ok(c.every(t=>typeof t==='string' && t.trim()),item.id);
    }
  }
  for(const campo of ['texto','audio','titulo']){
    const obras=[...F.simulados,...F.biblioteca];
    assert.equal(new Set(obras.map(x=>x[campo])).size,90,campo);
  }
});

test('calendário preserva 2027 e oferece 60 atividades diferentes até 2031',()=>{
  const ciclo=Array.from({length:60},(_,i)=>F.doMes(new Date(Date.UTC(2027,i,1)).toISOString().slice(0,10)));
  assert.equal(new Set(ciclo).size,60);
  for(let i=0;i<12;i++) assert.equal(ciclo[i],F.biblioteca[(i+4)%12]);
  assert.equal(F.doMes('2032-01-01'),ciclo[0]);
});

test('backup aceita atividades novas e preserva chaves antigas sem confundir tipos',()=>{
  const e=E.vazio(), a=e.acervo=A.vazio();
  a.favoritos=['a16','roma',...A.praticas.map(x=>x.id)];
  a.concluidas=A.missoes.map(x=>x.id);
  assert.equal(a.favoritos.length,157);
  assert.deepEqual(E.validarCompleto(e),[]);
  assert.deepEqual(E.sanear(e).estado.acervo,a);
  assert.equal(A.valido({...a,concluidas:['historia-gatto']}),false);
  assert.equal(A.valido({...a,favoritos:['simulados-inexistente']}),false);
});
