const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../assets/core/portuliano.js');
const curso = require('../../data/curso.json').aulas;

test('nenhuma frase certa do curso é acusada de portuliano', () => {
  const frases = curso.flatMap(a => [...a.exemplos, ...a.exercicios.filter(e => ['erro', 'traduzir'].includes(e.tipo)).flatMap(e => e.resposta)]);
  assert.ok(frases.length > 1000);
  for (const f of frases) assert.deepEqual(P.verificar(f), [], f);
});

test('aponta os erros mais comuns de quem fala português, e só eles', () => {
  for (const [frase, sugestao] of [['Me chiamo Ana', 'mi chiamo'], ['Me piace la pizza', 'mi piace'], ['Vado lavorare domani', 'vado a lavorare'], ['Io trabalho in banca', 'lavoro'], ['Ho andato al mare', 'essere + andato'], ['Io sono trenta anni', 'ho … anni']])
    assert.equal(P.verificar(frase)[0]?.sugestao, sugestao, frase);
  for (const certa of ['A me piace la pizza.', 'Anche a te piace?', 'Non me lo ricordo.', 'Com’è bello!', "C'è il sole."]) assert.deepEqual(P.verificar(certa), [], certa);
});
