const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../../assets/core/legenda.js');

const fala = (inicio, texto, idioma) => [inicio - 2, inicio, inicio + 2, texto, '', [inicio, inicio + 2], idioma];
const linhas = [fala(2, 'Preste atenção.', 'pt'), fala(6, 'Come stai oggi?', 'it'),
  fala(8, 'Vamos repetir.', 'pt'), fala(14, 'Sto molto bene.', 'it')];
const video = { lingua: 'pt', bilingue: true };

test('a imersão pula as explicações e para depois da última frase', () => {
  assert.equal(L.proximaFala(linhas, 0, 'pt'), linhas[1]);
  assert.equal(L.proximaFala(linhas, 6.5, 'pt'), linhas[1]);
  assert.equal(L.proximaFala(linhas, 8, 'pt'), linhas[3]);
  assert.equal(L.proximaFala(linhas, 16, 'pt'), null);
  assert.equal(L.proximaFala([[0, 1, 2, 'Sem classificação']], 0, 'pt'), null);
});

test('a escuta considera o intervalo falado, sem antecipação ou silêncio', () => {
  for (const t of [2, 4, 5.9, 8, 10, 13, 16]) assert.equal(L.escutando(video, linhas, t), false);
  for (const t of [6, 7.9, 14]) assert.equal(L.escutando(video, linhas, t), true);
  assert.equal(L.escutando({ lingua: 'it' }, [], 1), true);
  assert.equal(L.escutando({ lingua: 'pt' }, [], 1), false);
  assert.equal(L.escutando({ lingua: 'it', bilingue: true }, [fala(2, 'Hello!', 'mul')], 3), false);
});

test('falas de apoio não entram nos exemplos nem unem fragmentos italianos', () => {
  assert.deepEqual(L.exatos(linhas).map(x => x[3]), ['Come stai oggi?', 'Sto molto bene.']);
  assert.equal(L.fala(linhas, 'Come stai oggi?').en, 'Come stai oggi?');
  assert.equal(L.fala([fala(4, 'Vamos repetir agora.', 'pt')], 'Vamos repetir agora.'), null);
  assert.equal(L.italiana([0, 0, 2, 'Ciao!']), true);
  assert.equal(L.italiana([0, 0, 2, 'Ciao!'], 'pt'), false);
});

test('nos intervalos da legenda parcial não há frase visível nem tempo de imersão', () => {
  const parcial = { lingua: 'it', bilingue: true, legendaParcial: true };
  const exemplos = [fala(15, 'Mia sorella.', 'it'), fala(210, 'Mio padre.', 'it')];
  assert.equal(L.visivel(exemplos, 90), null);
  assert.equal(L.escutando(parcial, exemplos, 90), false);
  assert.equal(L.proximaFala(exemplos, 90, 'it'), exemplos[1]);
  assert.equal(L.proximaFala(exemplos, 213, 'it'), null);
});
