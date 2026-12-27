/* Recuperação do progresso danificado e importação de cópias (docs/revisao-aprendizagem.md, seção 2). */
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../assets/core/estado.js');
const F = require('../../assets/core/fsrs.js');
const R = require('../../assets/core/revisao.js');
const lib = require('../../' + F.CAMINHO_LIB);
const copia = x => JSON.parse(JSON.stringify(x));

/** Progresso produzido pelo próprio fluxo: aulas 1 e 2 concluídas, a 1 revisada duas vezes e a 2 uma. */
async function progresso() {
  const ag = await F.criarAgendador(lib), e = E.vazio();
  for (const a of [1, 2]) { e.aulas[a] = { status: 'concluido', data: '2026-12-01', voz: {} }; E.marcarParaRevisao(e, a, '2026-12-01'); }
  e.erros = { 'a001-x1': 2 };
  for (const [sessao, aula, t, nota] of [['s1', 1, '2026-12-03T13:00:00.000Z', 3], ['s2', 2, '2026-12-04T13:00:00.000Z', 1], ['s3', 1, '2026-12-08T13:00:00.000Z', 3]]) {
    const q = `a00${aula}-x1`, s = R.iniciarCartao(aula, [q], t, sessao, { [q]: 1 });
    E.registrarEvento(e, { k: 'tentativa', t, q, aula, ctx: 'revisao', sessao, ok: nota > 1, v: 1 });
    R.tentar(s, q, nota > 1);
    const antes = e.fsrs.cartoes[aula].cartao || null;
    R.aplicarRevisao(e, s, nota, await ag.revisar(antes, nota, new Date(t), aula), ag.descricao, t, antes);
  }
  assert.deepEqual(E.validarCompleto(e), []);
  return copia(e);       // como um arquivo: no estado vivo, o cartão e o `depois` são o mesmo objeto
}
const PENDENTE = { pendente: true, desde: '2026-12-01', origem: 'recuperacao' };

test('progresso íntegro passa sem nenhuma mudança', async () => {
  const e = await progresso(), t = E.prepararTroca(e);
  assert.equal(t.situacao, 'integro'); assert.deepEqual(t.estado, e);
  const s = E.sanear(e); assert.deepEqual(s.estado, e); assert.deepEqual(s.problemas, []);
});

test('cartão com vencimento inválido volta do `depois` da última revisão, com o original guardado', async () => {
  const e = await progresso(), certo = copia(e.fsrs.cartoes['1']);
  e.fsrs.cartoes['1'].cartao.dueAt = 'amanhã';
  const danificado = copia(e), t = E.prepararTroca(e);
  assert.deepEqual(e, danificado, 'a entrada não é alterada');
  assert.equal(t.situacao, 'recuperado'); assert.deepEqual(t.recuperados, [1]); assert.deepEqual(t.perdas, []);
  assert.deepEqual(t.estado.fsrs.cartoes['1'], certo);
  assert.deepEqual(t.estado.fsrs.revlog, e.fsrs.revlog); assert.deepEqual(t.estado.eventos, e.eventos);
  assert.equal(t.estado.quarentena.cartoes['1'].cartao.dueAt, 'amanhã');
});

test('cartão ausente ou diferente do histórico também é refeito', async () => {
  for (const f of [e => { delete e.fsrs.cartoes['1']; }, e => { e.fsrs.cartoes['1'].cartao.stability = 99; }, e => { e.fsrs.cartoes['1'] = { pendente: true, desde: null }; }]) {
    const e = await progresso(), certo = copia(e.fsrs.cartoes['1']); f(e);
    const t = E.prepararTroca(e);
    assert.equal(t.situacao, 'recuperado'); assert.deepEqual(t.estado.fsrs.cartoes['1'], certo);
    assert.deepEqual(E.sanear(t.estado).problemas, [], 'idempotente');
  }
});

