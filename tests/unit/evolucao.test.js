const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../../assets/core/evolucao.js');
const estado=()=>require('../../assets/core/estado.js').vazio();
const diario=()=>require('../../assets/core/fluencia.js').vazio();

test('resumo mantém o mês inteiro e compara quantidades iguais de dias',()=>{
  const e=estado();
  e.fluencia=diario();
  e.fluencia.dias=['2028-02-29','2028-03-31'];
  const r=E.comparar(e,'2028-03','2028-04-10');
  assert.equal(r.completo.ativos.size,1);
  assert.equal(r.atual.ativos.size,0);
  assert.equal(r.anterior.ativos.size,1);
  assert.equal(r.atual.dias.length,29);
  assert.equal(r.anterior.dias.length,29);
  const jan=E.comparar(e,'2027-01','2027-01-02');
  assert.deepEqual(jan.anterior.dias,['2026-12-01','2026-12-02']);
  assert.deepEqual(jan.atual.dias,['2027-01-01','2027-01-02']);
});

test('portuliano aparece em dois dias, sem frases pessoais na memória externa',()=>{
  const e=estado();
  e.fluencia=diario();
  e.fluencia.diario={'2026-12-10':'Me piace leggere. Me piace il cinema. PRIVADO','2026-12-11':'me piace la musica.'};
  const dias=Object.keys(e.fluencia.diario);
  assert.deepEqual(E.recorrentes(e,dias.slice(0,1)),[]);
  assert.deepEqual(E.recorrentes(e,dias),[{trecho:'me piace',sugestao:'mi piace',dias:2}]);
  const externas=Array.from({length:7},(_,i)=>({dados:{resumo:'Resumo '+i,recomendacoes:['A','B','C'],exercicios:['PRIVADO']}}));
  assert.deepEqual(E.memoria(e,dias[1],[],externas,{}),{});
  const r=E.memoria(e,dias[1],[],externas,{avaliacoes:true,metricas:true,erros:true});
  assert.equal(r.avaliacoesExternasNaoVerificadas.length,5);
  assert.deepEqual(r.avaliacoesExternasNaoVerificadas[0],{resumo:'Resumo 2',recomendacoes:['A','B']});
  assert.equal(r.periodos[1].fim,'2026-11-11');
  assert.doesNotMatch(JSON.stringify(r),/PRIVADO|piace/);
});

test('erros exigem dois dias com primeira tentativa independente na mesma versão',()=>{
  const e=estado(), aulas=[{id:4,num:2,titulo:'Ciao',exercicios:[{id:'a004-x1',v:2}]}];
  const dias=['2026-12-01','2026-12-02'];
  const ev=i=>({k:'tentativa',q:'a004-x1',ok:false,n:1,assist:false,v:2,t:dias[i]+'T12:00:00Z'});
  e.eventos=[ev(0),ev(0),{...ev(1),assist:true},{...ev(1),contestada:true},{...ev(1),n:2},{...ev(1),v:1}];
  assert.deepEqual(E.erros(e,dias,aulas),[]);
  e.eventos.push(ev(1));
  assert.deepEqual(E.erros(e,dias,aulas),[{num:2,titulo:'Ciao',questoes:1}]);
});
