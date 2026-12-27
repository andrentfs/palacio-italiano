// Palavras (ADR 0038): divisão da legenda, busca da forma base, cartões próprios e lacuna na frase.
const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../../assets/core/vocabulario.js');
const L = require('../../assets/core/legenda.js');
const estado = require('../../assets/core/estado.js');
const DIC = require('../../data/dicionario.json');
const fs = require('node:fs'), path = require('node:path');

test('dividir não perde nenhum caractere, mantém acentos e não corta ordinais', () => {
  for (const t of ["Dov'è il 1º della fila, eh?", 'Ciao — «tu»', '', 'anni 90s']) assert.equal(V.dividir(t).map(x => x.t).join(''), t);
  assert.deepEqual(V.dividir("L'università, sì!").filter(x => x.palavra).map(x => x.t), ['L', 'università', 'sì']);
});

test('procurar acha a forma base das flexões comuns', () => {
  const casos = { vado: 'andare', andiamo: 'andare', ho: 'avere', posso: 'potere', dorme: 'dormire', capisci: 'capire', cerchi: 'cercare', pagherò: 'pagare', mangerai: 'mangiare', comincerei: 'cominciare', disse: 'dire', scrissero: 'scrivere', vedrà: 'vedere', letto: 'letto', scritte: 'scrivere', dimmelo: 'dire', alzarmi: 'alzarsi', comprandolo: 'comprare',
    vattene: 'andare', parlarne: 'parlare', farcela: 'farcela', venissi: 'venire', finiscano: 'finire', amici: 'amico', amiche: 'amica', città: 'città', arance: 'arancia', problemi: 'problema', uomini: 'uomo', lunghe: 'lungo', nuova: 'nuovo', lavora: 'lavorare', libera: 'libero', buonissimo: 'buono', lentamente: 'lentamente', Case: 'casa' };
  for (const [p, b] of Object.entries(casos)) assert.equal(V.procurar(DIC, p)?.base, b, p);
  assert.equal(V.procurar(DIC, 'xyzzy'), null);
  for (const p of ['constructor', 'toString', '__proto__']) assert.equal(V.procurar(DIC, p), null, p);
});

test('o dicionário cobre pelo menos 95% das palavras das aulas, das conversas e das legendas em italiano', () => {
  const curso = require('../../data/curso.json').aulas, fala = require('../../data/fala.json');
  const textos = curso.flatMap(a => a.exemplos).concat(fala.conversas.flatMap(c => c.turnos.flatMap(x => [x.it, ...x.modelos])));
  for (const a of curso.filter(x => x.video.lingua === 'it' && x.video.legenda))      // as 20 primeiras são em português
    for (const l of JSON.parse(fs.readFileSync(path.join(__dirname, `../../data/legendas/${a.video.id}.json`), 'utf8'))) textos.push(l[3]);
  let t = 0, ok = 0;
  for (const s of textos) for (const x of V.dividir(s)) if (x.palavra) { t++; if (V.procurar(DIC, x.t)) ok++; }
  assert.ok(t > 3000 && ok / t >= .95, `${ok} de ${t}`);
});

const novo = (e, base, forma, en, dia = '21') => V.guardar(e, { base, forma, traducao: 'x', en, enPt: 'y', aula: 3, vid: 'abc', ini: 1, fim: 3 }, `2026-12-${dia}T15:00:00.000Z`);
test('guardar é idempotente, entra na fila só no dia seguinte e fica separada dos cartões das aulas', () => {
  const e = estado.vazio(), agora = new Date('2026-12-22T15:00:00Z');
  assert.equal(novo(e, 'andare', 'andiamo', 'Andiamo a casa.'), 'nova'); assert.equal(novo(e, 'andare', 'vado', 'Vado a casa.'), 'ja');
  assert.equal(e.vocab.itens.andare.forma, 'andiamo');
  novo(e, 'città', 'città', 'È una città.', '22');
  assert.deepEqual(V.fila(e, agora), ['andare']); assert.deepEqual(V.resumo(e, agora), { total: 2, disponiveis: 1, proxima: null, amanha: 1 });
  assert.deepEqual(e.fsrs, { cartoes: {}, revlog: [] }); assert.deepEqual(estado.validarCompleto(e), []);
  assert.throws(() => novo(e, 'Não Vale', 'x', 'x'));
});

test('lacuna esconde a palavra inteira, e só ela', () => {
  assert.deepEqual(V.lacuna({ forma: 'è', en: 'Per me è vero.' }), { antes: 'Per me ', depois: ' vero.' });
  assert.deepEqual(V.lacuna({ forma: 'anno', en: "L'anno? Un anno nuovo." }), { antes: "L'", depois: '? Un anno nuovo.' });
  assert.equal(V.lacuna({ forma: 'mare', en: 'Le marea sale.' }), null);
});

