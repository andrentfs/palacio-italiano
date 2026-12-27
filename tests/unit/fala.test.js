const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const F = require('../../assets/core/fala.js'), P = require('../../assets/core/portuliano.js'), E = require('../../assets/core/estado.js');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/fala.json'))), C = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/curso.json')));

test('números do reconhecedor viram palavras', () => {
  assert.equal(F.norm('Mi alzo alle 6:30'), 'mi alzo alle sei e mezza');
  assert.equal(F.norm('Sono 205 €, no?'), 'sono duecentocinque no');
  assert.equal(F.norm('1999'), 'millenovecentonovantanove');
  assert.equal(F.norm('21 e 28'), 'ventuno e ventotto');                    // perdem a vogal
  assert.equal(F.norm('2023'), 'duemilaventitre');
  assert.equal(F.numeros('333 4567'), 7); assert.equal(F.numeros('tre tre tre ventotto'), 4);
});
test('comparar: certa, quase e faltou', () => {
  assert.equal(F.comparar("Dov'è il bagno?", 'dov è il bagno').score, 100);
  const r = F.comparar('Abito in una città piccola', 'abito in un piccolo');
  assert.deepEqual(r.palavras.map(x => x.r), [2, 2, 2, 0, 1]);
  assert.equal(F.comparar('Oggi è lunedì', '').score, 0);
  assert.equal(F.comparar('Sono le 8:15', 'sono le otto e un quarto').score, 100);
  assert.ok(F.comparar('Mio nonno', 'mio nono').score < 100, 'consoante dupla faz diferença');
});
test('toda resposta-modelo das conversas é aceita, e a de outra fala não', () => {
  assert.equal(D.conversas.length, 40);
  for (const c of D.conversas) for (const t of c.turnos) {
    for (const m of t.modelos) assert.ok(F.avaliarTurno(t, [m]).ok, `${c.id}: ${m}`);
    assert.ok(!F.avaliarTurno(t, ['la giraffa verde salta']).ok, `${c.id}: aceita qualquer coisa em "${t.meta}"`);
    assert.ok(!F.avaliarTurno(t, []).ok);
    if (F.melhor(t.modelos, t.it).score < 90) assert.ok(!F.avaliarTurno(t, [t.it]).ok, `${c.id}: aceita a pergunta repetida em "${t.it}"`);
    for (const m of [...t.modelos, t.it]) assert.deepEqual(P.verificar(m), [], `portuliano falso em: ${m}`);
  }
});
test('conversa aceita jeitos diferentes de dizer', () => {
  const caffe = D.conversas[1].turnos[0];
  assert.ok(F.avaliarTurno(caffe, ['per me un cappuccino']).ok);
  assert.ok(!F.avaliarTurno(caffe, ['un tè']).ok);
  const tel = D.conversas[19].turnos[4];
  assert.ok(F.avaliarTurno(tel, ['è il 333 456 789']).ok);
  assert.ok(F.avaliarTurno(tel, ['333456789']).ok);
  assert.ok(!F.avaliarTurno(tel, ['non ho il telefono']).ok);
});
test('portuliano: acha os erros comuns', () => {
  const casos = { 'Io gosto de caffè': 'mi piace', 'Eu vou in aereo': 'io', 'Sto stanco': 'sono stanco', 'Vado mangiare fuori': 'vado a mangiare', 'In lunedì lavoro': 'lunedì', 'La gente parlano molto': 'singular', 'Tenho molto lavoro': 'ho',
    'Mi piace i cani': 'piacciono', 'Sono con fame': 'avere', 'Ho andato al mare': 'essere', 'Se avrei tempo viaggerei': 'se avessi', 'Voglio che tu vieni': 'congiuntivo', 'La viaggio è lunga': 'il viaggio', 'La mia madre cucina': 'mia madre', 'Io sono trenta anni': 'ho',
    'Vado in la cucina': 'nella', 'Ho un’amico': 'un amico', 'Qual’è il tuo nome?': 'qual è', "C'e un bar": 'c’è', 'Più migliore di me': 'migliore' };
  for (const [t, s] of Object.entries(casos)) assert.ok(P.verificar(t).some(a => a.sugestao.includes(s)), `${t} -> ${JSON.stringify(P.verificar(t))}`);
});
test('portuliano: nenhum alarme falso nos exemplos do curso', () => {
  const ruins = [];
  for (const a of C.aulas) for (const e of a.exemplos) { const v = P.verificar(e); if (v.length) ruins.push([a.num, e, v[0].trecho]); }
  assert.deepEqual(ruins, []);
});
test('frases de memória: sobe e volta de caixa', () => {
  const st = E.vazio(), t0 = '2026-12-22T15:00:00.000Z';
  assert.equal(F.responder(st, 'E:1:0', true, t0).caixa, 1);
  assert.ok(st.fala.cartoes['E:1:0'].vence > t0);
  const vence = st.fala.cartoes['E:1:0'].vence;
  for (let i = 0; i < 6; i++) assert.equal(F.responder(st, 'E:1:0', true, t0).caixa, 1);
  assert.equal(F.responder(st, 'E:1:0', true, vence).caixa, 2);
  const c = F.responder(st, 'E:1:0', false, vence); assert.equal(c.caixa, 0); assert.equal(c.vence, vence); assert.equal(c.erros, 1);
  assert.ok(F.valido(st.fala)); assert.deepEqual(E.validar(st), []);
});
test('sessão: vencidas antes, até 6 novas, só de aulas praticadas', () => {
  const st = E.vazio(); for (const a of C.aulas.slice(0, 4)) st.aulas[a.id] = { status: 'concluido' };
  const todas = F.frases(st, C.aulas, D.conversas);
  assert.ok(todas.length >= 12 && todas.every(x => x.pt && x.it[0]));
  assert.equal(F.sessao(st, todas, '2026-12-22T15:00:00Z').length, 6);
  F.responder(st, todas[0].id, false, '2026-12-20T15:00:00Z');
  const s = F.sessao(st, todas, '2026-12-22T15:00:00Z'); assert.equal(s[0].id, todas[0].id); assert.equal(s.length, 7);
});
test('estrelas, sequência e minuto', () => {
  const st = E.vazio();
  F.registrarConversa(st, 1, { dicas: 0, soOuvido: true }, '2026-12-22T10:00:00Z'); F.registrarConversa(st, 1, { dicas: 3 }, '2026-12-22T11:00:00Z');
  assert.deepEqual(st.fala.conversas[1].estrelas, 3); assert.equal(st.fala.conversas[1].n, 2);
  F.contar(st, '2026-12-20'); F.contar(st, '2026-12-21', { n: 2, s: 9.6 });
  assert.equal(F.sequencia(st, '2026-12-22'), 2); assert.equal(st.fala.dias['2026-12-21'].s, 10);
  const m = F.registrarMinuto(st, 1, 'Mi chiamo Ana e amo tanto il caffè', 30, '2026-12-22T10:00:00Z'); assert.equal(m.porMinuto, 16); assert.equal(m.diferentes, 8);
  assert.equal(F.proximaConversa(st, D.conversas).id, 2);
  assert.ok(F.valido(st.fala));
});
test('estado: fala inválida vai para a quarentena, e a importação recusa', () => {
  const st = E.vazio(); st.fala = { v: 1, dias: 'x' };
  assert.ok(E.validarCompleto(st).some(x => /fala/.test(x)));
  const r = E.sanear(st); assert.equal(r.estado.fala, undefined); assert.equal(r.estado.quarentena.fala.length, 1);
});
test('sons e temas completos', () => {
  assert.ok(D.sons.length >= 14 && D.temas.length === 30);
  for (const s of D.sons) assert.ok(s.pares.length >= 2 && s.palavras.length === 5 && s.frase.length === 2 && s.trava);
});

