const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../../assets/core/fluencia.js');
const E = require('../../assets/core/estado.js');

test('diário, cenas e sons entram na cópia e são validados',()=>{
  const e=E.vazio(), f=e.fluencia=F.vazio();
  f.diario['2026-12-25']='Oggi è Natale.';
  f.cenas.lucia='2026-12-25';
  f.sons['ti-di']={dia:'2026-12-25',nota:'repetir'};
  assert.deepEqual(E.validarCompleto(e),[]);
  assert.deepEqual(E.sanear(e).estado.fluencia,f);
  assert.equal(F.valido({...f,meta:8}),false);
  assert.equal(F.valido({...f,diario:{'2026-02-30':'x'}}),false);
  assert.equal(F.valido({...f,notas:'x'.repeat(1501)}),false);
  assert.notEqual(F.tema('2026-12-25'),F.tema('2026-12-26'));
});
test('comparação inclui a virada do ano, sem duplicar dias ou contar ajuda como acerto',()=>{
  const e=E.vazio(), f=e.fluencia=F.vazio();
  f.dias=['2026-12-30','2027-01-01'];
  f.diario['2027-01-01']='Ciao';
  e.escuta={v:1,dias:{'2026-12-31':[40,80],'2026-12-21':[600,0]}};
  e.eventos=[true,false].map(assist=>({k:'tentativa',t:'2026-12-31T12:00:00Z',n:1,ok:true,assist}));
  const a=F.periodo(e,'2027-01-01',7);
  assert.equal(a.ativos.size,3);
  assert.equal(a.escuta,120);
  assert.equal(a.total,1);
  assert.equal(a.dias[0],'2026-12-26');
});
test('um ano de propostas, três turnos por personagem e desafios mensais estáveis',()=>{
  const dias = Array.from({length:365},(_,i)=>new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
  assert.equal(new Set(dias.map(F.tema)).size,365);
  assert.equal(new Set(F.pessoas.map(p=>p.id)).size,8);
  assert.ok(F.pessoas.every(p=>p.perguntas.length===3));
  assert.equal(F.doMes('2026-12-01'), F.doMes('2026-12-31'));
  assert.notEqual(F.doMes('2026-12-31'), F.doMes('2027-01-01'));
  for (const x of F.biblioteca) {
    for (const q of [x.leitura,x.escuta]) assert.equal(new Set(q).size,4);
  }
});
test('desafio não aceita resultado de outro mês e contestação não entra na taxa',()=>{
  const e=E.vazio(), f=e.fluencia=F.vazio();
  f.desafios['2026-12']={dia:'2026-12-10',leitura:true,escuta:false,apoio:true};
  assert.equal(F.valido(f),true);
  f.desafios['2026-12'].dia='2027-01-10';
  assert.equal(F.valido(f),false);
  e.eventos.push({k:'tentativa', t:'2026-12-10T12:00:00Z', n:1, ok:false, contestada:true});
  assert.equal(F.periodo(e,'2026-12-11',7).total,0);
});