test('conferir separa certa, quase (outra forma) e errada; acento não reprova; a nota segue a ADR 0007', () => {
  const i = { forma: 'è', en: 'Lei è a casa.' };
  assert.equal(V.conferir('essere', i, ' È '), 'certa'); assert.equal(V.conferir('essere', i, 'e'), 'certa'); assert.equal(V.conferir('essere', i, 'sono'), 'quase'); assert.equal(V.conferir('essere', i, 'casa'), 'errada');
  assert.equal(V.nota([true]), 3); assert.equal(V.nota([false, true]), 2); assert.equal(V.nota([false, false]), 1);
});

test('uma palavra estragada vai para a quarentena sem levar as outras', () => {
  const e = estado.vazio(); novo(e, 'andare', 'vado', 'Vado a casa.'); novo(e, 'correre', 'corro', 'Corro molto.'); e.vocab.itens.correre.n = -3;
  const s = estado.sanear(e);
  assert.deepEqual(Object.keys(s.estado.vocab.itens), ['andare']); assert.ok(s.estado.quarentena.vocab.correre);
});

const linhas = [[0, 1, 3, 'Hi there.', 'Oi.'], [3, 4, 6, 'If it rains, we will stay home.', 'Se chover, ficaremos em casa.'], [6, 9, 12, 'So, let us look.', 'Vamos ver.']];
test('legenda: linha visível, silêncio, limite da pausa e vizinhas', () => {
  assert.equal(L.visivel(linhas, 2).i, 0); assert.equal(L.visivel(linhas, 7).i, 2); assert.equal(L.visivel(linhas, 20), null);
  assert.equal(L.visivel(linhas, 8, 8.9).i, 1, 'parado na pergunta, a resposta que vem depois não aparece');
  assert.equal(L.vizinha(linhas, 5, 1), 2); assert.equal(L.vizinha(linhas, 5, -5), 0); assert.equal(L.vizinha([], 5, 1), -1);
  const t = L.trecho(linhas, 1); assert.ok(t.ini < 4 && t.fim > 6); assert.equal(L.trecho(linhas, 9), null);
});
test('voz do professor: só quando ele diz mesmo a frase', () => {
  const l = (i, it) => [i * 5, i * 5, i * 5 + 4, it, ''];
  const f = L.fala([l(0, 'Ciao a tutti.'), l(1, 'Se piove, restiamo a casa.')], 'Se piove, restiamo a casa.'); assert.equal(f.cobre, 1); assert.match(f.en, /^Se piove/);
  assert.equal(L.fala(linhas, 'elefante'), null);
  assert.equal(L.doExercicio([l(0, 'Mia zia vive nella'), l(1, 'casa azzurra con suo figlio.')], { tipo: 'escolha', frase: 'Vive ___ casa azzurra.', resposta: 'nella' }).ini, 0, 'a frase pode atravessar duas linhas');
  assert.equal(L.doExercicio([l(0, 'Vive in una città grande adesso.')], { tipo: 'lacuna', frase: 'Vive in una città grande ___.', resposta: ['oggi'] }), null, 'sem a resposta, não vale');
  assert.deepEqual(L.frases({ tipo: 'cena', frase: 'Quem está na porta?', resposta: 'O sol' }), []);
});
test('voz do professor: em todo o curso, cada trecho oferecido contém a resposta e é curto', () => {
  const fs = require('node:fs'), path = require('node:path'), S = require('../../assets/core/sombra.js'), ler = f => JSON.parse(fs.readFileSync(path.join(__dirname, '../../data', f), 'utf8'));
  let n = 0, com = 0;
  for (const a of ler('curso.json').aulas) {
    let ls; try { ls = ler(`legendas/${a.video.id}.json`); com++; } catch (e) { continue; }
    for (const e of a.exercicios) {
      const d = L.doExercicio(ls, e); if (!d) continue; n++;
      assert.ok(d.cobre >= .75 && d.fim > d.ini && d.fim - d.ini < 20, `${a.id} ${e.id}`);
      if (e.tipo === 'lacuna' || e.tipo === 'escolha') assert.ok([].concat(e.resposta).some(r => ` ${S.norm(d.en)} `.includes(` ${S.norm(r)} `)), e.id);
    }
  }
  assert.ok(n >= Math.floor(com / 6), `só ${n} em ${com} aulas com legenda`);
});
