/* Treino livre das frases próprias (área Falar): classificação só de leitura. */
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../../assets/core/fala.js');
const { aulas } = require('../../data/curso.json');

const ok = { t: '2026-12-01T12:00:00.000Z', origem: 'local', motivo: 'ok', assistida: false };
const grupo = s => F.proprias({ aulas: { [aulas[0].id]: s } }, aulas).map(x => x.grupo);

test('só a aprovação limpa conta como aprovada; incorreta fica fora do treino', () => {
  assert.deepEqual(grupo({ frase: 'Io sono di Recife.', veredito: 'correta', correcoes: [ok] }), ['aprovada']);
  assert.deepEqual(grupo({ frase: 'Io sono di Recife.', veredito: 'correta', correcoes: [{ ...ok, assistida: true }] }), ['livre']);
  assert.deepEqual(grupo({ frase: 'Io sono di Recife.', veredito: 'correta' }), ['livre']);
  for (const v of ['', 'inconclusiva', 'nao_avaliada', 'pouco_natural']) assert.deepEqual(grupo({ frase: 'Io sono di Recife.', veredito: v, correcoes: [ok] }), ['livre'], v);
  assert.deepEqual(grupo({ frase: 'Io è di Recife.', veredito: 'incorreta' }), ['revisar']);
});

test('ignora frase vazia ou sem palavras e não altera o estado', () => {
  for (const frase of ['', '   ', '?!', undefined]) assert.deepEqual(grupo({ frase, veredito: '' }), []);
  assert.deepEqual(F.proprias({ aulas: {} }, aulas), []);
  const st = { aulas: { [aulas[0].id]: { frase: ' Ciao a tutti. ', veredito: '' }, [aulas[2].id]: { frase: 'Ho le chiavi.', veredito: '' } } }, antes = structuredClone(st);
  assert.deepEqual(F.proprias(st, aulas).map(x => [x.num, x.it]), [[aulas[2].num, 'Ho le chiavi.'], [aulas[0].num, 'Ciao a tutti.']]);
  assert.deepEqual(st, antes);
});
