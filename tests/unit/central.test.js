// Central, professor, atalhos e retomada: regras puras.
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../../assets/core/central.js');
const E = require('../../assets/core/estado.js');
const ES = require('../../assets/core/estudo.js');
const CURSO = require('../../data/curso.json');
const DIA = '2026-12-29';
const copia = x => JSON.parse(JSON.stringify(x));
const soma = r => r.etapas.reduce((n, e) => n + e.min, 0);
const AULA = { num: 4, titulo: 'Saudações básicas' };

test('todo roteiro soma o tempo pedido, em qualquer objetivo e com qualquer pendência', () => {
  for (const objetivo of Object.keys(C.OBJETIVOS)) for (const min of C.TEMPOS) for (let k = 0; k < 16; k++) {
    const c = { ...C.vazio(), objetivo, min };
    c.roteiro = C.montar(c, { dia: DIA, revisar: k & 1, erros: k & 2, palavras: k & 4, aula: k & 8 ? AULA : null });
    assert.equal(soma(c.roteiro), min, `${objetivo} ${min} ${k}`);
    assert.ok(C.valido(c), `${objetivo} ${min} ${k}`);
  }
});

test('o roteiro lembra primeiro, depois avança e termina no objetivo', () => {
  const c = { ...C.vazio(), objetivo: 'viagem', min: 20 };
  assert.deepEqual(C.montar(c, { dia: DIA, revisar: 2, erros: 3, palavras: 1, aula: AULA }).etapas.map(e => e.h), ['revisar', 'treino', 'aula-4', 'viagem']);
});

test('confirmar avança e alterna a atividade; pular não entra no histórico', () => {
  const c = { ...C.vazio(), min: 10 }, d = { dia: DIA, revisar: 1, aula: AULA };
  c.roteiro = C.montar(c, d);
  assert.equal(C.avancar(c, DIA, false), false);
  assert.deepEqual(c.historico, []);
  assert.equal(C.avancar(c, DIA), true);
  assert.equal(c.roteiro, null);
  assert.deepEqual(c.historico, [{ dia: DIA, h: 'falar' }]);
  assert.equal(C.montar(c, d).etapas.at(-1).h, 'ouvido');
  c.historico = Array.from({ length: C.MAX_HISTORICO }, () => ({ dia: DIA, h: 'falar' }));
  c.roteiro = C.montar(c, d); C.avancar(c, DIA);
  assert.equal(c.historico.length, C.MAX_HISTORICO);
  assert.ok(C.valido(c));
});

test('validação recusa valores fora do formato', () => {
  assert.ok(C.valido(C.vazio()));
  const c = { ...C.vazio(), roteiro: C.montar(C.vazio(), { dia: DIA, aula: AULA }) };
  const quebras = [x => { x.v = 2; }, x => { x.objetivo = 'toString'; }, x => { x.min = 15; }, x => { x.roteiro.i = 9; }, x => { x.roteiro.dia = '2026-02-31'; },
    x => { x.roteiro.etapas[0].h = '" onclick="x'; }, x => { x.roteiro.etapas = []; }, x => { x.atalhos = ['falar', 'falar']; },
    x => { x.atalhos = ['a', 'b', 'c', 'd', 'e', 'f']; }, x => { x.historico = null; }];
  for (const q of quebras) { const x = copia(c); q(x); assert.equal(C.valido(x), false, String(q)); }
  for (const x of [null, undefined, [], 'x']) assert.equal(C.valido(x), false);
});

test('a coleção opcional passa pela validação e pelo saneamento do estado', () => {
  const e = E.vazio();
  assert.deepEqual(E.validarCompleto(e), []);
  e.central = { ...C.vazio(), atalhos: ['verbos'] };
  assert.deepEqual(E.validarCompleto(e), []);
  assert.deepEqual(E.sanear(e).estado.central, e.central);
  e.central.min = 7;
  assert.ok(E.validarCompleto(e).length);
});