test('sem última revisão íntegra e inequívoca, a aula fica pendente e nenhuma nota é criada', async () => {
  const casos = {
    'depois danificado': e => { e.fsrs.revlog[2].depois.dueAt = 'x'; },
    'depois ausente': e => { delete e.fsrs.revlog[2].depois; },
    'depois de outro instante': e => { e.fsrs.revlog[2].depois.lastReviewAt = '2026-12-07T13:00:00.000Z'; },
    'última linha sem nota': e => { delete e.fsrs.revlog[2].nota; },
    'linha de data ilegível': e => { e.fsrs.revlog[2].t = '?'; },
    'linha de aula ilegível': e => { e.fsrs.revlog[2].aula = 'um'; },
    'duas revisões no mesmo instante': e => { e.fsrs.revlog.push({ ...copia(e.fsrs.revlog[2]), sessao: 's9', nota: 1, eventos: [] }); },
    'mesma sessão com conteúdos diferentes': e => { e.fsrs.revlog.push({ ...copia(e.fsrs.revlog[2]), nota: 1 }); },
  };
  for (const [nome, f] of Object.entries(casos)) {
    const e = await progresso(); f(e); e.fsrs.cartoes['1'].cartao.dueAt = 'x';
    const t = E.prepararTroca(e);
    assert.equal(t.situacao, 'parcial', nome); assert.deepEqual(t.pendentes, [1], nome); assert.deepEqual(t.recuperados, [], nome);
    assert.deepEqual(t.estado.fsrs.cartoes['1'], PENDENTE, nome);
    assert.deepEqual(t.estado.fsrs.cartoes['2'], e.fsrs.cartoes['2'], `${nome}: a outra aula não muda`);
    assert.ok(t.estado.fsrs.revlog.length <= e.fsrs.revlog.length, nome);
    assert.deepEqual(E.sanear(t.estado).problemas, [], `${nome}: idempotente`);
    assert.ok(R.disponivel(t.estado.fsrs.cartoes['1'], new Date('2026-12-20T12:00:00Z')), `${nome}: volta para a fila`);
  }
});

test('uma linha danificada mais antiga não impede recuperar o cartão', async () => {
  const e = await progresso(), certo = copia(e.fsrs.cartoes['1']);
  delete e.fsrs.revlog[0].nota; e.fsrs.cartoes['1'].cartao.dueAt = 'x';
  const t = E.prepararTroca(e);
  assert.deepEqual(t.recuperados, [1]); assert.deepEqual(t.estado.fsrs.cartoes['1'], certo);
  assert.equal(t.situacao, 'parcial', 'a linha antiga ficou de fora');
});

test('aula sinalizada pela recuperação aceita uma nova avaliação real', async () => {
  const e = await progresso(); e.fsrs.revlog[2].depois.dueAt = 'x'; e.fsrs.cartoes['1'].cartao.dueAt = 'x';
  const x = E.prepararTroca(e).estado, ag = await F.criarAgendador(lib), t = '2026-12-20T13:00:00.000Z';
  const s = R.iniciarCartao(1, ['a001-x1'], t, 's8', { 'a001-x1': 1 });
  E.registrarEvento(x, { k: 'tentativa', t, q: 'a001-x1', aula: 1, ctx: 'revisao', sessao: 's8', ok: true, v: 1 });
  R.tentar(s, 'a001-x1', true);
  R.aplicarRevisao(x, s, 3, await ag.revisar(null, 3, new Date(t), 1), ag.descricao, t, null);
  assert.deepEqual(E.validarCompleto(x), []);
});

