const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../../assets/core/pratica');
const V = require('../../assets/core/vocabulario');
const dic = require('../../data/dicionario.json');

test('a tentativa só vale na mesma posição, questão e versão', () => {
  const a = { pos: 0, ref: 'q', v: 12, given: 'è', ok: true };
  const s = { pos: 0, fila: ['q', 'q'], respostaAtual: a };
  const obter = () => ({ ex: { v: 12 } });
  assert.equal(P.respostaAtual(s, obter), a);
  assert.equal(P.respostaAtual({ ...s, pos: 1 }, obter), null);
  assert.equal(P.respostaAtual({ ...s, fila: ['outra'] }, obter), null);
  assert.equal(P.respostaAtual(s, () => ({ ex: { v: 13 } })), null);
  const semVersao = { ...s, respostaAtual: { ...a, v: null } };
  assert.equal(P.respostaAtual(semVersao, () => null), null);
  assert.equal(P.respostaAtual(semVersao, () => ({ ex: { tipo: 'cena' } })), semVersao.respostaAtual);
});

test('ditado aceita apóstrofo tipográfico e acento decomposto, preserva a distinção entre e e è', () => {
  const e = { tipo: 'ditado', en: "Dov'è il caffè?" };
  assert.ok(P.confere(e, 'Dov’è il caffè'.normalize('NFD')));
  assert.ok(!P.confere(e, 'Dov’e il caffè'));
  assert.ok(!P.confere({ tipo: 'escolha', resposta: 'Sì' }, 'sì'));
  assert.equal(P.compareWords('Non ho fame', 'Ho fame', String).html, '<s>non</s> <mark>ho</mark> <mark>fame</mark>');
});

test('vocabulário dos exemplos e da legenda preserva a forma usada e encontra a base', () => {
  for (const [forma, base] of [['po', 'poco'], ['prefissi', 'prefisso'], ['notifiche', 'notifica'], ['precedute', 'precedere']]) {
    assert.deepEqual(V.procurar(dic, forma), { forma, base, traducao: dic[base] });
  }
});
