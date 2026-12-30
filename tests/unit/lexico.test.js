const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../../assets/core/lexico.js');
const DIC = require('../../data/dicionario.json');
const CURSO = require('../../data/curso.json');

test('artigos definem corretamente il, lo, l’, la, i, gli, le e indefinidos', () => {
  assert.deepEqual(L.artigos('libro', 'masculino', 'libri'), {
    artigo: 'il',
    artigoIndef: 'un',
    artigoPlural: 'i',
    comArtigo: 'il libro',
    comArtigoIndef: 'un libro',
    pluralComArtigo: 'i libri',
  });
  assert.equal(L.artigos('zaino', 'masculino', 'zaini').comArtigo, 'lo zaino');
  assert.equal(L.artigos('zaino', 'masculino', 'zaini').pluralComArtigo, 'gli zaini');
  assert.equal(L.artigos('zaino', 'masculino', 'zaini').comArtigoIndef, 'uno zaino');
  assert.equal(L.artigos('studente', 'masculino', 'studenti').comArtigo, 'lo studente');
  assert.equal(L.artigos('gnomo', 'masculino', 'gnomi').comArtigo, 'lo gnomo');
  assert.equal(L.artigos('psicologo', 'masculino', 'psicologi').comArtigo, 'lo psicologo');
  assert.equal(L.artigos('amico', 'masculino', 'amici').comArtigo, "l'amico");
  assert.equal(L.artigos('amico', 'masculino', 'amici').pluralComArtigo, 'gli amici');
  assert.equal(L.artigos('amica', 'feminino', 'amiche').comArtigo, "l'amica");
  assert.equal(L.artigos('amica', 'feminino', 'amiche').comArtigoIndef, "un'amica");
  assert.equal(L.artigos('amica', 'feminino', 'amiche').pluralComArtigo, 'le amiche');
  assert.equal(L.artigos('uovo', 'masculino', 'uova').pluralComArtigo, 'le uova');
  assert.equal(L.artigos('dio', 'masculino', 'dei').pluralComArtigo, 'gli dei');
});

test('fichas trazem artigo, gênero, plural, sinônimos, antônimos e exemplos do curso', () => {
  const problema = L.ficha(DIC, CURSO, 'problema');
  assert.equal(problema.classe, 'substantivo');
  assert.equal(problema.genero, 'masculino');
  assert.equal(problema.comArtigo, 'il problema');
  assert.equal(problema.pluralComArtigo, 'i problemi');
  assert.ok(problema.antonimos.includes('soluzione'));

  const mano = L.ficha(DIC, CURSO, 'mano');
  assert.equal(mano.genero, 'feminino');
  assert.equal(mano.comArtigo, 'la mano');
  assert.equal(mano.pluralComArtigo, 'le mani');
  assert.ok(mano.exemplos.length > 0);

  const citta = L.ficha(DIC, CURSO, 'città');
  assert.equal(citta.genero, 'feminino');
  assert.equal(citta.pluralComArtigo, 'le città');

  const albergo = L.ficha(DIC, CURSO, 'albergo');
  assert.equal(albergo.comArtigo, "l'albergo");
  assert.equal(albergo.pluralComArtigo, 'gli alberghi');
  assert.ok(albergo.sinonimos.includes('hotel'));

  const grande = L.ficha(DIC, CURSO, 'grande');
  assert.equal(grande.classe, 'adjetivo');
  assert.ok(grande.sinonimos.includes('ampio'));
  assert.ok(grande.antonimos.includes('piccolo'));

  const andare = L.ficha(DIC, CURSO, 'andare');
  assert.equal(andare.classe, 'verbo');
  assert.equal(andare.verbo.auxiliar, 'essere');
  assert.ok(andare.antonimos.includes('venire'));
  assert.ok(andare.exemplos.length > 0);

  // Não confunde substantivos em -are/-ere com verbos
  assert.equal(L.ficha(DIC, CURSO, 'mare').classe, 'substantivo');
  assert.equal(L.ficha(DIC, CURSO, 'cellulare').classe, 'substantivo');
  assert.equal(L.ehVerboInfinitivo('mare'), false);
});

test('pesquisar busca por italiano sem acento, flexão, português e filtro de classe', () => {
  const semAcento = L.pesquisar(DIC, CURSO, 'citta');
  assert.equal(semAcento[0].palavra, 'città');

  const porFlexao = L.pesquisar(DIC, CURSO, 'vado');
  assert.equal(porFlexao[0].palavra, 'andare');

  const porPlural = L.pesquisar(DIC, CURSO, 'uomini');
  assert.equal(porPlural[0].palavra, 'uomo');

  const porPt = L.pesquisar(DIC, CURSO, 'chave');
  assert.ok(porPt.some(x => x.palavra === 'chiave'));

  const soVerbos = L.pesquisar(DIC, CURSO, 'casa', { classe: 'verbo' });
  assert.ok(soVerbos.every(x => x.classe === 'verbo'));

  for (const estranho of ['', 'constructor', 'toString', '__proto__']) {
    assert.equal(L.ficha(DIC, CURSO, estranho), null);
  }
});