test('negação não ganha crédito e cortesia continua aceita', () => {
  assert.ok(F.melhor('Ho un amico a Roma.', ['Non ho un amico a Roma.']).score < 80);
  assert.ok(F.melhor('Non ho un amico a Roma.', ['Ho un amico a Roma.']).score < 80);
  assert.equal(F.melhor("Dov'è il bagno?", ["Buongiorno, scusi, dov'è il bagno, per favore?"]).score, 100);
  const pedido = D.conversas[1].turnos[0];
  assert.ok(!F.avaliarTurno(pedido, ['Non vorrei un cappuccino']).ok);
  assert.ok(!F.avaliarTurno(D.conversas[19].turnos[4], ['un caffè, una brioche, un tavolo, una sedia, un libro, una penna']).ok);
});

test('portuliano preserva usos legítimos de palavras ambíguas', () => {
  for (const t of ['Mi domandavo se sarebbe venuto.', 'Non capisco se sarebbe meglio partire.', 'La mia SIM non funziona.', 'Non sei male!', 'Penso in questo modo.', 'Ha partita IVA.'])
    assert.deepEqual(P.verificar(t), [], t);
});

test('um cartão de fala danificado não apaga o restante da prática', () => {
  const st = E.vazio();
  const valido = F.responder(st, 'E:1:0', true, '2026-12-22T15:00:00.000Z');
  F.contar(st, '2026-12-22');
  st.fala.cartoes['E:1:1'] = { ...valido, vence: 'inválido' };
  const { estado } = E.sanear(st);
  assert.deepEqual(estado.fala.cartoes, { 'E:1:0': valido });
  assert.equal(estado.fala.dias['2026-12-22'].n, 1);
  assert.deepEqual(estado.quarentena.cartoesFala['E:1:1'], st.fala.cartoes['E:1:1']);
  assert.deepEqual(E.validarCompleto(estado), []);
});
