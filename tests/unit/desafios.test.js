const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../../assets/core/desafios.js');
const E = require('../../assets/core/estado.js');
const B = require('../../assets/core/bolso.js');
const F = require('../../assets/core/fluencia.js');
const A = require('../../assets/core/acervo.js');
const CURSO = require('../../data/curso.json');

const HOJE = '2026-12-29';

test('desafios semanais contam apenas os últimos 7 dias a partir do estado existente', () => {
  const e = E.vazio();
  const antes = JSON.stringify(e);
  const sVazia = D.semana(e, HOJE);
  assert.equal(sVazia.length, 6);
  assert.ok(sVazia.every(m => m.atual === 0 && !m.concluida));
  assert.equal(JSON.stringify(e), antes, 'leitura pura não altera o estado');

  // Dentro da janela (2026-12-23 .. 2026-12-29) e fora da janela (2026-12-22)
  e.aulas[1] = { status: 'concluido', data: '2026-12-28' };
  e.aulas[2] = { status: 'concluido', data: '2026-12-22' };
  e.fsrs.revlog.push(
    { aula: 1, t: '2026-12-24T14:00:00Z', nota: 3 },
    { aula: 2, t: '2026-12-25T14:00:00Z', nota: 3 },
    { aula: 3, t: '2026-12-20T14:00:00Z', nota: 3 }
  );
  e.escuta = { v: 1, dias: { '2026-12-23': [600, 300], '2026-12-22': [3600, 0] } };
  e.fala = { v: 1, dias: { '2026-12-27': { n: 10, s: 60 }, '2026-12-22': { n: 50, s: 200 } }, cartoes: {}, conversas: {}, sons: {}, minutos: [] };
  e.sombra = { v: 1, dias: { '2026-12-29': 6 }, aulas: {} };
  e.vocab = { v: 1, itens: {
    casa: { forma: 'casa', pt: 'casa', en: 'La casa.', enPt: '', aula: 1, vid: null, ini: null, fim: null, criada: '2026-12-26T12:00:00Z', cartao: null, n: 0, erros: 0, ultima: null },
    pane: { forma: 'pane', pt: 'pão', en: 'Il pane.', enPt: '', aula: 1, vid: null, ini: null, fim: null, criada: '2026-12-10T12:00:00Z', cartao: null, n: 1, erros: 0, ultima: '2026-12-29T12:00:00Z' },
    vino: { forma: 'vino', pt: 'vinho', en: 'Il vino.', enPt: '', aula: 1, vid: null, ini: null, fim: null, criada: '2026-12-10T12:00:00Z', cartao: null, n: 0, erros: 0, ultima: null }
  } };
  e.fluencia = F.vazio();
  e.fluencia.diario['2026-12-26'] = 'Oggi studio italiano.';
  e.fluencia.diario['2026-12-22'] = 'Antigo';
  e.bolso = B.vazio();
  e.bolso.notas.push({ tipo: 'Frase', dia: '2026-12-29', texto: 'Buongiorno!' });

  const metas = Object.fromEntries(D.semana(e, HOJE).map(m => [m.id, m]));
  assert.equal(metas.dias.atual, 7);
  assert.equal(metas.dias.concluida, true);
  assert.equal(metas.aulas.atual, 3);
  assert.equal(metas.aulas.concluida, true);
  assert.equal(metas.escuta.atual, 15);
  assert.equal(metas.escuta.concluida, true);
  assert.equal(metas.falas.atual, 16);
  assert.equal(metas.falas.concluida, true);
  assert.equal(metas.palavras.atual, 2);
  assert.equal(metas.palavras.concluida, false);
  assert.equal(metas.escrita.atual, 2);
  assert.equal(metas.escrita.concluida, true);
  assert.deepEqual(E.validarCompleto(e), []);
});

test('certificado só libera quando todas as aulas do curso estão concluídas', () => {
  const e = E.vazio();
  for (const a of CURSO.aulas.slice(0, -1)) e.aulas[a.id] = { status: 'concluido', data: HOJE };
  assert.equal(D.cursoConcluido(e, CURSO), false);
  let cert = D.certificado(e, CURSO, HOJE);
  assert.equal(cert.liberado, false);
  assert.equal(cert.concluidas, CURSO.aulas.length - 1);
  assert.equal(cert.total, CURSO.aulas.length);

  const ultima = CURSO.aulas.at(-1);
  e.aulas[ultima.id] = { status: 'pendente', data: '' };
  assert.equal(D.cursoConcluido(e, CURSO), false);

  e.aulas[ultima.id] = { status: 'concluido', data: HOJE };
  assert.equal(D.cursoConcluido(e, CURSO), true);
  cert = D.certificado(e, CURSO, HOJE);
  assert.deepEqual(cert, { liberado: true, concluidas: CURSO.aulas.length, total: CURSO.aulas.length, data: HOJE });
});

test('conquistas e cartões formatam singular/plural sem persistir estado', () => {
  const e = E.vazio();
  e.aulas[1] = { status: 'concluido', data: HOJE };
  e.acervo = { ...A.vazio(), concluidas: ['roma', 'firenze'] };
  e.fluencia = F.vazio();
  e.fluencia.cenas.lucia = HOJE;

  const lista = Object.fromEntries(D.conquistas(e, CURSO, HOJE).map(c => [c.id, c]));
  assert.equal(lista.aulas.valor, 1);
  assert.equal(D.rotulo(lista.aulas), 'aula concluída');
  assert.equal(lista.missoes.valor, 2);
  assert.equal(D.rotulo(lista.missoes), 'missões cumpridas');
  assert.equal(lista.sequencia.valor, 1);
  assert.equal(lista.personagens.valor, 1);
  assert.deepEqual(D.cartao(lista.missoes), {
    titulo: 'Palácio do Italiano',
    valor: '2',
    rotulo: 'missões cumpridas',
    lema: 'Passo dopo passo!'
  });
});

test('desafio acompanha a meta pessoal de dias',()=>{
  const e=E.vazio();
  e.fluencia={...F.vazio(),meta:1,dias:[HOJE]};
  const meta=D.semana(e,HOJE).find(x=>x.id==='dias');
  assert.equal(meta.meta,1);
  assert.equal(meta.concluida,true);
});