test('conjugar acerta tempos, auxiliares, concordância e regras ortográficas', () => {
  const essere = L.conjugar('essere', DIC);
  assert.equal(essere.auxiliar, 'essere');
  assert.deepEqual(essere.tempos.presente, ['sono', 'sei', 'è', 'siamo', 'siete', 'sono']);
  assert.deepEqual(essere.tempos.passatoProssimo, ['sono stato/a', 'sei stato/a', 'è stato/a', 'siamo stati/e', 'siete stati/e', 'sono stati/e']);
  assert.deepEqual(essere.tempos.congiuntivoPresente, ['sia', 'sia', 'sia', 'siamo', 'siate', 'siano']);

  const andare = L.conjugar('andare', DIC);
  assert.equal(andare.auxiliar, 'essere');
  assert.deepEqual(andare.tempos.presente, ['vado', 'vai', 'va', 'andiamo', 'andate', 'vanno']);
  assert.equal(andare.tempos.passatoProssimo[0], 'sono andato/a');
  assert.equal(andare.tempos.futuro[0], 'andrò');
  assert.equal(andare.tempos.condizionale[0], 'andrei');

  const fare = L.conjugar('fare', DIC);
  assert.equal(fare.auxiliar, 'avere');
  assert.equal(fare.participio, 'fatto');
  assert.equal(fare.gerundio, 'facendo');
  assert.equal(fare.tempos.imperfetto[0], 'facevo');
  assert.equal(fare.tempos.passatoProssimo[0], 'ho fatto');

  const capire = L.conjugar('capire', DIC);
  assert.equal(capire.grupo, '-ire (-isc-)');
  assert.deepEqual(capire.tempos.presente, ['capisco', 'capisci', 'capisce', 'capiamo', 'capite', 'capiscono']);

  const dormire = L.conjugar('dormire', DIC);
  assert.equal(dormire.grupo, '-ire');
  assert.deepEqual(dormire.tempos.presente, ['dormo', 'dormi', 'dorme', 'dormiamo', 'dormite', 'dormono']);

  const cercare = L.conjugar('cercare', DIC);
  assert.equal(cercare.tempos.presente[1], 'cerchi');
  assert.equal(cercare.tempos.futuro[0], 'cercherò');

  const mangiare = L.conjugar('mangiare', DIC);
  assert.equal(mangiare.tempos.presente[1], 'mangi');
  assert.equal(mangiare.tempos.futuro[0], 'mangerò');

  const inviare = L.conjugar('inviare', DIC);
  assert.equal(inviare.tempos.presente[1], 'invii');
  assert.equal(inviare.tempos.presente[3], 'inviamo');

  const chiamarsi = L.conjugar('chiamarsi', DIC);
  assert.equal(chiamarsi.grupo, 'reflexivo');
  assert.equal(chiamarsi.auxiliar, 'essere');
  assert.equal(chiamarsi.tempos.presente[0], 'mi chiamo');
  assert.equal(chiamarsi.tempos.passatoProssimo[0], 'mi sono chiamato/a');
  assert.equal(chiamarsi.tempos.imperativo[1], 'chiamati');

  const trasferirsi = L.conjugar('trasferirsi', DIC);
  assert.equal(trasferirsi.tempos.presente[0], 'mi trasferisco');
  assert.equal(trasferirsi.tempos.passatoProssimo[3], 'ci siamo trasferiti/e');

  const tradurre = L.conjugar('tradurre', DIC);
  assert.equal(tradurre.participio, 'tradotto');
  assert.equal(tradurre.tempos.presente[0], 'traduco');
  assert.equal(tradurre.tempos.futuro[0], 'tradurrò');

  for (const inf of L.VERBOS_FREQUENTES) {
    const c = L.conjugar(inf, DIC);
    assert.ok(c, inf);
    for (const t of L.TEMPOS) assert.equal(c.tempos[t.id].length, 6, `${inf}:${t.id}`);
  }
});

test('buscarVerbos encontra por infinitivo, forma conjugada, tradução e auxiliar', () => {
  assert.equal(L.buscarVerbos(DIC, 'vado')[0].infinitivo, 'andare');
  assert.ok(L.buscarVerbos(DIC, 'ir').some(v => v.infinitivo === 'andare'));
  const soEssere = L.buscarVerbos(DIC, '', { auxiliar: 'essere' });
  assert.ok(soEssere.length > 10);
  assert.ok(soEssere.every(v => v.auxiliar === 'essere' || v.auxiliarAlternativo === 'essere'));
  const soRefl = L.buscarVerbos(DIC, '', { auxiliar: 'reflexivo' });
  assert.ok(soRefl.every(v => v.grupo === 'reflexivo'));
});