test('evento danificado: o vínculo órfão sai do revlog, o cartão e a nota ficam, os originais são guardados', async () => {
  const e = await progresso(); e.eventos[2].t = 'ontem';
  const linha = copia(e.fsrs.revlog[2]), t = E.prepararTroca(e);
  assert.equal(t.situacao, 'parcial');
  assert.deepEqual(t.estado.fsrs.revlog[2], { ...linha, eventos: [] });
  assert.deepEqual(t.estado.quarentena.revlogOriginal, [linha]);
  assert.deepEqual(t.estado.quarentena.eventos, [e.eventos[2]]);
  assert.deepEqual(t.estado.fsrs.cartoes, e.fsrs.cartoes);
  // o id do evento separado não volta a ser usado
  assert.equal(E.registrarEvento(t.estado, { k: 'regra', t: '2026-12-20T10:00:00Z', aula: 1 }).id, 'e4');
});

test('sessão aberta que já virou revisão é separada', async () => {
  const e = await progresso();
  e.revisaoAtual = R.iniciarCartao(1, ['a001-x1'], '2026-12-08T13:00:00.000Z', 's3');
  const t = E.prepararTroca(e);
  assert.equal(t.estado.revisaoAtual, null); assert.equal(t.estado.quarentena.sessoes.length, 1);
});

test('campo estrutural inválido continua recusado inteiro, sem saneamento', async () => {
  const e = await progresso(); e.eventos = { 0: e.eventos[0] };
  assert.throws(() => E.migrar(e, {}, '2026-12-27T10:00:00Z'), /eventos deveria ser uma lista/);
});

test('resumo mostra aulas, histórico e a última atividade', async () => {
  assert.deepEqual(E.resumoProgresso(await progresso()), { aulas: 2, eventos: 3, revisoes: 3, ultima: '2026-12-08T13:00:00.000Z' });
  assert.deepEqual(E.resumoProgresso(E.vazio()), { aulas: 0, eventos: 0, revisoes: 0, ultima: null });
});

test('invariante: qualquer dano num campo resulta em estado válido, idempotente e sem nada inventado', async () => {
  const base = await progresso(), alvos = [];
  const andar = (o, c) => { for (const k of Object.keys(o)) { alvos.push([...c, k]); if (o[k] && typeof o[k] === 'object') andar(o[k], [...c, k]); } };
  for (const k of ['eventos', 'aulas']) andar(base[k], [k]);
  andar(base.fsrs, ['fsrs']);
  // o que problemasBrutos já recusa na migração não chega ao saneamento
  const usar = alvos.filter(c => !(c[0] === 'fsrs' && c.length === 2) && !c.includes('config'));
  const notas = new Set(base.fsrs.revlog.map(r => `${r.aula}|${r.t}|${r.nota}`)), evs = new Set(base.eventos.map(x => JSON.stringify(x)));
  let danos = 0;
  for (const c of usar) for (const v of ['lixo', null, -1, [], {}, undefined]) {
    const e = copia(base); let o = e; for (const k of c.slice(0, -1)) o = o[k];
    if (v === undefined) { if (Array.isArray(o)) o.splice(+c.at(-1), 1); else delete o[c.at(-1)]; } else o[c.at(-1)] = v;
    const onde = `${c.join('.')} = ${JSON.stringify(v)}`;
    let m; try { m = E.migrar(e, {}, '2026-12-27T10:00:00Z').estado; } catch (x) { continue; }
    const s = E.sanear(m);
    assert.deepEqual(E.validarCompleto(s.estado), [], onde);
    assert.deepEqual(E.sanear(s.estado).problemas, [], `${onde}: idempotente`);
    if (c.includes('revlog') || c.includes('cartoes') || c.includes('configs')) for (const x of s.estado.eventos) assert.ok(evs.has(JSON.stringify(x)), onde);
    if (!c.includes('revlog')) for (const r of s.estado.fsrs.revlog) assert.ok(notas.has(`${r.aula}|${r.t}|${r.nota}`), onde);
    assert.ok(s.estado.fsrs.revlog.length <= 3 && s.estado.eventos.length <= 3, onde);
    danos++;
  }
  assert.ok(danos > 300, `só ${danos} danos testados`);
});
