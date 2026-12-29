// ADR 0042: comparar a fala com a frase, escolher os trechos do professor e registrar o que foi dito.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../../assets/core/sombra.js');
const H = require('../../assets/core/habito.js');
const E = require('../../assets/core/estado.js');

const ler = f => JSON.parse(fs.readFileSync(path.join(__dirname, '../../data', f), 'utf8'));
const CURSO = ler('curso.json').aulas, DITADOS = ler('ditados.json').aulas;
const legenda = a => { try { return ler(`legendas/${a.video.id}.json`); } catch (e) { return []; } };

test('comparar: número, hora, acento e som igual não contam como erro', () => {
  for (const [alvo, ouvido] of [['Sono le 8:15.', 'sono le otto e un quarto'], ['Ci sono 42 libri.', 'ci sono quarantadue libri'], ['Ho una casa.', 'o una casa'], ['Un’ora e mezza.', 'un ora e mezza'], ['Costa 205 euro.', 'costa duecentocinque euro']]) assert.strictEqual(S.comparar(alvo, ouvido).score, 100, alvo);
});
test('comparar: marca a palavra que faltou e a quase certa, na palavra original', () => {
  const r = S.comparar('Lei lavora in un ufficio.', 'lei lavoro in ufficio');
  assert.deepStrictEqual(r.palavras.map(x => [x.w, x.r]), [['Lei', 2], ['lavora', 1], ['in', 2], ['un', 0], ['ufficio.', 2]]);
  assert.ok(r.score > 50 && r.score < 100);
  assert.strictEqual(S.comparar('Buongiorno.', '').score, 0);
});
test('melhor: vale a melhor hipótese do reconhecedor, e nada ouvido não quebra', () => {
  assert.strictEqual(S.melhor('I like tea.', ['I like tee', 'I like tea']).ouvido, 'I like tea');
  const v = S.melhor('I like tea.', []); assert.strictEqual(v.score, 0); assert.strictEqual(v.palavras.length, 3);
});
test('trechos: todas as aulas têm frases, dentro do vídeo certo, inteiras e na ordem', () => {
  let doVideo = 0;
  for (const a of CURSO) {
    const ts = S.trechos(a, DITADOS[a.id], legenda(a));
    assert.ok(ts.length >= 1 && ts.length <= S.POR_AULA, `aula ${a.num}`);
    if (!ts[0].vid) { assert.deepStrictEqual(ts.map(t => t.en), a.exemplos); continue; }
    doVideo++;
    ts.forEach((t, i) => { assert.strictEqual(t.vid, a.video.id); assert.ok(t.fim > t.ini && t.ini >= 0); if (i) assert.ok(t.ini >= ts[i - 1].ini); assert.ok(!/www\.|\.com\b/.test(t.en)); });
    assert.strictEqual(new Set(ts.map(t => S.norm(t.en))).size, ts.length, `aula ${a.num}: frase repetida`);
  }
  const comLegenda = CURSO.filter(a => a.video.lingua === 'it' && legenda(a).length).length;      // sem legenda, valem os exemplos com a voz do navegador
  assert.ok(doVideo >= comLegenda * .8, `só ${doVideo} de ${comLegenda} aulas com a voz do professor`);
  assert.ok(CURSO.filter(a => a.video.lingua === 'pt' && !a.video.bilingue).every(a => !S.trechos(a, DITADOS[a.id], legenda(a))[0].vid), 'aula exclusivamente em português não oferece a voz do professor');
});
test('trechos: legenda cortada no meio, música e resto de frase ficam de fora', () => {
  const a = { video: { id: 'v' }, exemplos: ['Sono qui.'], regra: [] };
  const l = (it, pt, i) => [i * 20, i * 20, i * 20 + 3, it, pt];
  const ts = S.trechos(a, [], [l('e allora andiamo alla', 'e então', 0), l('[Musica] Mi piace questa canzone.', 'Música', 1), l('"Vorrei un tè, per favore.', '"Eu quero', 2), l('Lavora in un ufficio.', 'trabalha num banco', 3), l('Lei lavora in un ufficio?', 'Ela trabalha num banco?', 4)]);
  assert.deepStrictEqual(ts.map(t => t.en), ['Lei lavora in un ufficio?']);
});
test('trechos: a fala nunca é cortada: todo trecho começa e termina em limite conhecido da legenda', () => {
  for (const a of CURSO) {
    const ls = legenda(a);
    const outroIdioma = l => l && ['pt', 'mul', 'en'].includes(l[6]);
    for (const t of S.trechos(a, DITADOS[a.id], ls)) {
      if (!t.vid) continue;
      const ditado = DITADOS[a.id]?.some(d => d.en === t.en && d.ini === t.ini && d.fim === t.fim);
      assert.ok(ls.some((l, i) => {
        const de = l[5]?.[0] ?? l[1], anterior = ls[i - 1];
        const limite = ditado && outroIdioma(anterior) ? Math.min(de, anterior[2]) : 0;
        return Math.abs(Math.max(limite, de - .25) - t.ini) < .02;
      }), `${a.num}: começo de "${t.en}"`);
      assert.ok(ls.some((l, i) => {
        const ate = l[5]?.[1] ?? l[2], seguinte = ls[i + 1];
        const limite = ditado && outroIdioma(seguinte) ? Math.max(ate, seguinte[1]) : Infinity;
        return Math.abs(Math.min(limite, ate + .4) - t.fim) < .02 ||
          (!ditado && ate <= l[2] + .06 && Math.abs(l[2] + .4 - t.fim) < .02);
      }), `${a.num}: fim de "${t.en}"`);
    }
  }
});
test('registro: conta por dia e por aula, guarda o melhor resultado e passa na validação do progresso', () => {
  const st = E.vazio();
  for (let i = 0; i < 5; i++) S.registrar(st, { dia: '2026-12-06', aula: 3, score: [40, 90, 70, null, 10][i] }, '2026-12-06T13:00:00.000Z');
  assert.strictEqual(S.doDia(st, '2026-12-06'), 5); assert.strictEqual(S.total(st), 5);
  assert.deepStrictEqual(st.sombra.aulas[3], { n: 5, melhor: 90, t: '2026-12-06T13:00:00.000Z' });
  assert.ok(S.valido(st.sombra)); assert.ok(S.valido(JSON.parse(JSON.stringify(st.sombra))));
  for (const ruim of [{ v: 1, dias: { hoje: 1 }, aulas: {} }, { v: 1, dias: { '2026-12-06': -1 }, aulas: {} }, { v: 1, dias: {}, aulas: { 3: { n: 1, melhor: 101, t: '2026-12-06T13:00:00.000Z' } } }, { v: 2, dias: {}, aulas: {} }, []]) assert.ok(!S.valido(ruim));
});
test('sequência: 5 frases ditas valem o dia; 4, não', () => {
  const st = { sombra: { v: 1, dias: { '2026-12-05': 4, '2026-12-06': 5 }, aulas: {} } };
  assert.deepStrictEqual([...H.dias(st)], ['2026-12-06']);
});