test('atalhos: sugeridos pelo objetivo, no máximo cinco e com ordem própria', () => {
  for (const o of Object.values(C.OBJETIVOS)) {
    assert.equal(new Set(o.atalhos).size, 5);
    for (const h of [...o.atalhos, ...o.atividades]) assert.ok(C.destino(h), h);
    for (const id of o.aulas) assert.ok(CURSO.aulas.some(a => a.id === id), String(id));
  }
  for (const h of ['ouvido', 'dicionario', 'verbos', 'caderno', 'guia']) assert.ok(C.destino(h), h);
  const l = ['falar', 'verbos'];
  assert.deepEqual(C.mudarAtalhos(l, 'subir', 'verbos'), ['verbos', 'falar']);
  assert.deepEqual(C.mudarAtalhos(l, 'subir', 'falar'), l);
  assert.deepEqual(C.mudarAtalhos(l, 'remover', 'falar'), ['verbos']);
  assert.deepEqual(C.mudarAtalhos(l, 'adicionar', 'nao-existe'), l);
  assert.equal(C.mudarAtalhos(C.OBJETIVOS.geral.atalhos, 'adicionar', 'plano').length, 5);
  assert.deepEqual(C.atalhos({ ...C.vazio(), atalhos: [] }), []);
  assert.deepEqual(C.atalhos({ ...C.vazio(), atalhos: ['saiu-do-app', 'guia'] }).map(x => x.h), ['guia']);
});

test('o foco soma questões e erros por aula e ignora recuperação espaçada e referência perdida', () => {
  const f = C.focos([{ ref: 'a003-x1', erros: 1 }, { ref: 'a005-x1', erros: 2 }, { ref: 'a005-x2', erros: 2 }, { ref: 'C:3', erros: 1 }, { ref: 'a007-x1', erros: 0 }, { ref: 'zzz-x9', erros: 9 }], CURSO.aulas);
  assert.deepEqual(f.map(x => [x.aula.id, x.questoes, x.erros]), [[5, 2, 4], [3, 2, 2]]);
  assert.deepEqual(['a012-p3', 'F:8', 'C:9', 'x'].map(C.aulaDaRef), [12, 8, 9, null]);
});

test('retomar: sessão, revisão, roteiro e aula aberta, nessa ordem', () => {
  const e = E.vazio();
  assert.deepEqual(C.retomar(e, CURSO.aulas, DIA).map(x => [x.tipo, x.h]), [['proxima', 'aula-1']]);
  e.aulas = { 1: { status: 'concluido', data: DIA }, 2: { status: 'pendente', pct: 30 }, 3: { status: 'pendente', viu: true }, 4: { status: 'pendente', pct: 0 } };
  e.eventos = [{ id: 'e1', k: 'tentativa', t: '2026-12-28T10:00:00Z', q: 'a003-x1', aula: 3, ok: true }];
  assert.deepEqual(C.retomar(e, CURSO.aulas, DIA).map(x => x.h), ['aula-3', 'aula-2'], 'a última mexida vem antes; visitar não é começar');
  ES.comecar(e, 20, [{ tipo: 'vida', min: 2, seg: 0 }], DIA, `${DIA}T10:00:00Z`);
  e.revisaoAtual = { aula: 1 };
  e.central = { ...C.vazio(), roteiro: C.montar(C.vazio(), { dia: DIA, aula: AULA }) };
  const l = C.retomar(e, CURSO.aulas, DIA);
  assert.deepEqual(l.map(x => x.tipo), ['sessao', 'revisao', 'roteiro', 'aula', 'aula']);
  assert.equal(l[0].h, 'falar-minuto-aula-1');
  assert.equal(C.retomar(e, CURSO.aulas, '2026-12-30')[0].tipo, 'revisao', 'a sessão de ontem não continua; o roteiro continua');
});

test('toda etapa do Estudar agora tem endereço', () => {
  for (const tipo of ES.TIPOS) {
    const h = C.destinoSessao({ i: 0, etapas: [{ tipo, aula: 2, conversa: 1 }] }, CURSO.aulas, E.vazio());
    assert.match(h, /^[a-z][a-z0-9-]*$/); assert.notEqual(h, 'palacio', tipo);
  }
});

test('com o curso completo não há aula a retomar', () => {
  const e = E.vazio();
  for (const a of CURSO.aulas) e.aulas[a.id] = { status: 'concluido', data: DIA };
  assert.deepEqual(C.retomar(e, CURSO.aulas, DIA), []);
});

test('uma questão repetida muitas vezes não domina duas dificuldades distintas',()=>{
  const focos=C.focos([{ref:'a003-x1',erros:50},{ref:'a003-x2',erros:1},
    {ref:'a005-x1',erros:4},{ref:'a005-x2',erros:4}],CURSO.aulas);
  assert.deepEqual(focos.map(x=>x.aula.id),[5,3]);
});
