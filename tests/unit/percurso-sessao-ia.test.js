const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const nucleo = n => require(path.join(__dirname, '../../assets/core', n));
const C = nucleo('conversaIa.js'), E = nucleo('estudo.js'), EST = nucleo('estado.js'), PL = nucleo('plano.js'), N = nucleo('nivelamento.js');
const curso = require('../../data/curso.json');

const dia = '2026-12-07', t0 = '2026-12-07T13:00:00.000Z';
const comFala30 = () => {
  const s = EST.vazio();
  s.plano = { v: 1, config: { ...PL.padrao(), conversa: true, objetivo: 'fala' }, hoje: PL.novoDia(dia), tempos: {} };
  s.conversaIa = { v: 1, n: 30, ultima: '2026-12-01' };
  return s;
};

test('nivelamento ordena percurso a partir da aula escolhida e pula aulas já concluídas', () => {
  const aulas = curso.aulas;
  const seq = N.ordenar(aulas, 41);
  assert.equal(seq[0].id, 41);
  assert.equal(seq[1].id, 42);
  assert.equal(seq.at(-1).id, 40);
  const done = new Set([42]);
  const prox = seq.filter(a => !done.has(a.id)).slice(0, 3).map(a => a.id);
  assert.deepEqual(prox, [41, 43, 44]);
});

test('sessão de 20 min com objetivo fala e 30 conversas reserva e credita 5 min (300s)', () => {
  const s = comFala30();
  assert.equal(C.minutos(s), 20);
  const etapas = E.montar({ minutos: 20, revisar: 0, palavras: 0, erros: 0, aulas: [{ id: 41, min: 30 }], frases: 0, conversa: null, passeio: 0, vida: false, ia: C.minutos(s) });
  const ia = etapas.find(e => e.tipo === 'ia');
  assert.equal(ia.min, 5);

  const ss = E.comecar(s, 20, etapas, dia, t0);
  assert.equal(C.duracao(s, dia), 5);
  assert.equal(ss.etapas.at(-1).min, 5);

  const sid = 'ia-abc123def456';
  C.vincular(s, sid, 5);
  assert.equal(C.registrar(s, dia, sid), 5);
  assert.equal(s.plano.hoje.conversa, 300);
  assert.equal(s.plano.hoje.ativo, 300);
  assert.equal(ss.etapas.at(-1).seg, 300);
  assert.deepEqual(EST.validarCompleto(s), []);
});

test('avaliação importada após o fim da sessão usa a duração vinculada ao id (5 min), não a do perfil (20 min)', () => {
  const s = comFala30();
  const etapas = E.montar({ minutos: 20, revisar: 0, palavras: 0, erros: 0, aulas: [{ id: 41, min: 30 }], frases: 0, conversa: null, passeio: 0, vida: false, ia: C.minutos(s) });
  E.comecar(s, 20, etapas, dia, t0);
  const sidSessao = 'ia-sessao123456';
  C.vincular(s, sidSessao, 5);
  E.encerrar(s, dia);
  assert.equal(s.estudo.atual, null);

  // Nova conversa avulsa depois do fim da sessão usa a estimativa do perfil (20 min)
  assert.equal(C.duracao(s, dia), 20);
  const sidAvulsa = 'ia-avulsa123456';
  C.vincular(s, sidAvulsa, 20);

  // Mesmo após abrir uma conversa avulsa, importar o id da sessão encerrada credita 5 min (300s)
  assert.equal(C.registrar(s, dia, sidSessao), 5);
  assert.equal(s.plano.hoje.conversa, 300);
  assert.equal(s.plano.hoje.ativo, 300);
  assert.equal(s.conversaIa.n, 31);
  // Segunda chamada no mesmo dia não credita de novo
  assert.equal(C.registrar(s, dia, sidSessao), 0);
  assert.equal(C.registrar(s, dia, sidAvulsa), 0);
  assert.equal(s.plano.hoje.conversa, 300);
  assert.deepEqual(EST.validarCompleto(s), []);
});

test('estudo.ia mantém compatibilidade com estado antigo e valida entradas inválidas', () => {
  const s = EST.vazio();
  E.de(s);
  assert.equal(E.valido(s.estudo), true);
  for (let i = 0; i < 45; i++) C.vincular(s, `ia-${String(i).padStart(12, '0')}`, 5);
  assert.ok(Object.keys(s.estudo.ia).length <= 40);
  assert.deepEqual(EST.validarCompleto(s), []);

  const invalido = EST.vazio();
  invalido.estudo = { v: 1, minutos: 20, atual: null, dias: {}, ia: { ruim: 5 } };
  assert.equal(E.valido(invalido.estudo), false);
  const zero = EST.vazio();
  zero.estudo = { v: 1, minutos: 20, atual: null, dias: {}, ia: { 'ia-abc123def456': 0 } };
  assert.equal(E.valido(zero.estudo), false);
});