test('aula bilíngue permite repetir só os exemplos em italiano', () => {
  const a = CURSO.find(a => a.id === 27);
  const ts = S.trechos(a, DITADOS[a.id], legenda(a));
  assert.ok(ts.some(t => t.vid && t.en === "Non c'è un gatto."));
  assert.ok(ts.every(t => /c'è/i.test(t.en)), ts.map(t => t.en).join(' | '));
});

test('trechos: aula pt bilíngue usa só o italiano e não toca a fala em português', () => {
  const a = { id: 900, video: { id: 'x', lingua: 'pt', bilingue: true }, regra: [], exemplos: [] };
  const ls = [
    [0, 1, 4, 'Lavoro in una banca grande.', 'Trabalho num banco grande.', [1, 4], 'it'],
    [5, 5, 8, 'Parliamo del lavoro oggi.', 'Falamos do trabalho hoje.', [5, 8], 'pt'],
    [9, 9, 12, 'Mia sorella lavora in banca.', 'Minha irmã trabalha no banco.', [9, 12], 'it'],
  ];
  const ts = S.trechos(a, [], ls);
  assert.ok(ts.length >= 1 && ts.every(t => t.vid === 'x'), JSON.stringify(ts));
  assert.ok(ts.every(t => !/Parliamo/.test(t.en)), ts.map(t => t.en).join(' | '));
});

test('aula 2 usa a despedida em italiano sem incluir as explicações em português', () => {
  const aula = CURSO.find(a => a.video.id === 'hM7rVHJvnhI');
  const ts = S.trechos(aula, DITADOS[aula.id], legenda(aula));
  assert.ok(ts.some(t => t.vid === aula.video.id && t.en.includes('Alla prossima!')));
  for (const t of ts) {
    const falas = legenda(aula).filter(l => l[1] < t.fim && l[2] > t.ini);
    assert.ok(falas.length && falas.every(l => l[6] === 'it'));
  }
});

test('lacunas na fala ou na tradução não viram modelo de pronúncia', () => {
  const aula = { video: { id: 'v', lingua: 'it' }, exemplos: [] };
  const en = 'Il professore mi ha detto ___ fare i compiti.';
  const pt = 'O professor me disse ___ fazer a tarefa.';
  const frase = 'Il professore mi ha detto di fare i compiti.';
  const ditado = [{ vid: 'v', ini: 1, fim: 5, en: frase, pt }];
  assert.deepStrictEqual(S.trechos(aula, ditado, [[1, 1, 5, en, ''], [15, 15, 19, frase, pt]]), []);
  assert.strictEqual(S.trechos(aula, [], [[1, 1, 5, frase, '']])[0].en, frase);
});
