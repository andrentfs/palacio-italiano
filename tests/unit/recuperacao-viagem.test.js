const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../assets/core/treino.js');
const A = require('../../assets/core/acervo.js');
const E = require('../../assets/core/estado.js');
const curso = require('../../data/curso.json');
const q = 'a003-x1', questoes = new Map([[q, { v: 1 }]]);
const dia = n => new Date(2026, 11, n, 12);
const evento = (n, dados = {}) => ({ q, t: dia(n).toISOString(), k: 'tentativa', n: 1, ctx: 'treino', ok: true, assist: false, v: 1, ...dados });

test('recuperação usa três dias locais diferentes e só devolve a questão no dia seguinte', () => {
  const e = E.vazio();
  e.eventos.push(evento(1), evento(1), evento(2, { assist: true }), evento(2, { n: 2 }));
  const antes = JSON.stringify(e);
  assert.equal(T.pendentes(e, curso, dia(1)).length, 0);
  assert.equal(T.recuperacoes(e.eventos, questoes, dia(2)).get(q).dias, 1);
  assert.deepEqual(T.pendentes(e, curso, dia(3)).map(x => x.ref), [q]);
  assert.equal(JSON.stringify(e), antes);
  e.eventos.push(evento(3), evento(4));
  assert.equal(T.recuperacoes(e.eventos, questoes, dia(5)).get(q).dias, 3);
  assert.deepEqual(T.pendentes(e, curso, dia(5)), []);
});

test('erro reinicia a sequência, contestação e versões antigas não a alteram', () => {
  const eventos = [evento(4, { ok: false, contestada: true }), evento(1), evento(2),
    evento(3, { ok: false, v: 2 }), evento(5, { k: 'pulou', motivo: 'sem-voz' })];
  assert.equal(T.recuperacoes(eventos, questoes, dia(5)).get(q).dias, 2);
  eventos.push(evento(6, { ok: false, ctx: 'revisao' }), evento(7));
  assert.equal(T.recuperacoes(eventos, questoes, dia(7)).get(q).dias, 1);
});

test('acervo opcional sobrevive ao backup e rejeita referências e listas inválidas', () => {
  const e = E.vazio();
  e.acervo = A.vazio();
  A.alternar(e.acervo.favoritos, 'roma');
  e.acervo.listas.push({ nome: 'Viagem', itens: ['a16', 'roma'] });
  assert.deepEqual(E.validarCompleto(JSON.parse(JSON.stringify(e))), []);
  assert.equal(A.norm('  CAFÉ '), 'cafe');
  e.acervo.concluidas.push('a16');
  assert.ok(E.validarCompleto(e).includes('acervo inválido'));
  assert.equal(A.valido({ ...A.vazio(), listas: [null] }), false);
});

test('cada missão tem dois caminhos distintos e referências válidas', () => {
  for (const m of A.missoes) {
    assert.ok(m.aulas.every(id => curso.aulas.some(x => x.id === id)));
    assert.equal(new Set(m.opcoes.map(o => o[2])).size, 2);
    for (const o of m.opcoes) assert.notEqual(o[3], o[4]);
  }
});
