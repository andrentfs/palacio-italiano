const test=require('node:test');
const assert=require('node:assert/strict');
const B=require('../../assets/core/bolso.js');
const E=require('../../assets/core/estado.js');

test('caderno e favoritos sobrevivem ao backup e rejeitam registros inválidos',()=>{
  const e=E.vazio(), b=e.bolso=B.vazio();
  b.notas.push({tipo:'Regra',dia:'2026-12-29',texto:'lo zaino'});
  b.favoritos.push(B.guia[0][1][0][0]);
  assert.deepEqual(E.validarCompleto(e),[]);
  assert.deepEqual(E.sanear(e).estado.bolso,b);
  assert.equal(B.valido({...b,favoritos:['desconhecido']}),false);
  assert.equal(B.valido({...b,notas:Array(501).fill(b.notas[0])}),false);
  b.notas[0].dia='2026-02-30';
  assert.equal(B.valido(b),false);
});
test('ditado preserva acentos, apóstrofos e consoantes duplas',()=>{
  assert.deepEqual(B.lacuna('La stazione è qui.'),['La ____ è qui.','stazione']);
  assert.equal(B.normal('Dov’è?'),B.normal("dov'è"));
  assert.notEqual(B.normal('è'),B.normal('e'));
  assert.notEqual(B.normal('pala'),B.normal('palla'));
});
test('últimos cem erros sem duplicação e recuperação por ditado',()=>{
  const b=B.vazio();
  for(let i=0;i<=100;i++) B.registrar(b,'Frase '+i,false);
  B.registrar(b,'Frase 1',false);
  assert.equal(b.erros.length,100);
  assert.equal(b.erros[0],'Frase 1');
  assert.ok(B.valido(b));
  B.registrar(b,'Frase 1',true);
  assert.equal(b.erros.length,99);
});
