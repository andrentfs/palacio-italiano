/* Palácio do Italiano — lexico: dicionário ampliado pesquisável (fichas com artigo, gênero, plural,
   sinônimos, antônimos e exemplos do curso) e conjugador de verbos italianos com tempos e auxiliares.
   Módulo UMD puro (sem DOM e sem estado persistido). */
(function (raiz, nome, fabrica) {
  const m = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (raiz.Palacio = raiz.Palacio || {})[nome] = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, 'lexico', function () {
  const PESSOAS = Object.freeze(['io', 'tu', 'lui/lei', 'noi', 'voi', 'loro']);
  const TEMPOS = Object.freeze([
    { id: 'presente', rotulo: 'Presente (Indicativo)' },
    { id: 'passatoProssimo', rotulo: 'Passato prossimo' },
    { id: 'imperfetto', rotulo: 'Imperfetto' },
    { id: 'futuro', rotulo: 'Futuro semplice' },
    { id: 'condizionale', rotulo: 'Condizionale presente' },
    { id: 'congiuntivoPresente', rotulo: 'Congiuntivo presente' },
    { id: 'imperativo', rotulo: 'Imperativo' },
  ]);

  const tem = (obj, k) => !!obj && Object.prototype.hasOwnProperty.call(obj, k);
  const limpar = t => String(t ?? '').normalize('NFC').trim().toLowerCase();
  const norm = t => limpar(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
  const tokens = t => String(t ?? '').normalize('NFC').match(/\p{L}+/gu) || [];

  /* ---------- artigos, gênero e plural ---------- */
  function artigos(palavra, genero, plural) {
    const p = limpar(palavra);
    if (!p || !genero) return null;
    const g = genero === 'feminino' ? 'feminino' : 'masculino';
    const pl = plural ? limpar(plural) : null;
    const vogal = /^[aeiouàèéìíòóùú]/i;
    const loRegra = /^(?:z|gn|ps|pn|x|y|i[aeiouàèéìíòóùú]|s[bcdfglmnpqrstvz])/i;
    let artigo, artigoIndef, artigoPlural;
    if (g === 'feminino') {
      const v = vogal.test(p);
      artigo = v ? "l'" : 'la';
      artigoIndef = v ? "un'" : 'una';
      artigoPlural = 'le';
    } else if (loRegra.test(p)) {
      artigo = 'lo';
      artigoIndef = 'uno';
      artigoPlural = 'gli';
    } else if (vogal.test(p)) {
      artigo = "l'";
      artigoIndef = 'un';
      artigoPlural = 'gli';
    } else {
      artigo = 'il';
      artigoIndef = 'un';
      artigoPlural = 'i';
    }
    // Plurais irregulares em que o gênero ou a inicial muda no plural (ex.: uovo -> le uova, dio -> gli dei)
    if (pl && ['uova', 'paia', 'dita', 'braccia', 'labbra', 'ginocchia', 'lenzuola', 'migliaia', 'centinaia'].includes(pl)) {
      artigoPlural = 'le';
    } else if (p === 'dio') {
      artigoPlural = 'gli';
    }
    const juntar = (art, w) => (art.endsWith("'") ? art + w : art + ' ' + w);
    return {
      artigo,
      artigoIndef,
      artigoPlural,
      comArtigo: juntar(artigo, p),
      comArtigoIndef: juntar(artigoIndef, p),
      pluralComArtigo: pl ? juntar(artigoPlural, pl) : null,
    };
  }



  /* ---------- fichas curadas (substantivos, adjetivos, advérbios e palavras-chave) ---------- */
  // Formato compacto: [classe, genero, plural, feminino/formas, nota, traducaoFallback]
  const FICHAS_CURADAS = Object.freeze({
    // Substantivos masculinos e femininos frequentes
    acqua: ['substantivo', 'feminino', 'acque', null, 'Invariável no sentido cotidiano; usa l’ antes de vogal.'],
    aereo: ['substantivo', 'masculino', 'aerei'],
    albergo: ['substantivo', 'masculino', 'alberghi', null, 'Mantém o som duro /g/ no plural: -go → -ghi.'],
    albero: ['substantivo', 'masculino', 'alberi'],
    amico: ['substantivo', 'masculino', 'amici', 'amica', 'Plural em -ci (som suave /tʃ/); feminino: l’amica / le amiche.'],
    amica: ['substantivo', 'feminino', 'amiche', 'amico', 'Recebe h antes de -e no plural para preservar o som /k/.'],
    amore: ['substantivo', 'masculino', 'amori'],
    analisi: ['substantivo', 'feminino', 'analisi', null, 'Invariável no plural (terminado em -si).', 'análise'],
    animale: ['substantivo', 'masculino', 'animali'],
    anno: ['substantivo', 'masculino', 'anni'],
    appartamento: ['substantivo', 'masculino', 'appartamenti'],
    arancia: ['substantivo', 'feminino', 'arance', null, 'Em -cia após consoante não mantém o i no plural (arance).'],
    aria: ['substantivo', 'feminino', 'arie'],
    arte: ['substantivo', 'feminino', 'arti'],
    attore: ['substantivo', 'masculino', 'attori', 'attrice'],
    autobus: ['substantivo', 'masculino', 'autobus', null, 'Invariável no plural (terminado em consoante).'],
    auto: ['substantivo', 'feminino', 'auto', null, 'Abreviação de automobile; feminina e invariável no plural.'],
    automobile: ['substantivo', 'feminino', 'automobili'],
    bagno: ['substantivo', 'masculino', 'bagni'],
    bambino: ['substantivo', 'masculino', 'bambini', 'bambina'],
    bambina: ['substantivo', 'feminino', 'bambine', 'bambino'],
    banca: ['substantivo', 'feminino', 'banche', null, 'Recebe h no plural (-ca → -che).'],
    bar: ['substantivo', 'masculino', 'bar', null, 'Invariável no plural (terminado em consoante).'],
    bici: ['substantivo', 'feminino', 'bici', null, 'Abreviação de bicicletta; feminina e invariável no plural.'],
    bicicletta: ['substantivo', 'feminino', 'biciclette'],
    bicchiere: ['substantivo', 'masculino', 'bicchieri'],
    biglietto: ['substantivo', 'masculino', 'biglietti'],
    birra: ['substantivo', 'feminino', 'birre'],
    bocca: ['substantivo', 'feminino', 'bocche'],
    borsa: ['substantivo', 'feminino', 'borse'],
    bottega: ['substantivo', 'feminino', 'botteghe'],
    braccio: ['substantivo', 'masculino', 'braccia', null, 'Plural feminino irregular em -a (le braccia).'],
    caffe: ['substantivo', 'masculino', 'caffè', null, null],
    'caffè': ['substantivo', 'masculino', 'caffè', null, 'Invariável no plural (terminado em vogal tônica).'],
    camera: ['substantivo', 'feminino', 'camere'],
    cameriere: ['substantivo', 'masculino', 'camerieri', 'cameriera'],
    camicia: ['substantivo', 'feminino', 'camicie'],
    cane: ['substantivo', 'masculino', 'cani'],
    canzone: ['substantivo', 'feminino', 'canzoni'],
    cappello: ['substantivo', 'masculino', 'cappelli'],
    carattere: ['substantivo', 'masculino', 'caratteri'],
    carne: ['substantivo', 'feminino', 'carni'],
    casa: ['substantivo', 'feminino', 'case'],
    cavallo: ['substantivo', 'masculino', 'cavalli'],
    cellulare: ['substantivo', 'masculino', 'cellulari'],
    cena: ['substantivo', 'feminino', 'cene'],
    centro: ['substantivo', 'masculino', 'centri'],
    chiave: ['substantivo', 'feminino', 'chiavi', null, 'Substantivo feminino terminado em -e (plural em -i: le chiavi).'],
    cinema: ['substantivo', 'masculino', 'cinema', null, 'Masculino invariável (abreviação de cinematografo).'],
    'città': ['substantivo', 'feminino', 'città', null, 'Feminino e invariável no plural (terminado em vogal acentuada).'],
    classe: ['substantivo', 'feminino', 'classi'],
    colazione: ['substantivo', 'feminino', 'colazioni'],
    colore: ['substantivo', 'masculino', 'colori'],
    compito: ['substantivo', 'masculino', 'compiti'],
    computer: ['substantivo', 'masculino', 'computer', null, 'Invariável no plural.'],
    conto: ['substantivo', 'masculino', 'conti'],
    corpo: ['substantivo', 'masculino', 'corpi'],
    cosa: ['substantivo', 'feminino', 'cose'],
    crisi: ['substantivo', 'feminino', 'crisi', null, 'Feminino e invariável no plural (-si).'],
    cucina: ['substantivo', 'feminino', 'cucine'],
    cuore: ['substantivo', 'masculino', 'cuori'],
    denaro: ['substantivo', 'masculino', 'denari'],
    dio: ['substantivo', 'masculino', 'dei', null, 'Plural irregular com artigo gli: gli dei.'],
    dito: ['substantivo', 'masculino', 'dita', null, 'Plural feminino irregular em -a (le dita).'],
    domanda: ['substantivo', 'feminino', 'domande'],
    donna: ['substantivo', 'feminino', 'donne'],
    dottore: ['substantivo', 'masculino', 'dottori', 'dottoressa'],
    entrata: ['substantivo', 'feminino', 'entrate'],
    errore: ['substantivo', 'masculino', 'errori'],
    esame: ['substantivo', 'masculino', 'esami'],
    esempio: ['substantivo', 'masculino', 'esempi'],
    estate: ['substantivo', 'feminino', 'estati'],
    'età': ['substantivo', 'feminino', 'età', null, 'Feminino invariável no plural.'],
    euro: ['substantivo', 'masculino', 'euro', null, 'Invariável no plural: un euro, due euro.'],
    famiglia: ['substantivo', 'feminino', 'famiglie'],
    farmacia: ['substantivo', 'feminino', 'farmacie'],
    febbre: ['substantivo', 'feminino', 'febbri'],
    festa: ['substantivo', 'feminino', 'feste'],
    figlio: ['substantivo', 'masculino', 'figli', 'figlia'],
    figlia: ['substantivo', 'feminino', 'figlie', 'figlio'],
    film: ['substantivo', 'masculino', 'film', null, 'Invariável no plural.'],
    fine: ['substantivo', 'feminino', 'fini', null, 'Feminino como «fim, término» (la fine); masculino como «objetivo» (il fine).'],
    finestra: ['substantivo', 'feminino', 'finestre'],
    fiore: ['substantivo', 'masculino', 'fiori'],
    fiume: ['substantivo', 'masculino', 'fiumi'],
    formaggio: ['substantivo', 'masculino', 'formaggi'],
    foto: ['substantivo', 'feminino', 'foto', null, 'Abreviação de fotografia; feminina e invariável (la foto / le foto).'],
    frase: ['substantivo', 'feminino', 'frasi'],
    fratello: ['substantivo', 'masculino', 'fratelli', 'sorella'],
    frutta: ['substantivo', 'feminino', 'frutta', null, 'Substantivo coletivo feminino.'],
    gatto: ['substantivo', 'masculino', 'gatti', 'gatta'],
    genere: ['substantivo', 'masculino', 'generi'],
    gente: ['substantivo', 'feminino', 'genti', null, 'Usado normalmente no singular: la gente (o pessoal/as pessoas).'],
    giacca: ['substantivo', 'feminino', 'giacche'],
    giardino: ['substantivo', 'masculino', 'giardini'],
    ginocchio: ['substantivo', 'masculino', 'ginocchia', null, 'Plural feminino irregular em -a (le ginocchia).'],
    gioco: ['substantivo', 'masculino', 'giochi'],
    giornale: ['substantivo', 'masculino', 'giornali'],
    giorno: ['substantivo', 'masculino', 'giorni'],
    gnomo: ['substantivo', 'masculino', 'gnomi', null, 'Usa o artigo lo antes de gn: lo gnomo / gli gnomi.', 'gnomo'],
    guerra: ['substantivo', 'feminino', 'guerre'],
    hotel: ['substantivo', 'masculino', 'hotel', null, 'Invariável no plural (l’hotel / gli hotel).'],
    idea: ['substantivo', 'feminino', 'idee'],
    informazione: ['substantivo', 'feminino', 'informazioni'],
    ingegnere: ['substantivo', 'masculino', 'ingegneri'],
    inizio: ['substantivo', 'masculino', 'inizi'],
    inverno: ['substantivo', 'masculino', 'inverni'],
    isola: ['substantivo', 'feminino', 'isole'],
    labbro: ['substantivo', 'masculino', 'labbra', null, 'Plural feminino irregular em -a (le labbra).'],
    lago: ['substantivo', 'masculino', 'laghi'],
    latte: ['substantivo', 'masculino', 'latti', null, 'Em italiano é masculino: il latte.'],
    lavoro: ['substantivo', 'masculino', 'lavori'],
    lettera: ['substantivo', 'feminino', 'lettere'],
    letto: ['substantivo', 'masculino', 'letti'],
    lezione: ['substantivo', 'feminino', 'lezioni'],
    libro: ['substantivo', 'masculino', 'libri'],
    lingua: ['substantivo', 'feminino', 'lingue'],
    luce: ['substantivo', 'feminino', 'luci'],
    macchina: ['substantivo', 'feminino', 'macchine'],
    madre: ['substantivo', 'feminino', 'madri', 'padre'],
    malattia: ['substantivo', 'feminino', 'malattie'],
    mano: ['substantivo', 'feminino', 'mani', null, 'Substantivo feminino terminado em -o (la mano / le mani).'],
    mare: ['substantivo', 'masculino', 'mari'],
    marito: ['substantivo', 'masculino', 'mariti', 'moglie'],
    mattina: ['substantivo', 'feminino', 'mattine'],
    mela: ['substantivo', 'feminino', 'mele'],
    mercato: ['substantivo', 'masculino', 'mercati'],
    mese: ['substantivo', 'masculino', 'mesi'],
    mestiere: ['substantivo', 'masculino', 'mestieri'],
    metro: ['substantivo', 'feminino', 'metro', null, 'Invariável como metrô (la metro / le metro).'],
    minuto: ['substantivo', 'masculino', 'minuti'],
    modo: ['substantivo', 'masculino', 'modi'],
    moglie: ['substantivo', 'feminino', 'mogli', 'marito', 'Plural irregular: la moglie / le mogli.'],
    momento: ['substantivo', 'masculino', 'momenti'],
    montagna: ['substantivo', 'feminino', 'montagne'],
    morte: ['substantivo', 'feminino', 'morti'],
    motivo: ['substantivo', 'masculino', 'motivi'],
    muro: ['substantivo', 'masculino', 'muri'],
    museo: ['substantivo', 'masculino', 'musei'],
    musica: ['substantivo', 'feminino', 'musiche'],
    naso: ['substantivo', 'masculino', 'nasi'],
    nave: ['substantivo', 'feminino', 'navi'],
    nazione: ['substantivo', 'feminino', 'nazioni'],
    negozio: ['substantivo', 'masculino', 'negozi'],
    neve: ['substantivo', 'feminino', 'nevi'],
    nome: ['substantivo', 'masculino', 'nomi'],
    nonno: ['substantivo', 'masculino', 'nonni', 'nonna'],
    nonna: ['substantivo', 'feminino', 'nonne', 'nonno'],
    notte: ['substantivo', 'feminino', 'notti'],
    numero: ['substantivo', 'masculino', 'numeri'],
    occhi: ['substantivo', 'masculino', 'occhi'],
    occhio: ['substantivo', 'masculino', 'occhi', null, 'Plural em -i simples: l’occhio / gli occhi.'],
    odio: ['substantivo', 'masculino', 'odi'],
    ora: ['substantivo', 'feminino', 'ore'],
    orecchio: ['substantivo', 'masculino', 'orecchi'],
    orologio: ['substantivo', 'masculino', 'orologi'],
    ospedale: ['substantivo', 'masculino', 'ospedali'],
    pace: ['substantivo', 'feminino', 'paci'],
    padre: ['substantivo', 'masculino', 'padri', 'madre'],
    paese: ['substantivo', 'masculino', 'paesi'],
    paio: ['substantivo', 'masculino', 'paia', null, 'Plural feminino irregular em -a (le paia).'],
    pane: ['substantivo', 'masculino', 'pani'],
    parco: ['substantivo', 'masculino', 'parchi'],
    parola: ['substantivo', 'feminino', 'parole'],
    parte: ['substantivo', 'feminino', 'parti'],
    passaporto: ['substantivo', 'masculino', 'passaporti'],
    paura: ['substantivo', 'feminino', 'paure'],
    pavimento: ['substantivo', 'masculino', 'pavimenti'],
    persona: ['substantivo', 'feminino', 'persone', null, 'Sempre feminino em italiano, mesmo para homens (una persona gentil).'],
    pesce: ['substantivo', 'masculino', 'pesci'],
    piazza: ['substantivo', 'feminino', 'piazze'],
    piede: ['substantivo', 'masculino', 'piedi'],
    pioggia: ['substantivo', 'feminino', 'piogge'],
    pomeriggio: ['substantivo', 'masculino', 'pomeriggi'],
    pomodoro: ['substantivo', 'masculino', 'pomodori'],
    porta: ['substantivo', 'feminino', 'porte'],
    portiere: ['substantivo', 'masculino', 'portieri'],
    porto: ['substantivo', 'masculino', 'porti'],
    pranzo: ['substantivo', 'masculino', 'pranzi'],
    prezzo: ['substantivo', 'masculino', 'prezzi'],
    primavera: ['substantivo', 'feminino', 'primavere'],
    principio: ['substantivo', 'masculino', 'principi'],
    problema: ['substantivo', 'masculino', 'problemi', null, 'Substantivo masculino terminado em -a (il problema / i problemi).'],
    programma: ['substantivo', 'masculino', 'programmi', null, 'Substantivo masculino terminado em -a (il programma / i programmi).'],
    psicologo: ['substantivo', 'masculino', 'psicologi', 'psicologa', 'Usa o artigo lo antes de ps: lo psicologo / gli psicologi.'],
    quartiere: ['substantivo', 'masculino', 'quartieri'],
    radio: ['substantivo', 'feminino', 'radio', null, 'Feminino e invariável no plural (la radio / le radio).'],
    ragazza: ['substantivo', 'feminino', 'ragazze', 'ragazzo'],
    ragazzo: ['substantivo', 'masculino', 'ragazzi', 'ragazza'],
    ragione: ['substantivo', 'feminino', 'ragioni'],
    regalo: ['substantivo', 'masculino', 'regali'],
    rete: ['substantivo', 'feminino', 'reti'],
    risposta: ['substantivo', 'feminino', 'risposte'],
    ristorante: ['substantivo', 'masculino', 'ristoranti'],
    sale: ['substantivo', 'masculino', 'sali'],
    salute: ['substantivo', 'feminino', 'saluti'],
    sbaglio: ['substantivo', 'masculino', 'sbagli', null, 'Usa lo antes de s + consoante: lo sbaglio / gli sbagli.'],
    scala: ['substantivo', 'feminino', 'scale'],
    scarpa: ['substantivo', 'feminino', 'scarpe'],
    sconto: ['substantivo', 'masculino', 'sconti'],
    scuola: ['substantivo', 'feminino', 'scuole'],
    sedia: ['substantivo', 'feminino', 'sedie'],
    sera: ['substantivo', 'feminino', 'sere'],
    serie: ['substantivo', 'feminino', 'serie', null, 'Invariável no plural (terminado em -ie).'],
    settimana: ['substantivo', 'feminino', 'settimane'],
    sistema: ['substantivo', 'masculino', 'sistemi', null, 'Substantivo masculino terminado em -a (il sistema / i sistemi).'],
    soldi: ['substantivo', 'masculino', 'soldi', null, 'Usado normalmente no plural: i soldi (o dinheiro).', 'dinheiro'],
    soldo: ['substantivo', 'masculino', 'soldi'],
    sole: ['substantivo', 'masculino', 'soli'],
    soluzione: ['substantivo', 'feminino', 'soluzioni'],
    sorella: ['substantivo', 'feminino', 'sorelle', 'fratello'],
    specie: ['substantivo', 'feminino', 'specie', null, 'Invariável no plural (terminado em -ie).'],
    spiaggia: ['substantivo', 'feminino', 'spiagge', null, 'Usa la no singular (feminino com s + consoante também usa la: la spiaggia).'],
    sport: ['substantivo', 'masculino', 'sport', null, 'Usa lo antes de sp e é invariável: lo sport / gli sport.'],
    stanza: ['substantivo', 'feminino', 'stanze'],
    stato: ['substantivo', 'masculino', 'stati', null, 'Usa lo antes de st: lo stato / gli stati.'],
    stazione: ['substantivo', 'feminino', 'stazioni'],
    strada: ['substantivo', 'feminino', 'strade'],
    studente: ['substantivo', 'masculino', 'studenti', 'studentessa', 'Usa lo antes de st: lo studente / gli studenti.'],
    studentessa: ['substantivo', 'feminino', 'studentesse', 'studente'],
    studio: ['substantivo', 'masculino', 'studi'],
    supermercato: ['substantivo', 'masculino', 'supermercati'],
    tavolo: ['substantivo', 'masculino', 'tavoli'],
    'tè': ['substantivo', 'masculino', 'tè', null, 'Invariável no plural: il tè / i tè.'],
    telefonino: ['substantivo', 'masculino', 'telefonini'],
    telefono: ['substantivo', 'masculino', 'telefoni'],
    tema: ['substantivo', 'masculino', 'temi', null, 'Substantivo masculino terminado em -a (il tema / i temi).'],
    tempo: ['substantivo', 'masculino', 'tempi'],
    testa: ['substantivo', 'feminino', 'teste'],
    tetto: ['substantivo', 'masculino', 'tetti'],
    treno: ['substantivo', 'masculino', 'treni'],
    uccello: ['substantivo', 'masculino', 'uccelli'],
    ufficio: ['substantivo', 'masculino', 'uffici'],
    'università': ['substantivo', 'feminino', 'università', null, 'Feminino invariável no plural (l’università / le università).'],
    uomo: ['substantivo', 'masculino', 'uomini', 'donna', 'Plural irregular: l’uomo / gli uomini.'],
    uovo: ['substantivo', 'masculino', 'uova', null, 'Singular masculino (l’uovo) e plural feminino irregular (le uova).'],
    uscita: ['substantivo', 'feminino', 'uscite'],
    valigia: ['substantivo', 'feminino', 'valigie'],
    vento: ['substantivo', 'masculino', 'venti'],
    verdura: ['substantivo', 'feminino', 'verdure'],
    vestito: ['substantivo', 'masculino', 'vestiti'],
    via: ['substantivo', 'feminino', 'vie'],
    viaggio: ['substantivo', 'masculino', 'viaggi'],
    vino: ['substantivo', 'masculino', 'vini'],
    vita: ['substantivo', 'feminino', 'vite'],
    voce: ['substantivo', 'feminino', 'voci'],
    zaino: ['substantivo', 'masculino', 'zaini', null, 'Usa lo antes de z: lo zaino / gli zaini.'],
    zia: ['substantivo', 'feminino', 'zie', 'zio'],
    zio: ['substantivo', 'masculino', 'zii', 'zia', 'Usa lo antes de z: lo zio / gli zii.'],
    zucchero: ['substantivo', 'masculino', 'zuccheri', null, 'Usa lo antes de z: lo zucchero.'],

    // Adjetivos frequentes
    allegro: ['adjetivo', null, 'allegri', { ms: 'allegro', fs: 'allegra', mp: 'allegri', fp: 'allegre' }],
    alto: ['adjetivo', null, 'alti', { ms: 'alto', fs: 'alta', mp: 'alti', fp: 'alte' }],
    amaro: ['adjetivo', null, 'amari', { ms: 'amaro', fs: 'amara', mp: 'amari', fp: 'amare' }],
    ampio: ['adjetivo', null, 'ampi', { ms: 'ampio', fs: 'ampia', mp: 'ampi', fp: 'ampie' }],
    antipatico: ['adjetivo', null, 'antipatici', { ms: 'antipatico', fs: 'antipatica', mp: 'antipatici', fp: 'antipatiche' }],
    aperto: ['adjetivo', null, 'aperti', { ms: 'aperto', fs: 'aperta', mp: 'aperti', fp: 'aperte' }],
    azzurro: ['adjetivo', null, 'azzurri', { ms: 'azzurro', fs: 'azzurra', mp: 'azzurri', fp: 'azzurre' }],
    bagnato: ['adjetivo', null, 'bagnati', { ms: 'bagnato', fs: 'bagnata', mp: 'bagnati', fp: 'bagnate' }],
    basso: ['adjetivo', null, 'bassi', { ms: 'basso', fs: 'bassa', mp: 'bassi', fp: 'basse' }],
    bello: ['adjetivo', null, 'belli', { ms: 'bello', fs: 'bella', mp: 'belli', fp: 'belle' }, 'Antes de substantivo segue as regras do artigo definido (bel, bell’, bello, bei, begli).'],
    bianco: ['adjetivo', null, 'bianchi', { ms: 'bianco', fs: 'bianca', mp: 'bianchi', fp: 'bianche' }],
    blu: ['adjetivo', null, 'blu', null, 'Adjetivo invariável em gênero e número.'],
    brutto: ['adjetivo', null, 'brutti', { ms: 'brutto', fs: 'brutta', mp: 'brutti', fp: 'brutte' }],
    buono: ['adjetivo', null, 'buoni', { ms: 'buono', fs: 'buona', mp: 'buoni', fp: 'buone' }, 'Antes de substantivo segue as formas de un/uno (buon, buono, buona, buon’).'],
    caldo: ['adjetivo', null, 'caldi', { ms: 'caldo', fs: 'calda', mp: 'caldi', fp: 'calde' }],
    calmo: ['adjetivo', null, 'calmi', { ms: 'calmo', fs: 'calma', mp: 'calmi', fp: 'calme' }],
    caro: ['adjetivo', null, 'cari', { ms: 'caro', fs: 'cara', mp: 'cari', fp: 'care' }],
    cattivo: ['adjetivo', null, 'cattivi', { ms: 'cattivo', fs: 'cattiva', mp: 'cattivi', fp: 'cattive' }],
    chiaro: ['adjetivo', null, 'chiari', { ms: 'chiaro', fs: 'chiara', mp: 'chiari', fp: 'chiare' }],
    chiuso: ['adjetivo', null, 'chiusi', { ms: 'chiuso', fs: 'chiusa', mp: 'chiusi', fp: 'chiuse' }],
    complicato: ['adjetivo', null, 'complicati', { ms: 'complicato', fs: 'complicata', mp: 'complicati', fp: 'complicate' }],
    contento: ['adjetivo', null, 'contenti', { ms: 'contento', fs: 'contenta', mp: 'contenti', fp: 'contente' }],
    conveniente: ['adjetivo', null, 'convenienti', { ms: 'conveniente', fs: 'conveniente', mp: 'convenienti', fp: 'convenienti' }],
    corretto: ['adjetivo', null, 'corretti', { ms: 'corretto', fs: 'corretta', mp: 'corretti', fp: 'corrette' }],
    corto: ['adjetivo', null, 'corti', { ms: 'corto', fs: 'corta', mp: 'corti', fp: 'corte' }],
    costoso: ['adjetivo', null, 'costosi', { ms: 'costoso', fs: 'costosa', mp: 'costosi', fp: 'costose' }],
    debole: ['adjetivo', null, 'deboli', { ms: 'debole', fs: 'debole', mp: 'deboli', fp: 'deboli' }],
    difficile: ['adjetivo', null, 'difficili', { ms: 'difficile', fs: 'difficile', mp: 'difficili', fp: 'difficili' }],
    diverso: ['adjetivo', null, 'diversi', { ms: 'diverso', fs: 'diversa', mp: 'diversi', fp: 'diverse' }],
    dolce: ['adjetivo', null, 'dolci', { ms: 'dolce', fs: 'dolce', mp: 'dolci', fp: 'dolci' }],
    economico: ['adjetivo', null, 'economici', { ms: 'economico', fs: 'economica', mp: 'economici', fp: 'economiche' }],
    educato: ['adjetivo', null, 'educati', { ms: 'educato', fs: 'educata', mp: 'educati', fp: 'educate' }],
    enorme: ['adjetivo', null, 'enormi', { ms: 'enorme', fs: 'enorme', mp: 'enormi', fp: 'enormi' }],
    errato: ['adjetivo', null, 'errati', { ms: 'errato', fs: 'errata', mp: 'errati', fp: 'errate' }],
    esatto: ['adjetivo', null, 'esatti', { ms: 'esatto', fs: 'esatta', mp: 'esatti', fp: 'esatte' }],
    facile: ['adjetivo', null, 'facili', { ms: 'facile', fs: 'facile', mp: 'facili', fp: 'facili' }],
    falso: ['adjetivo', null, 'falsi', { ms: 'falso', fs: 'falsa', mp: 'falsi', fp: 'false' }],
    felice: ['adjetivo', null, 'felici', { ms: 'felice', fs: 'felice', mp: 'felici', fp: 'felici' }],
    forte: ['adjetivo', null, 'forti', { ms: 'forte', fs: 'forte', mp: 'forti', fp: 'forti' }],
    freddo: ['adjetivo', null, 'freddi', { ms: 'freddo', fs: 'fredda', mp: 'freddi', fp: 'fredde' }],
    gentile: ['adjetivo', null, 'gentili', { ms: 'gentile', fs: 'gentile', mp: 'gentili', fp: 'gentili' }],
    giallo: ['adjetivo', null, 'gialli', { ms: 'giallo', fs: 'gialla', mp: 'gialli', fp: 'gialle' }],
    giovane: ['adjetivo', null, 'giovani', { ms: 'giovane', fs: 'giovane', mp: 'giovani', fp: 'giovani' }],
    giusto: ['adjetivo', null, 'giusti', { ms: 'giusto', fs: 'giusta', mp: 'giusti', fp: 'giuste' }],
    grande: ['adjetivo', null, 'grandi', { ms: 'grande', fs: 'grande', mp: 'grandi', fp: 'grandi' }, 'Adjetivo de duas terminações (-e no singular, -i no plural).'],
    grigio: ['adjetivo', null, 'grigi', { ms: 'grigio', fs: 'grigia', mp: 'grigi', fp: 'grigie' }],
    importante: ['adjetivo', null, 'importanti', { ms: 'importante', fs: 'importante', mp: 'importanti', fp: 'importanti' }],
    impossibile: ['adjetivo', null, 'impossibili', { ms: 'impossibile', fs: 'impossibile', mp: 'impossibili', fp: 'impossibili' }],
    infelice: ['adjetivo', null, 'infelici', { ms: 'infelice', fs: 'infelice', mp: 'infelici', fp: 'infelici' }],
    intelligente: ['adjetivo', null, 'intelligenti', { ms: 'intelligente', fs: 'intelligente', mp: 'intelligenti', fp: 'intelligenti' }],
    inutile: ['adjetivo', null, 'inutili', { ms: 'inutile', fs: 'inutile', mp: 'inutili', fp: 'inutili' }],
    italiano: ['adjetivo', null, 'italiani', { ms: 'italiano', fs: 'italiana', mp: 'italiani', fp: 'italiane' }],
    largo: ['adjetivo', null, 'larghi', { ms: 'largo', fs: 'larga', mp: 'larghi', fp: 'larghe' }],
    lento: ['adjetivo', null, 'lenti', { ms: 'lento', fs: 'lenta', mp: 'lenti', fp: 'lente' }],
    libero: ['adjetivo', null, 'liberi', { ms: 'libero', fs: 'libera', mp: 'liberi', fp: 'libere' }],
    lontano: ['adjetivo', null, 'lontani', { ms: 'lontano', fs: 'lontana', mp: 'lontani', fp: 'lontane' }],
    lungo: ['adjetivo', null, 'lunghi', { ms: 'lungo', fs: 'lunga', mp: 'lunghi', fp: 'lunghe' }],
    malato: ['adjetivo', null, 'malati', { ms: 'malato', fs: 'malata', mp: 'malati', fp: 'malate' }],
    marrone: ['adjetivo', null, 'marroni', { ms: 'marrone', fs: 'marrone', mp: 'marroni', fp: 'marroni' }],
    nero: ['adjetivo', null, 'neri', { ms: 'nero', fs: 'nera', mp: 'neri', fp: 'nere' }],
    nuovo: ['adjetivo', null, 'nuovi', { ms: 'nuovo', fs: 'nuova', mp: 'nuovi', fp: 'nuove' }],
    occupato: ['adjetivo', null, 'occupati', { ms: 'occupato', fs: 'occupata', mp: 'occupati', fp: 'occupate' }],
    ottimo: ['adjetivo', null, 'ottimi', { ms: 'ottimo', fs: 'ottima', mp: 'ottimi', fp: 'ottime' }],
    pericoloso: ['adjetivo', null, 'pericolosi', { ms: 'pericoloso', fs: 'pericolosa', mp: 'pericolosi', fp: 'pericolose' }],
    pessimo: ['adjetivo', null, 'pessimi', { ms: 'pessimo', fs: 'pessima', mp: 'pessimi', fp: 'pessime' }],
    piccolo: ['adjetivo', null, 'piccoli', { ms: 'piccolo', fs: 'piccola', mp: 'piccoli', fp: 'piccole' }],
    pieno: ['adjetivo', null, 'pieni', { ms: 'pieno', fs: 'piena', mp: 'pieni', fp: 'piene' }],
    possibile: ['adjetivo', null, 'possibili', { ms: 'possibile', fs: 'possibile', mp: 'possibili', fp: 'possibili' }],
    povero: ['adjetivo', null, 'poveri', { ms: 'povero', fs: 'povera', mp: 'poveri', fp: 'povere' }],
    primo: ['adjetivo', null, 'primi', { ms: 'primo', fs: 'prima', mp: 'primi', fp: 'prime' }],
    pronto: ['adjetivo', null, 'pronti', { ms: 'pronto', fs: 'pronta', mp: 'pronti', fp: 'pronte' }],
    prossimo: ['adjetivo', null, 'prossimi', { ms: 'prossimo', fs: 'prossima', mp: 'prossimi', fp: 'prossime' }],
    pulito: ['adjetivo', null, 'puliti', { ms: 'pulito', fs: 'pulita', mp: 'puliti', fp: 'pulite' }],
    rapido: ['adjetivo', null, 'rapidi', { ms: 'rapido', fs: 'rapida', mp: 'rapidi', fp: 'rapide' }],
    ricco: ['adjetivo', null, 'ricchi', { ms: 'ricco', fs: 'ricca', mp: 'ricchi', fp: 'ricche' }],
    rosa: ['adjetivo', null, 'rosa', null, 'Cor invariável em gênero e número.'],
    rosso: ['adjetivo', null, 'rossi', { ms: 'rosso', fs: 'rossa', mp: 'rossi', fp: 'rosse' }],
    sano: ['adjetivo', null, 'sani', { ms: 'sano', fs: 'sana', mp: 'sani', fp: 'sane' }],
    sbagliato: ['adjetivo', null, 'sbagliati', { ms: 'sbagliato', fs: 'sbagliata', mp: 'sbagliati', fp: 'sbagliate' }],
    scuro: ['adjetivo', null, 'scuri', { ms: 'scuro', fs: 'scura', mp: 'scuri', fp: 'scure' }],
    secco: ['adjetivo', null, 'secchi', { ms: 'secco', fs: 'secca', mp: 'secchi', fp: 'secche' }],
    semplice: ['adjetivo', null, 'semplici', { ms: 'semplice', fs: 'semplice', mp: 'semplici', fp: 'semplici' }],
    serio: ['adjetivo', null, 'seri', { ms: 'serio', fs: 'seria', mp: 'seri', fp: 'serie' }],
    sicuro: ['adjetivo', null, 'sicuri', { ms: 'sicuro', fs: 'sicura', mp: 'sicuri', fp: 'sicure' }],
    simile: ['adjetivo', null, 'simili', { ms: 'simile', fs: 'simile', mp: 'simili', fp: 'simili' }],
    simpatico: ['adjetivo', null, 'simpatici', { ms: 'simpatico', fs: 'simpatica', mp: 'simpatici', fp: 'simpatiche' }],
    sporco: ['adjetivo', null, 'sporchi', { ms: 'sporco', fs: 'sporca', mp: 'sporchi', fp: 'sporche' }],
    stanco: ['adjetivo', null, 'stanchi', { ms: 'stanco', fs: 'stanca', mp: 'stanchi', fp: 'stanche' }],
    stretto: ['adjetivo', null, 'stretti', { ms: 'stretto', fs: 'stretta', mp: 'stretti', fp: 'strette' }],
    tranquillo: ['adjetivo', null, 'tranquilli', { ms: 'tranquillo', fs: 'tranquilla', mp: 'tranquilli', fp: 'tranquille' }],
    triste: ['adjetivo', null, 'tristi', { ms: 'triste', fs: 'triste', mp: 'tristi', fp: 'tristi' }],
    uguale: ['adjetivo', null, 'uguali', { ms: 'uguale', fs: 'uguale', mp: 'uguali', fp: 'uguali' }],
    ultimo: ['adjetivo', null, 'ultimi', { ms: 'ultimo', fs: 'ultima', mp: 'ultimi', fp: 'ultime' }],
    vecchio: ['adjetivo', null, 'vecchi', { ms: 'vecchio', fs: 'vecchia', mp: 'vecchi', fp: 'vecchie' }],
    veloce: ['adjetivo', null, 'veloci', { ms: 'veloce', fs: 'veloce', mp: 'veloci', fp: 'veloci' }],
    verde: ['adjetivo', null, 'verdi', { ms: 'verde', fs: 'verde', mp: 'verdi', fp: 'verdi' }],
    vero: ['adjetivo', null, 'veri', { ms: 'vero', fs: 'vera', mp: 'veri', fp: 'vere' }],
    vicino: ['adjetivo', null, 'vicini', { ms: 'vicino', fs: 'vicina', mp: 'vicini', fp: 'vicine' }],
    vuoto: ['adjetivo', null, 'vuoti', { ms: 'vuoto', fs: 'vuota', mp: 'vuoti', fp: 'vuote' }],

    // Advérbios e palavras invariáveis frequentes
    abbastanza: ['advérbio'],
    adesso: ['advérbio'],
    ancora: ['advérbio'],
    bene: ['advérbio'],
    certamente: ['advérbio'],
    davanti: ['advérbio'],
    davvero: ['advérbio'],
    dentro: ['advérbio'],
    dietro: ['advérbio'],
    domani: ['advérbio'],
    dopo: ['advérbio'],
    forse: ['advérbio'],
    fuori: ['advérbio'],
    'già': ['advérbio'],
    ieri: ['advérbio'],
    insieme: ['advérbio'],
    'là': ['advérbio'],
    'lì': ['advérbio'],
    mai: ['advérbio'],
    male: ['advérbio'],
    meglio: ['advérbio'],
    meno: ['advérbio'],
    molto: ['advérbio'],
    niente: ['pronome'],
    no: ['advérbio'],
    oggi: ['advérbio'],
    ora: ['advérbio'],
    peggio: ['advérbio'],
    'più': ['advérbio'],
    poco: ['advérbio'],
    presto: ['advérbio'],
    prima: ['advérbio'],
    probabilmente: ['advérbio'],
    qua: ['advérbio'],
    qui: ['advérbio'],
    sempre: ['advérbio'],
    'sì': ['advérbio'],
    solo: ['advérbio'],
    sopra: ['advérbio'],
    sotto: ['advérbio'],
    spesso: ['advérbio'],
    subito: ['advérbio'],
    tanto: ['advérbio'],
    tardi: ['advérbio'],
    troppo: ['advérbio'],
    tutto: ['pronome'],
    veramente: ['advérbio'],
  });

  /* ---------- sinônimos e antônimos ---------- */
  const GRUPOS_SINONIMOS = [
    ['albergo', 'hotel'],
    ['macchina', 'auto', 'automobile'],
    ['bicicletta', 'bici'],
    ['cellulare', 'telefonino', 'telefono'],
    ['lavoro', 'mestiere'],
    ['soldi', 'denaro'],
    ['strada', 'via'],
    ['negozio', 'bottega'],
    ['paese', 'nazione'],
    ['sbaglio', 'errore'],
    ['motivo', 'ragione'],
    ['inizio', 'principio'],
    ['felice', 'contento', 'allegro'],
    ['triste', 'infelice'],
    ['grande', 'ampio', 'enorme'],
    ['veloce', 'rapido'],
    ['facile', 'semplice'],
    ['difficile', 'complicato'],
    ['giusto', 'corretto', 'esatto'],
    ['sbagliato', 'errato'],
    ['tranquillo', 'calmo'],
    ['caro', 'costoso'],
    ['economico', 'conveniente'],
    ['vicino', 'prossimo'],
    ['buono', 'ottimo'],
    ['cattivo', 'pessimo'],
    ['cominciare', 'iniziare'],
    ['finire', 'terminare', 'concludere'],
    ['capire', 'comprendere'],
    ['domandare', 'chiedere'],
    ['guardare', 'osservare'],
    ['parlare', 'chiacchierare', 'discutere'],
    ['prendere', 'afferrare'],
    ['tornare', 'ritornare'],
    ['restare', 'rimanere'],
    ['trovare', 'scoprire'],
    ['aiutare', 'sostenere'],
    ['usare', 'utilizzare'],
    ['comprare', 'acquistare'],
    ['mandare', 'inviare', 'spedire'],
    ['adesso', 'ora', 'subito'],
    ['molto', 'tanto'],
    ['forse', 'probabilmente'],
    ['veramente', 'davvero'],
    ['casa', 'appartamento'],
    ['camera', 'stanza'],
  ];

  const PARES_ANTONIMOS = [
    ['grande', 'piccolo'],
    ['buono', 'cattivo'],
    ['bello', 'brutto'],
    ['nuovo', 'vecchio'],
    ['giovane', 'vecchio'],
    ['alto', 'basso'],
    ['lungo', 'corto'],
    ['largo', 'stretto'],
    ['veloce', 'lento'],
    ['facile', 'difficile'],
    ['chiaro', 'scuro'],
    ['pieno', 'vuoto'],
    ['aperto', 'chiuso'],
    ['vicino', 'lontano'],
    ['primo', 'ultimo'],
    ['vero', 'falso'],
    ['giusto', 'sbagliato'],
    ['felice', 'triste'],
    ['forte', 'debole'],
    ['ricco', 'povero'],
    ['caro', 'economico'],
    ['dolce', 'amaro'],
    ['caldo', 'freddo'],
    ['pulito', 'sporco'],
    ['secco', 'bagnato'],
    ['libero', 'occupato'],
    ['sano', 'malato'],
    ['simpatico', 'antipatico'],
    ['importante', 'inutile'],
    ['possibile', 'impossibile'],
    ['uguale', 'diverso'],
    ['giorno', 'notte'],
    ['mattina', 'sera'],
    ['inizio', 'fine'],
    ['domanda', 'risposta'],
    ['problema', 'soluzione'],
    ['entrata', 'uscita'],
    ['pace', 'guerra'],
    ['amore', 'odio'],
    ['vita', 'morte'],
    ['salute', 'malattia'],
    ['entrare', 'uscire'],
    ['aprire', 'chiudere'],
    ['cominciare', 'finire'],
    ['iniziare', 'terminare'],
    ['andare', 'venire'],
    ['partire', 'arrivare'],
    ['salire', 'scendere'],
    ['comprare', 'vendere'],
    ['dare', 'ricevere'],
    ['prendere', 'lasciare'],
    ['amare', 'odiare'],
    ['ridere', 'piangere'],
    ['nascere', 'morire'],
    ['ricordare', 'dimenticare'],
    ['accendere', 'spegnere'],
    ['vincere', 'perdere'],
    ['alzarsi', 'sedersi'],
    ['svegliarsi', 'addormentarsi'],
    ['sempre', 'mai'],
    ['molto', 'poco'],
    ['tutto', 'niente'],
    ['presto', 'tardi'],
    ['prima', 'dopo'],
    ['sopra', 'sotto'],
    ['dentro', 'fuori'],
    ['davanti', 'dietro'],
    ['bene', 'male'],
    ['meglio', 'peggio'],
    ['più', 'meno'],
    ['qui', 'là'],
    ['sì', 'no'],
  ];

  const SINONIMOS = new Map();
  const ANTONIMOS = new Map();
  for (const grupo of GRUPOS_SINONIMOS) {
    for (const w of grupo) {
      const atual = SINONIMOS.get(w) || [];
      for (const outro of grupo) if (outro !== w && !atual.includes(outro)) atual.push(outro);
      SINONIMOS.set(w, atual);
    }
  }
  for (const [a, b] of PARES_ANTONIMOS) {
    const la = ANTONIMOS.get(a) || []; if (!la.includes(b)) la.push(b); ANTONIMOS.set(a, la);
    const lb = ANTONIMOS.get(b) || []; if (!lb.includes(a)) lb.push(a); ANTONIMOS.set(b, lb);
  }

  /* ---------- conjugador de verbos italianos ---------- */
  const VERBOS_FREQUENTES = Object.freeze([
    'essere', 'avere', 'andare', 'fare', 'stare', 'dare', 'inviare', 'trasferirsi', 'tradurre', 'dire', 'venire', 'potere', 'volere',
    'dovere', 'sapere', 'uscire', 'riuscire', 'bere', 'tenere', 'rimanere', 'sedere', 'sedersi',
    'scegliere', 'togliere', 'piacere', 'morire', 'nascere', 'crescere', 'conoscere', 'vedere',
    'vivere', 'scrivere', 'leggere', 'prendere', 'mettere', 'chiedere', 'rispondere', 'aprire',
    'chiudere', 'offrire', 'decidere', 'perdere', 'spendere', 'scendere', 'salire', 'cadere',
    'correre', 'ridere', 'parlare', 'mangiare', 'lavorare', 'abitare', 'amare', 'ascoltare',
    'aspettare', 'cercare', 'comprare', 'pagare', 'pensare', 'portare', 'trovare', 'arrivare',
    'partire', 'tornare', 'entrare', 'restare', 'sentire', 'dormire', 'servire', 'seguire',
    'capire', 'finire', 'preferire', 'pulire', 'chiamare', 'chiamarsi', 'alzarsi', 'sentirsi',
    'divertirsi', 'ricordarsi', 'prepararsi', 'vestirsi', 'svegliarsi', 'addormentarsi', 'fermarsi',
  ]);
  const FREQUENTES_SET = new Set(VERBOS_FREQUENTES);

  // Verbos em -ire que usam o infixo -isc- (presente / congiuntivo / imperativo)
  const VERBOS_ISC = new Set([
    'approfondire', 'capire', 'colpire', 'condire', 'costruire', 'definire', 'dimagrire',
    'diminuire', 'favorire', 'finire', 'garantire', 'gestire', 'guarire', 'inserire',
    'preferire', 'proibire', 'pulire', 'restituire', 'riferire', 'sostituire', 'spedire',
    'stupire', 'subire', 'suggerire', 'trasferire', 'ubbidire', 'unire',
  ]);

  // Verbos em -iare onde o i é tônico (invìo -> invii)
  const VERBOS_I_TONICO = new Set(['avviare', 'inviare', 'riavviare', 'sciare', 'spiare']);

  // Auxiliar essere (intransitivos de movimento, estado, mudança, impessoais)
  const AUX_ESSERE = new Set([
    'andare', 'apparire', 'arrivare', 'avvenire', 'bastare', 'cadere', 'capitare', 'convenire',
    'costare', 'crescere', 'divenire', 'diventare', 'durare', 'entrare', 'esistere', 'essere',
    'fuggire', 'giungere', 'mancare', 'morire', 'nascere', 'occorrere', 'parere', 'partire',
    'piacere', 'provenire', 'restare', 'rimanere', 'risultare', 'ritornare', 'riuscire',
    'scadere', 'sembrare', 'sparire', 'stare', 'succedere', 'tornare', 'uscire', 'venire',
  ]);

  // Auxiliar duplo (intransitivo -> essere; transitivo -> avere)
  const AUX_DUPLO = {
    aumentare: ['avere', 'essere', 'Usa avere com objeto direto (aumentare i prezzi) e essere quando algo aumenta por si (i prezzi sono aumentati).'],
    calare: ['avere', 'essere', 'Usa avere com objeto direto e essere quando algo diminui por si.'],
    cambiare: ['avere', 'essere', 'Usa avere com objeto direto (ho cambiato lavoro) e essere quando algo muda (il tempo è cambiato).'],
    cominciare: ['avere', 'essere', 'Usa avere com objeto direto (ho cominciato il libro) e essere quando um evento começa (il film è cominciato).'],
    continuare: ['avere', 'essere', 'Usa avere em ações transitivas e essere para indicar continuidade de estado.'],
    correre: ['avere', 'essere', 'Usa avere quando indica a atividade (ho corso molto) e essere quando há meta de deslocamento (sono corso a casa).'],
    dimagrire: ['essere', 'avere', 'Usa normalmente essere (sono dimagrito/a); avere aparece raramente.'],
    diminuire: ['avere', 'essere', 'Usa avere com objeto direto e essere quando algo diminui por si.'],
    dovere: ['avere', 'essere', 'Usa avere sozinho; diante de outro infinitivo pode adotar o auxiliar desse verbo (sono dovuto partire).'],
    finire: ['avere', 'essere', 'Usa avere com objeto direto (ho finito i compiti) e essere quando algo termina (la lezione è finita).'],
    guarire: ['essere', 'avere', 'Usa essere quando o sujeito se cura (sono guarito/a) e avere quando cura alguém.'],
    ingrassare: ['essere', 'avere', 'Usa normalmente essere para mudança física (è ingrassato/a).'],
    iniziare: ['avere', 'essere', 'Usa avere com objeto direto (ho iniziato il corso) e essere quando algo começa (la festa è iniziata).'],
    migliorare: ['avere', 'essere', 'Usa avere com objeto direto e essere quando algo melhora por si.'],
    nevicare: ['essere', 'avere', 'Verbo impessoal meteorológico: aceita tanto è nevicato quanto ha nevicato.'],
    passare: ['essere', 'avere', 'Usa essere para movimento/tempo decorrido (sono passato da te) e avere com objeto direto (ho passato l’esame).'],
    piovere: ['essere', 'avere', 'Verbo impessoal meteorológico: aceita tanto è piovuto quanto ha piovuto.'],
    potere: ['avere', 'essere', 'Usa avere sozinho; diante de outro infinitivo pode adotar o auxiliar desse verbo (sono potuto venire).'],
    salire: ['essere', 'avere', 'Usa essere para deslocamento (sono salito al secondo piano) e avere com objeto direto (ho salito le scale).'],
    scendere: ['essere', 'avere', 'Usa essere para deslocamento (sono sceso dal treno) e avere com objeto direto (ho sceso le scale).'],
    scorrere: ['essere', 'avere', 'Usa essere para movimento fluido (il tempo è scorso) e avere quando indica percorrer/folhear.'],
    servire: ['avere', 'essere', 'Usa avere quando significa «atender/servir» (ho servito i clienti) e essere quando significa «ser útil» (è servito).'],
    smettere: ['avere', 'essere', 'Usa normalmente avere (ho smesso di fumare).'],
    suonare: ['avere', 'essere', 'Usa avere ao tocar um instrumento (ho suonato il piano) e essere quando algo toca/soa (la sveglia è suonata).'],
    terminare: ['avere', 'essere', 'Usa avere com objeto direto e essere quando algo termina por si.'],
    valere: ['avere', 'essere', 'Aceita avere e essere; no uso padrão prefere-se essere (è valso la pena) ou avere.'],
    vivere: ['avere', 'essere', 'Usa avere com complemento ou duração (ho vissuto a Roma / una bella vita) e essere como intransitivo (sono vissuto a lungo).'],
    volare: ['avere', 'essere', 'Usa essere para deslocamento com destino (sono volato a Milano) e avere para a ação em si.'],
    volere: ['avere', 'essere', 'Usa avere sozinho; diante de outro infinitivo pode adotar o auxiliar desse verbo (sono voluto andare).'],
  };

  // Particípios passados irregulares (masculino singular)
  const PP_IRREG = {
    accendere: 'acceso', accogliere: 'accolto', accorgere: 'accorto', aggiungere: 'aggiunto',
    ammettere: 'ammesso', apparire: 'apparso', appendere: 'appeso', apprendere: 'appreso',
    aprire: 'aperto', assistere: 'assistito', assumere: 'assunto', attrarre: 'attratto',
    avvenire: 'avvenuto', bere: 'bevuto', chiedere: 'chiesto', chiudere: 'chiuso',
    cogliere: 'colto', commettere: 'commesso', comporre: 'composto', comprendere: 'compreso',
    concedere: 'concesso', concludere: 'concluso', condividere: 'condiviso', condurre: 'condotto',
    confondere: 'confuso', conoscere: 'conosciuto', convincere: 'convinto', coprire: 'coperto',
    correggere: 'corretto', correre: 'corso', crescere: 'cresciuto', cuocere: 'cotto',
    decidere: 'deciso', deludere: 'deluso', descrivere: 'descritto', difendere: 'difeso',
    dipingere: 'dipinto', dire: 'detto', discutere: 'discusso', distinguere: 'distinto',
    distrarre: 'distratto', distruggere: 'distrutto', dividere: 'diviso', escludere: 'escluso',
    esistere: 'esistito', esprimere: 'espresso', essere: 'stato', fare: 'fatto',
    fingere: 'finto', giungere: 'giunto', illudere: 'illuso', includere: 'incluso',
    insistere: 'insistito', intendere: 'inteso', interrompere: 'interrotto', introdurre: 'introdotto',
    iscrivere: 'iscritto', leggere: 'letto', mettere: 'messo', mordere: 'morso',
    morire: 'morto', muovere: 'mosso', nascere: 'nato', nascondere: 'nascosto',
    offendere: 'offeso', offrire: 'offerto', omettere: 'omesso', parere: 'parso',
    perdere: 'perso', permettere: 'permesso', piangere: 'pianto', piacere: 'piaciuto',
    porre: 'posto', prendere: 'preso', pretendere: 'preteso', produrre: 'prodotto',
    promettere: 'promesso', proporre: 'proposto', proteggere: 'protetto', raccogliere: 'raccolto',
    raggiungere: 'raggiunto', reggere: 'retto', rendere: 'reso', resistere: 'resistito',
    riassumere: 'riassunto', richiedere: 'richiesto', ridere: 'riso', ridurre: 'ridotto',
    rimanere: 'rimasto', riprendere: 'ripreso', risolvere: 'risolto', rispondere: 'risposto',
    ritrarre: 'ritratto', rivolgere: 'rivolto', rompere: 'rotto', scegliere: 'scelto',
    scendere: 'sceso', scoprire: 'scoperto', scrivere: 'scritto', soffrire: 'sofferto',
    sopravvivere: 'sopravvissuto', sorprendere: 'sorpreso', sorridere: 'sorriso', sospendere: 'sospeso',
    sostenere: 'sostenuto', spegnere: 'spento', spendere: 'speso', spingere: 'spinto',
    stare: 'stato', succedere: 'successo', supporre: 'supposto', togliere: 'tolto',
    tradurre: 'tradotto', trarre: 'tratto', uccidere: 'ucciso', valere: 'valso',
    vedere: 'visto', venire: 'venuto', vincere: 'vinto', vivere: 'vissuto',
  };

  // Tabelas completas / parciais para verbos irregulares
  const IRR_CONJ = {
    essere: {
      pp: 'stato', ger: 'essendo', aux: 'essere',
      presente: ['sono', 'sei', 'è', 'siamo', 'siete', 'sono'],
      imperfetto: ['ero', 'eri', 'era', 'eravamo', 'eravate', 'erano'],
      futuro: ['sarò', 'sarai', 'sarà', 'saremo', 'sarete', 'saranno'],
      condizionale: ['sarei', 'saresti', 'sarebbe', 'saremmo', 'sareste', 'sarebbero'],
      congiuntivoPresente: ['sia', 'sia', 'sia', 'siamo', 'siate', 'siano'],
      imperativo: ['—', 'sii', 'sia', 'siamo', 'siate', 'siano'],
    },
    avere: {
      pp: 'avuto', ger: 'avendo', aux: 'avere',
      presente: ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno'],
      imperfetto: ['avevo', 'avevi', 'aveva', 'avevamo', 'avevate', 'avevano'],
      futuro: ['avrò', 'avrai', 'avrà', 'avremo', 'avrete', 'avranno'],
      condizionale: ['avrei', 'avresti', 'avrebbe', 'avremmo', 'avreste', 'avrebbero'],
      congiuntivoPresente: ['abbia', 'abbia', 'abbia', 'abbiamo', 'abbiate', 'abbiano'],
      imperativo: ['—', 'abbi', 'abbia', 'abbiamo', 'abbiate', 'abbiano'],
    },
    andare: {
      pp: 'andato', ger: 'andando', aux: 'essere',
      presente: ['vado', 'vai', 'va', 'andiamo', 'andate', 'vanno'],
      futuro: ['andrò', 'andrai', 'andrà', 'andremo', 'andrete', 'andranno'],
      condizionale: ['andrei', 'andresti', 'andrebbe', 'andremmo', 'andreste', 'andrebbero'],
      congiuntivoPresente: ['vada', 'vada', 'vada', 'andiamo', 'andiate', 'vadano'],
      imperativo: ['—', "va' / vai", 'vada', 'andiamo', 'andate', 'vadano'],
    },
    fare: {
      pp: 'fatto', ger: 'facendo', aux: 'avere',
      presente: ['faccio', 'fai', 'fa', 'facciamo', 'fate', 'fanno'],
      imperfetto: ['facevo', 'facevi', 'faceva', 'facevamo', 'facevate', 'facevano'],
      futuro: ['farò', 'farai', 'farà', 'faremo', 'farete', 'faranno'],
      condizionale: ['farei', 'faresti', 'farebbe', 'faremmo', 'fareste', 'farebbero'],
      congiuntivoPresente: ['faccia', 'faccia', 'faccia', 'facciamo', 'facciate', 'facciano'],
      imperativo: ['—', "fa' / fai", 'faccia', 'facciamo', 'fate', 'facciano'],
    },
    stare: {
      pp: 'stato', ger: 'stando', aux: 'essere',
      presente: ['sto', 'stai', 'sta', 'stiamo', 'state', 'stanno'],
      futuro: ['starò', 'starai', 'starà', 'staremo', 'starete', 'staranno'],
      condizionale: ['starei', 'staresti', 'starebbe', 'staremmo', 'stareste', 'starebbero'],
      congiuntivoPresente: ['stia', 'stia', 'stia', 'stiamo', 'stiate', 'stiano'],
      imperativo: ['—', "sta' / stai", 'stia', 'stiamo', 'state', 'stiano'],
    },
    dare: {
      pp: 'dato', ger: 'dando', aux: 'avere',
      presente: ['do', 'dai', 'dà', 'diamo', 'date', 'danno'],
      futuro: ['darò', 'darai', 'darà', 'daremo', 'darete', 'daranno'],
      condizionale: ['darei', 'daresti', 'darebbe', 'daremmo', 'dareste', 'darebbero'],
      congiuntivoPresente: ['dia', 'dia', 'dia', 'diamo', 'diate', 'diano'],
      imperativo: ['—', "da' / dai", 'dia', 'diamo', 'date', 'diano'],
    },
    dire: {
      pp: 'detto', ger: 'dicendo', aux: 'avere',
      presente: ['dico', 'dici', 'dice', 'diciamo', 'dite', 'dicono'],
      imperfetto: ['dicevo', 'dicevi', 'diceva', 'dicevamo', 'dicevate', 'dicevano'],
      futuro: ['dirò', 'dirai', 'dirà', 'diremo', 'direte', 'diranno'],
      condizionale: ['direi', 'diresti', 'direbbe', 'diremmo', 'direste', 'direbbero'],
      congiuntivoPresente: ['dica', 'dica', 'dica', 'diciamo', 'diciate', 'dicano'],
      imperativo: ['—', "di'", 'dica', 'diciamo', 'dite', 'dicano'],
    },
    venire: {
      pp: 'venuto', ger: 'venendo', aux: 'essere',
      presente: ['vengo', 'vieni', 'viene', 'veniamo', 'venite', 'vengono'],
      futuro: ['verrò', 'verrai', 'verrà', 'verremo', 'verrete', 'verranno'],
      condizionale: ['verrei', 'verresti', 'verrebbe', 'verremmo', 'verreste', 'verrebbero'],
      congiuntivoPresente: ['venga', 'venga', 'venga', 'veniamo', 'veniate', 'vengano'],
      imperativo: ['—', 'vieni', 'venga', 'veniamo', 'venite', 'vengano'],
    },
    potere: {
      pp: 'potuto', ger: 'potendo', aux: 'avere',
      presente: ['posso', 'puoi', 'può', 'possiamo', 'potete', 'possono'],
      futuro: ['potrò', 'potrai', 'potrà', 'potremo', 'potrete', 'potranno'],
      condizionale: ['potrei', 'potresti', 'potrebbe', 'potremmo', 'potreste', 'potrebbero'],
      congiuntivoPresente: ['possa', 'possa', 'possa', 'possiamo', 'possiate', 'possano'],
      imperativo: ['—', '—', '—', '—', '—', '—'],
    },
    volere: {
      pp: 'voluto', ger: 'volendo', aux: 'avere',
      presente: ['voglio', 'vuoi', 'vuole', 'vogliamo', 'volete', 'vogliono'],
      futuro: ['vorrò', 'vorrai', 'vorrà', 'vorremo', 'vorrete', 'vorranno'],
      condizionale: ['vorrei', 'vorresti', 'vorrebbe', 'vorremmo', 'vorreste', 'vorrebbero'],
      congiuntivoPresente: ['voglia', 'voglia', 'voglia', 'vogliamo', 'vogliate', 'vogliano'],
      imperativo: ['—', '—', '—', '—', '—', '—'],
    },
    dovere: {
      pp: 'dovuto', ger: 'dovendo', aux: 'avere',
      presente: ['devo', 'devi', 'deve', 'dobbiamo', 'dovete', 'devono'],
      futuro: ['dovrò', 'dovrai', 'dovrà', 'dovremo', 'dovrete', 'dovranno'],
      condizionale: ['dovrei', 'dovresti', 'dovrebbe', 'dovremmo', 'dovreste', 'dovrebbero'],
      congiuntivoPresente: ['debba', 'debba', 'debba', 'dobbiamo', 'dobbiate', 'debbano'],
      imperativo: ['—', '—', '—', '—', '—', '—'],
    },
    sapere: {
      pp: 'saputo', ger: 'sapendo', aux: 'avere',
      presente: ['so', 'sai', 'sa', 'sappiamo', 'sapete', 'sanno'],
      futuro: ['saprò', 'saprai', 'saprà', 'sapremo', 'saprete', 'sapranno'],
      condizionale: ['saprei', 'sapresti', 'saprebbe', 'sapremmo', 'sapreste', 'saprebbero'],
      congiuntivoPresente: ['sappia', 'sappia', 'sappia', 'sappiamo', 'sappiate', 'sappiano'],
      imperativo: ['—', 'sappi', 'sappia', 'sappiamo', 'sappiate', 'sappiano'],
    },
    uscire: {
      pp: 'uscito', ger: 'uscendo', aux: 'essere',
      presente: ['esco', 'esci', 'esce', 'usciamo', 'uscite', 'escono'],
      congiuntivoPresente: ['esca', 'esca', 'esca', 'usciamo', 'usciate', 'escano'],
      imperativo: ['—', 'esci', 'esca', 'usciamo', 'uscite', 'escano'],
    },
    riuscire: {
      pp: 'riuscito', ger: 'riuscendo', aux: 'essere',
      presente: ['riesco', 'riesci', 'riesce', 'riusciamo', 'riuscite', 'riescono'],
      congiuntivoPresente: ['riesca', 'riesca', 'riesca', 'riusciamo', 'riusciate', 'riescano'],
      imperativo: ['—', 'riesci', 'riesca', 'riusciamo', 'riuscite', 'riescano'],
    },
    bere: {
      pp: 'bevuto', ger: 'bevendo', aux: 'avere',
      presente: ['bevo', 'bevi', 'beve', 'beviamo', 'bevete', 'bevono'],
      imperfetto: ['bevevo', 'bevevi', 'beveva', 'bevevamo', 'bevevate', 'bevevano'],
      futuro: ['berrò', 'berrai', 'berrà', 'berremo', 'berrete', 'berranno'],
      condizionale: ['berrei', 'berresti', 'berrebbe', 'berremmo', 'berreste', 'berrebbero'],
      congiuntivoPresente: ['beva', 'beva', 'beva', 'beviamo', 'beviate', 'bevano'],
      imperativo: ['—', 'bevi', 'beva', 'beviamo', 'bevete', 'bevano'],
    },
    tenere: {
      pp: 'tenuto', ger: 'tenendo', aux: 'avere',
      presente: ['tengo', 'tieni', 'tiene', 'teniamo', 'tenete', 'tengono'],
      futuro: ['terrò', 'terrai', 'terrà', 'terremo', 'terrete', 'terranno'],
      condizionale: ['terrei', 'terresti', 'terrebbe', 'terremmo', 'terreste', 'terrebbero'],
      congiuntivoPresente: ['tenga', 'tenga', 'tenga', 'teniamo', 'teniate', 'tengano'],
      imperativo: ['—', 'tieni', 'tenga', 'teniamo', 'tenete', 'tengano'],
    },
    rimanere: {
      pp: 'rimasto', ger: 'rimanendo', aux: 'essere',
      presente: ['rimango', 'rimani', 'rimane', 'rimaniamo', 'rimanete', 'rimangono'],
      futuro: ['rimarrò', 'rimarrai', 'rimarrà', 'rimarremo', 'rimarrete', 'rimarranno'],
      condizionale: ['rimarrei', 'rimarresti', 'rimarrebbe', 'rimarremmo', 'rimarreste', 'rimarrebbero'],
      congiuntivoPresente: ['rimanga', 'rimanga', 'rimanga', 'rimaniamo', 'rimaniate', 'rimangano'],
      imperativo: ['—', 'rimani', 'rimanga', 'rimaniamo', 'rimanete', 'rimangano'],
    },
    sedere: {
      pp: 'seduto', ger: 'sedendo', aux: 'avere',
      presente: ['siedo', 'siedi', 'siede', 'sediamo', 'sedete', 'siedono'],
      congiuntivoPresente: ['sieda', 'sieda', 'sieda', 'sediamo', 'sediate', 'siedano'],
      imperativo: ['—', 'siedi', 'sieda', 'sediamo', 'sedete', 'siedano'],
    },
    scegliere: {
      pp: 'scelto', ger: 'scegliendo', aux: 'avere',
      presente: ['scelgo', 'scegli', 'sceglie', 'scegliamo', 'scegliete', 'scelgono'],
      congiuntivoPresente: ['scelga', 'scelga', 'scelga', 'scegliamo', 'scegliate', 'scelgano'],
      imperativo: ['—', 'scegli', 'scelga', 'scegliamo', 'scegliete', 'scelgano'],
    },
    togliere: {
      pp: 'tolto', ger: 'togliendo', aux: 'avere',
      presente: ['tolgo', 'togli', 'toglie', 'togliamo', 'togliete', 'tolgono'],
      congiuntivoPresente: ['tolga', 'tolga', 'tolga', 'togliamo', 'togliate', 'tolgano'],
      imperativo: ['—', 'togli', 'tolga', 'togliamo', 'togliete', 'tolgano'],
    },
    cogliere: {
      pp: 'colto', ger: 'cogliendo', aux: 'avere',
      presente: ['colgo', 'cogli', 'coglie', 'cogliamo', 'cogliete', 'colgono'],
      congiuntivoPresente: ['colga', 'colga', 'colga', 'cogliamo', 'cogliate', 'colgano'],
      imperativo: ['—', 'cogli', 'colga', 'cogliamo', 'cogliete', 'colgano'],
    },
    raccogliere: {
      pp: 'raccolto', ger: 'raccogliendo', aux: 'avere',
      presente: ['raccolgo', 'raccogli', 'raccoglie', 'raccogliamo', 'raccogliete', 'raccolgono'],
      congiuntivoPresente: ['raccolga', 'raccolga', 'raccolga', 'raccogliamo', 'raccogliate', 'raccolgano'],
      imperativo: ['—', 'raccogli', 'raccolga', 'raccogliamo', 'raccogliete', 'raccolgano'],
    },
    morire: {
      pp: 'morto', ger: 'morendo', aux: 'essere',
      presente: ['muoio', 'muori', 'muore', 'moriamo', 'morite', 'muoiono'],
      congiuntivoPresente: ['muoia', 'muoia', 'muoia', 'moriamo', 'moriate', 'muoiano'],
      imperativo: ['—', 'muori', 'muoia', 'moriamo', 'morite', 'muoiano'],
    },
    piacere: {
      pp: 'piaciuto', ger: 'piacendo', aux: 'essere',
      presente: ['piaccio', 'piaci', 'piace', 'piacciamo', 'piacete', 'piacciono'],
      congiuntivoPresente: ['piaccia', 'piaccia', 'piaccia', 'piacciamo', 'piacciate', 'piacciano'],
      imperativo: ['—', 'piaci', 'piaccia', 'piacciamo', 'piacete', 'piacciano'],
    },
    salire: {
      pp: 'salito', ger: 'salendo', aux: 'essere',
      presente: ['salgo', 'sali', 'sale', 'saliamo', 'salite', 'salgono'],
      congiuntivoPresente: ['salga', 'salga', 'salga', 'saliamo', 'saliate', 'salgano'],
      imperativo: ['—', 'sali', 'salga', 'saliamo', 'salite', 'salgano'],
    },
    spegnere: {
      pp: 'spento', ger: 'spegnendo', aux: 'avere',
      presente: ['spengo', 'spegni', 'spegne', 'spegniamo', 'spegnete', 'spengono'],
      congiuntivoPresente: ['spenga', 'spenga', 'spenga', 'spegniamo', 'spegniate', 'spengano'],
      imperativo: ['—', 'spegni', 'spenga', 'spegniamo', 'spegnete', 'spengano'],
    },
    vedere: {
      pp: 'visto', ger: 'vedendo', aux: 'avere',
      futuro: ['vedrò', 'vedrai', 'vedrà', 'vedremo', 'vedrete', 'vedranno'],
      condizionale: ['vedrei', 'vedresti', 'vedrebbe', 'vedremmo', 'vedreste', 'vedrebbero'],
    },
    vivere: {
      pp: 'vissuto', ger: 'vivendo', aux: 'avere',
      futuro: ['vivrò', 'vivrai', 'vivrà', 'vivremo', 'vivrete', 'vivranno'],
      condizionale: ['vivrei', 'vivresti', 'vivrebbe', 'vivremmo', 'vivreste', 'vivrebbero'],
    },
    cadere: {
      pp: 'caduto', ger: 'cadendo', aux: 'essere',
      futuro: ['cadrò', 'cadrai', 'cadrà', 'cadremo', 'cadrete', 'cadranno'],
      condizionale: ['cadrei', 'cadresti', 'cadrebbe', 'cadremmo', 'cadreste', 'cadrebbero'],
    },
    parere: {
      pp: 'parso', ger: 'parendo', aux: 'essere',
      presente: ['paio', 'pari', 'pare', 'paiamo', 'parete', 'paiono'],
      futuro: ['parrò', 'parrai', 'parrà', 'parremo', 'parrete', 'parranno'],
      condizionale: ['parrei', 'parresti', 'parrebbe', 'parremmo', 'parreste', 'parrebbero'],
      congiuntivoPresente: ['paia', 'paia', 'paia', 'paiamo', 'paiate', 'paiano'],
      imperativo: ['—', '—', '—', '—', '—', '—'],
    },
    valere: {
      pp: 'valso', ger: 'valendo', aux: 'avere',
      presente: ['valgo', 'vali', 'vale', 'valiamo', 'valete', 'valgono'],
      futuro: ['varrò', 'varrai', 'varrà', 'varremo', 'varrete', 'varranno'],
      condizionale: ['varrei', 'varresti', 'varrebbe', 'varremmo', 'varreste', 'varrebbero'],
      congiuntivoPresente: ['valga', 'valga', 'valga', 'valiamo', 'valiate', 'valgano'],
      imperativo: ['—', 'vali', 'valga', 'valiamo', 'valete', 'valgano'],
    },
    apparire: {
      pp: 'apparso', ger: 'apparendo', aux: 'essere',
      presente: ['appaio', 'appari', 'appare', 'appariamo', 'apparite', 'appaiono'],
      congiuntivoPresente: ['appaia', 'appaia', 'appaia', 'appariamo', 'appariate', 'appaiano'],
      imperativo: ['—', 'appari', 'appaia', 'appariamo', 'apparite', 'appaiano'],
    },
    cuocere: {
      pp: 'cotto', ger: 'cuocendo', aux: 'avere',
      presente: ['cuocio', 'cuoci', 'cuoce', 'cuociamo', 'cuocete', 'cuociono'],
      imperfetto: ['cuocevo', 'cuocevi', 'cuoceva', 'cuocevamo', 'cuocevate', 'cuocevano'],
      congiuntivoPresente: ['cuocia', 'cuocia', 'cuocia', 'cuociamo', 'cuociate', 'cuociano'],
      imperativo: ['—', 'cuoci', 'cuocia', 'cuociamo', 'cuocete', 'cuociano'],
    },
  };

  // Gera conjugação para compostos em -porre, -durre, -trarre, -tenere, -venire
  function expandirComposto(inf) {
    if (inf.endsWith('porre')) {
      const p = inf.slice(0, -5);
      return {
        pp: p + 'posto', ger: p + 'ponendo', aux: 'avere',
        presente: ['pongo', 'poni', 'pone', 'poniamo', 'ponete', 'pongono'].map(x => p + x),
        imperfetto: ['ponevo', 'ponevi', 'poneva', 'ponevamo', 'ponevate', 'ponevano'].map(x => p + x),
        futuro: ['porrò', 'porrai', 'porrà', 'porremo', 'porrete', 'porranno'].map(x => p + x),
        condizionale: ['porrei', 'porresti', 'porrebbe', 'porremmo', 'porreste', 'porrebbero'].map(x => p + x),
        congiuntivoPresente: ['ponga', 'ponga', 'ponga', 'poniamo', 'poniate', 'pongano'].map(x => p + x),
        imperativo: ['—', p + 'poni', p + 'ponga', p + 'poniamo', p + 'ponete', p + 'pongano'],
      };
    }
    if (inf.endsWith('durre')) {
      const p = inf.slice(0, -5);
      return {
        pp: p + 'dotto', ger: p + 'ducendo', aux: 'avere',
        presente: ['duco', 'duci', 'duce', 'duciamo', 'ducete', 'ducono'].map(x => p + x),
        imperfetto: ['ducevo', 'ducevi', 'duceva', 'ducevamo', 'ducevate', 'ducevano'].map(x => p + x),
        futuro: ['durrò', 'durrai', 'durrà', 'durremo', 'durrete', 'durranno'].map(x => p + x),
        condizionale: ['durrei', 'durresti', 'durrebbe', 'durremmo', 'durreste', 'durrebbero'].map(x => p + x),
        congiuntivoPresente: ['duca', 'duca', 'duca', 'duciamo', 'duciate', 'ducano'].map(x => p + x),
        imperativo: ['—', p + 'duci', p + 'duca', p + 'duciamo', p + 'ducete', p + 'ducano'],
      };
    }
    if (inf.endsWith('trarre')) {
      const p = inf.slice(0, -6);
      return {
        pp: p + 'tratto', ger: p + 'traendo', aux: 'avere',
        presente: ['traggo', 'trai', 'trae', 'traiamo', 'traete', 'traggono'].map(x => p + x),
        imperfetto: ['traevo', 'traevi', 'traeva', 'traevamo', 'traevate', 'traevano'].map(x => p + x),
        futuro: ['trarrò', 'trarrai', 'trarrà', 'trarremo', 'trarrete', 'trarranno'].map(x => p + x),
        condizionale: ['trarrei', 'trarresti', 'trarrebbe', 'trarremmo', 'trarreste', 'trarrebbero'].map(x => p + x),
        congiuntivoPresente: ['tragga', 'tragga', 'tragga', 'traiamo', 'traiate', 'traggano'].map(x => p + x),
        imperativo: ['—', p + 'trai', p + 'tragga', p + 'traiamo', p + 'traete', p + 'traggano'],
      };
    }
    if (inf.endsWith('tenere') && inf !== 'tenere') {
      const p = inf.slice(0, -6), b = IRR_CONJ.tenere;
      return {
        pp: p + b.pp, ger: p + b.ger, aux: AUX_ESSERE.has(inf) ? 'essere' : 'avere',
        presente: b.presente.map(x => p + x),
        futuro: b.futuro.map(x => p + x),
        condizionale: b.condizionale.map(x => p + x),
        congiuntivoPresente: b.congiuntivoPresente.map(x => p + x),
        imperativo: b.imperativo.map(x => (x === '—' ? x : p + x)),
      };
    }
    if (inf.endsWith('venire') && inf !== 'venire') {
      const p = inf.slice(0, -6), b = IRR_CONJ.venire;
      return {
        pp: p + b.pp, ger: p + b.ger, aux: AUX_ESSERE.has(inf) ? 'essere' : 'avere',
        presente: b.presente.map(x => p + x),
        futuro: b.futuro.map(x => p + x),
        condizionale: b.condizionale.map(x => p + x),
        congiuntivoPresente: b.congiuntivoPresente.map(x => p + x),
        imperativo: b.imperativo.map(x => (x === '—' ? x : p + x)),
      };
    }
    if (inf.endsWith('dire') && inf !== 'dire' && /(?:benedire|contraddire|disdire|maledire|predire)$/.test(inf)) {
      const p = inf.slice(0, -4), b = IRR_CONJ.dire;
      return {
        pp: p + b.pp, ger: p + b.ger, aux: 'avere',
        presente: b.presente.map(x => p + x),
        imperfetto: b.imperfetto.map(x => p + x),
        futuro: b.futuro.map(x => p + x),
        condizionale: b.condizionale.map(x => p + x),
        congiuntivoPresente: b.congiuntivoPresente.map(x => p + x),
        imperativo: ['—', p + 'dici', p + 'dica', p + 'diciamo', p + 'dite', p + 'dicano'],
      };
    }
    return null;
  }

  function concordarParticipio(pp, plural) {
    if (!pp || !pp.endsWith('o')) return pp;
    return plural ? pp.slice(0, -1) + 'i/e' : pp + '/a';
  }

  function ehVerboInfinitivo(palavra) {
    const p = limpar(palavra);
    return FREQUENTES_SET.has(p);
  }

  function conjugarBase(inf) {
    const rad = inf.slice(0, -3);
    const term = inf.slice(-3);
    const irr = IRR_CONJ[inf] || expandirComposto(inf);

    // Escolha da terminação regular conforme grupo e regras ortográficas
    let presente, imperfetto, futuro, condizionale, congiuntivoPresente, imperativo, pp, ger, grupo;
    if (term === 'are') {
      grupo = irr ? 'irregular' : '-are';
      const cg = /[cg]$/.test(rad);
      const ciGi = /[cg]i$/.test(rad);
      const semI = ciGi || (rad.endsWith('i') && !VERBOS_I_TONICO.has(inf)) ? rad.slice(0, -1) : rad;
      const radI = cg ? rad + 'h' : semI;
      const radNoi = cg ? rad + 'h' : (rad.endsWith('i') ? rad.slice(0, -1) : rad);
      const radFut = cg ? rad + 'her' : ciGi ? semI + 'er' : rad + 'er';
      presente = [rad + 'o', radI + 'i', rad + 'a', radNoi + 'iamo', rad + 'ate', rad + 'ano'];
      imperfetto = ['avo', 'avi', 'ava', 'avamo', 'avate', 'avano'].map(s => rad + s);
      futuro = ['ò', 'ai', 'à', 'emo', 'ete', 'anno'].map(s => radFut + s);
      condizionale = ['ei', 'esti', 'ebbe', 'emmo', 'este', 'ebbero'].map(s => radFut + s);
      congiuntivoPresente = [radI + 'i', radI + 'i', radI + 'i', radNoi + 'iamo', radNoi + 'iate', radI + 'ino'];
      imperativo = ['—', rad + 'a', radI + 'i', radNoi + 'iamo', rad + 'ate', radI + 'ino'];
      pp = rad + 'ato';
      ger = rad + 'ando';
    } else if (term === 'ere' || /(?:porre|durre|trarre)$/.test(inf)) {
      grupo = irr ? 'irregular' : '-ere';
      const rFut = rad + 'er';
      presente = [rad + 'o', rad + 'i', rad + 'e', rad + 'iamo', rad + 'ete', rad + 'ono'];
      imperfetto = ['evo', 'evi', 'eva', 'evamo', 'evate', 'evano'].map(s => rad + s);
      futuro = ['ò', 'ai', 'à', 'emo', 'ete', 'anno'].map(s => rFut + s);
      condizionale = ['ei', 'esti', 'ebbe', 'emmo', 'este', 'ebbero'].map(s => rFut + s);
      congiuntivoPresente = [rad + 'a', rad + 'a', rad + 'a', rad + 'iamo', rad + 'iate', rad + 'ano'];
      imperativo = ['—', rad + 'i', rad + 'a', rad + 'iamo', rad + 'ete', rad + 'ano'];
      pp = PP_IRREG[inf] || (rad + 'uto');
      ger = rad + 'endo';
    } else if (term === 'ire') {
      const isc = VERBOS_ISC.has(inf);
      grupo = irr ? 'irregular' : (isc ? '-ire (-isc-)' : '-ire');
      const rFut = rad + 'ir';
      const radIamo = rad.endsWith('i') ? rad.slice(0, -1) : rad;
      presente = isc
        ? [rad + 'isco', rad + 'isci', rad + 'isce', radIamo + 'iamo', rad + 'ite', rad + 'iscono']
        : [rad + 'o', rad + 'i', rad + 'e', radIamo + 'iamo', rad + 'ite', rad + 'ono'];
      imperfetto = ['ivo', 'ivi', 'iva', 'ivamo', 'ivate', 'ivano'].map(s => rad + s);
      futuro = ['ò', 'ai', 'à', 'emo', 'ete', 'anno'].map(s => rFut + s);
      condizionale = ['ei', 'esti', 'ebbe', 'emmo', 'este', 'ebbero'].map(s => rFut + s);
      congiuntivoPresente = isc
        ? [rad + 'isca', rad + 'isca', rad + 'isca', radIamo + 'iamo', radIamo + 'iate', rad + 'iscano']
        : [rad + 'a', rad + 'a', rad + 'a', radIamo + 'iamo', radIamo + 'iate', rad + 'ano'];
      imperativo = isc
        ? ['—', rad + 'isci', rad + 'isca', radIamo + 'iamo', rad + 'ite', rad + 'iscano']
        : ['—', rad + 'i', rad + 'a', radIamo + 'iamo', rad + 'ite', rad + 'ano'];
      pp = PP_IRREG[inf] || (rad + 'ito');
      ger = rad + 'endo';
    } else {
      return null;
    }

    if (irr) {
      if (irr.presente) presente = irr.presente.slice();
      if (irr.imperfetto) imperfetto = irr.imperfetto.slice();
      if (irr.futuro) futuro = irr.futuro.slice();
      if (irr.condizionale) condizionale = irr.condizionale.slice();
      if (irr.congiuntivoPresente) congiuntivoPresente = irr.congiuntivoPresente.slice();
      if (irr.imperativo) imperativo = irr.imperativo.slice();
      if (irr.pp) pp = irr.pp;
      if (irr.ger) ger = irr.ger;
    }

    const duplo = AUX_DUPLO[inf];
    const aux = (irr && irr.aux) || (duplo ? duplo[0] : (AUX_ESSERE.has(inf) ? 'essere' : 'avere'));
    const auxAlt = duplo ? duplo[1] : null;
    const auxNota = duplo ? duplo[2] : (aux === 'essere'
      ? 'Usa essere nos tempos compostos; o particípio concorda em gênero e número com o sujeito.'
      : 'Usa avere nos tempos compostos; o particípio permanece em -o.');

    return {
      grupo,
      auxiliar: aux,
      auxiliarAlternativo: auxAlt,
      auxiliarNota: auxNota,
      participio: pp,
      gerundio: ger,
      presente,
      imperfetto,
      futuro,
      condizionale,
      congiuntivoPresente,
      imperativo,
    };
  }

  function montarPassatoProssimo(aux, pp, reflexivo) {
    const baseAux = IRR_CONJ[aux === 'essere' ? 'essere' : 'avere'].presente;
    const prons = reflexivo ? ['mi ', 'ti ', 'si ', 'ci ', 'vi ', 'si '] : ['', '', '', '', '', ''];
    return baseAux.map((formaAux, idx) => {
      const part = aux === 'essere' ? concordarParticipio(pp, idx >= 3) : pp;
      return prons[idx] + formaAux + ' ' + part;
    });
  }

  /** Conjuga um verbo italiano (frequente, reflexivo ou regular). */
  function conjugar(infinitivo, dic) {
    const inf = limpar(infinitivo);
    if (!ehVerboInfinitivo(inf)) return null;
    const reflexivo = inf.endsWith('si');
    const baseInf = reflexivo ? inf.slice(0, -2) + 'e' : inf;
    const base = conjugarBase(baseInf);
    if (!base) return null;

    const prons = ['mi', 'ti', 'si', 'ci', 'vi', 'si'];
    const aplicarReflexivo = arr => arr.map((f, i) => (f === '—' ? '—' : `${prons[i]} ${f}`));
    const impReflexivo = arr => [
      '—',
      arr[1] === '—' ? '—' : arr[1].replace(/^(fa'|da'|sta'|va'|di').*$/, '$1tti') === arr[1] ? arr[1] + 'ti' : arr[1].slice(0, 2) + 'tti',
      arr[2] === '—' ? '—' : `si ${arr[2]}`,
      arr[3] === '—' ? '—' : `${arr[3]}ci`,
      arr[4] === '—' ? '—' : `${arr[4]}vi`,
      arr[5] === '—' ? '—' : `si ${arr[5]}`,
    ];

    const auxiliar = reflexivo ? 'essere' : base.auxiliar;
    const auxiliarAlternativo = reflexivo ? null : base.auxiliarAlternativo;
    const auxiliarNota = reflexivo
      ? 'Verbos reflexivos usam sempre essere nos tempos compostos e concordam o particípio com o sujeito.'
      : base.auxiliarNota;

    const tempos = {
      presente: reflexivo ? aplicarReflexivo(base.presente) : base.presente,
      passatoProssimo: montarPassatoProssimo(auxiliar, base.participio, reflexivo),
      imperfetto: reflexivo ? aplicarReflexivo(base.imperfetto) : base.imperfetto,
      futuro: reflexivo ? aplicarReflexivo(base.futuro) : base.futuro,
      condizionale: reflexivo ? aplicarReflexivo(base.condizionale) : base.condizionale,
      congiuntivoPresente: reflexivo ? aplicarReflexivo(base.congiuntivoPresente) : base.congiuntivoPresente,
      imperativo: reflexivo ? impReflexivo(base.imperativo) : base.imperativo,
    };

    return {
      infinitivo: inf,
      traducao: (dic && tem(dic, inf) ? dic[inf] : '') || (reflexivo && dic && tem(dic, baseInf) ? dic[baseInf] + ' (-se)' : ''),
      grupo: reflexivo ? 'reflexivo' : base.grupo,
      frequente: FREQUENTES_SET.has(inf),
      auxiliar,
      auxiliarAlternativo,
      auxiliarNota,
      participio: base.participio,
      gerundio: reflexivo ? base.gerundio + 'si' : base.gerundio,
      tempos,
    };
  }

  /* ---------- resolução de formas flexionadas para pesquisa ---------- */
  let INDICE_VERBOS = null;
  function indiceVerbos() {
    if (INDICE_VERBOS) return INDICE_VERBOS;
    const m = new Map();
    for (const inf of VERBOS_FREQUENTES) {
      const c = conjugar(inf);
      if (!c) continue;
      for (const lista of Object.values(c.tempos)) {
        for (const forma of lista) {
          if (!forma || forma === '—') continue;
          for (const parte of forma.split('/')) {
            const p = norm(parte);
            for (const tok of p.split(' ')) {
              if (tok.length >= 2 && !['io', 'tu', 'mi', 'ti', 'si', 'ci', 'vi', 'ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno', 'sono', 'sei', 'e', 'siamo', 'siete'].includes(tok)) {
                if (!m.has(tok)) m.set(tok, inf);
              }
            }
            if (!m.has(p)) m.set(p, inf);
          }
        }
      }
      if (!m.has(norm(c.participio))) m.set(norm(c.participio), inf);
      if (!m.has(norm(c.gerundio))) m.set(norm(c.gerundio), inf);
    }
    // Formas muito frequentes de essere/avere que foram filtradas acima como auxiliares
    for (const [f, v] of [['sono', 'essere'], ['sei', 'essere'], ['è', 'essere'], ['e', 'essere'], ['siamo', 'essere'], ['siete', 'essere'], ['ho', 'avere'], ['hai', 'avere'], ['ha', 'avere'], ['abbiamo', 'avere'], ['avete', 'avere'], ['hanno', 'avere']]) {
      m.set(f, v);
    }
    INDICE_VERBOS = m;
    return m;
  }

  function resolverForma(palavra, dic) {
    const p = limpar(palavra);
    if (!p) return null;
    if ((dic && tem(dic, p)) || tem(FICHAS_CURADAS, p) || ehVerboInfinitivo(p)) return p;
    const pn = norm(p);
    for (const k of Object.keys(FICHAS_CURADAS)) {
      const f = FICHAS_CURADAS[k];
      if (norm(k) === pn) return k;
      if (f[2] && norm(f[2]) === pn) return k;
      if (typeof f[3] === 'string' && norm(f[3]) === pn) return k;
      if (f[3] && typeof f[3] === 'object' && Object.values(f[3]).some(x => norm(x) === pn)) return k;
    }
    const idx = indiceVerbos();
    if (idx.has(pn)) return idx.get(pn);
    if (dic) {
      for (const k of Object.keys(dic)) if (norm(k) === pn) return k;
      // Tentativas simples de singular regular (-i/-e -> -o/-a/-e)
      const cand = [];
      if (p.endsWith('chi')) cand.push(p.slice(0, -2) + 'o');
      if (p.endsWith('ghi')) cand.push(p.slice(0, -2) + 'o');
      if (/[cg]he$/.test(p)) cand.push(p.slice(0, -2) + 'a');
      if (p.endsWith('i')) cand.push(p.slice(0, -1) + 'o', p.slice(0, -1) + 'e');
      if (p.endsWith('e')) cand.push(p.slice(0, -1) + 'a');
      for (const c of cand) if (tem(dic, c)) return c;
    }
    return null;
  }

  /* ---------- classificação e ficha ampliada ---------- */
  function classificarPalavra(palavra, traducao) {
    const p = limpar(palavra);
    if (tem(FICHAS_CURADAS, p)) return FICHAS_CURADAS[p][0];
    if (ehVerboInfinitivo(p)) return 'verbo';
    return 'outro';
  }

  function inferirGeneroEPlural(palavra, classe) {
    const p = limpar(palavra);
    if (tem(FICHAS_CURADAS, p)) {
      const [, gen, pl, extra, nota] = FICHAS_CURADAS[p];
      if (classe === 'substantivo') {
        return {
          genero: gen,
          plural: pl || p,
          feminino: typeof extra === 'string' ? extra : null,
          formas: null,
          notaGramatical: nota || null,
        };
      }
      if (classe === 'adjetivo') {
        return {
          genero: null,
          plural: pl || null,
          feminino: extra && typeof extra === 'object' ? extra.fs : null,
          formas: extra && typeof extra === 'object' ? extra : null,
          notaGramatical: nota || null,
        };
      }
      return { genero: null, plural: null, feminino: null, formas: null, notaGramatical: nota || null };
    }
    return { genero: null, plural: null, feminino: null, formas: null, notaGramatical: null };
  }

  /* ---------- exemplos do curso ---------- */
  function formasDeBuscaParaExemplos(palavra, fichaDados) {
    const set = new Set([norm(palavra)]);
    if (!fichaDados) return set;
    if (fichaDados.plural) set.add(norm(fichaDados.plural));
    if (fichaDados.feminino) set.add(norm(fichaDados.feminino));
    if (fichaDados.formas) for (const v of Object.values(fichaDados.formas)) set.add(norm(v));
    if (fichaDados.classe === 'verbo') {
      const c = conjugar(palavra);
      if (c) {
        for (const lista of Object.values(c.tempos)) {
          for (const f of lista) {
            if (!f || f === '—') continue;
            for (const p of f.split('/')) for (const t of norm(p).split(' ')) {
              if (!['mi', 'ti', 'si', 'ci', 'vi'].includes(t)) set.add(t);
            }
          }
        }
        set.add(norm(c.participio));
        set.add(norm(c.gerundio));
      }
    }
    set.delete('');
    return set;
  }

  /** Procura exemplos reais nas aulas do curso (data/curso.json). */
  function exemplosDoCurso(curso, palavra, opcoes = {}) {
    const aulas = (curso && curso.aulas) || (Array.isArray(curso) ? curso : []);
    if (!aulas.length || !palavra) return [];
    const limite = opcoes.limite ?? 6;
    const alvos = opcoes.formas || formasDeBuscaParaExemplos(palavra, opcoes.ficha);
    const out = [];
    for (const a of aulas) {
      const exs = a.exemplos || [], pts = a.exemplos_pt || [];
      for (let i = 0; i < exs.length; i++) {
        const it = exs[i];
        const toks = tokens(it).map(norm);
        if (toks.some(t => alvos.has(t))) {
          out.push({ aula: a.num, id: a.id, titulo: a.titulo, it, pt: pts[i] || '' });
          if (out.length >= limite) return out;
        }
      }
    }
    return out;
  }

  /** Ficha completa de um verbete (artigo, gênero, plural, sinônimos, antônimos, verbo e exemplos). */
  function ficha(dic, curso, palavra) {
    const p = limpar(palavra);
    if (!p) return null;
    const base = (dic && tem(dic, p)) || tem(FICHAS_CURADAS, p) || ehVerboInfinitivo(p) ? p : resolverForma(p, dic);
    if (!base) return null;
    const cur = tem(FICHAS_CURADAS, base) ? FICHAS_CURADAS[base] : null;
    const traducao = (dic && tem(dic, base) ? dic[base] : '') || (cur && cur[5]) || '';
    const classe = classificarPalavra(base, traducao);
    const verbo = classe === 'verbo' ? conjugar(base, dic) : null;
    if (!traducao && (!verbo || !verbo.traducao) && !cur) return null;

    const info = inferirGeneroEPlural(base, classe);
    const art = info.genero && info.genero !== 'masculino / feminino'
      ? artigos(base, info.genero, info.plural)
      : (info.genero === 'masculino / feminino' ? {
        artigo: 'il / la',
        artigoIndef: 'un / una',
        artigoPlural: 'i / le',
        comArtigo: `il / la ${base}`,
        comArtigoIndef: `un / una ${base}`,
        pluralComArtigo: info.plural ? `i / le ${info.plural}` : null,
      } : null);

    const filtrarDisponiveis = lista => (lista || []).filter(w => (dic && tem(dic, w)) || tem(FICHAS_CURADAS, w) || ehVerboInfinitivo(w));
    const baseFicha = {
      palavra: base,
      formaBuscada: base !== p ? p : null,
      traducao: traducao || (verbo ? verbo.traducao : ''),
      classe,
      genero: info.genero,
      artigo: art ? art.artigo : null,
      artigoIndef: art ? art.artigoIndef : null,
      artigoPlural: art ? art.artigoPlural : null,
      plural: info.plural,
      comArtigo: art ? art.comArtigo : null,
      comArtigoIndef: art ? art.comArtigoIndef : null,
      pluralComArtigo: art ? art.pluralComArtigo : null,
      feminino: info.feminino,
      formas: info.formas,
      notaGramatical: info.notaGramatical,
      sinonimos: filtrarDisponiveis(SINONIMOS.get(base)),
      antonimos: filtrarDisponiveis(ANTONIMOS.get(base)),
      verbo,
    };
    baseFicha.exemplos = exemplosDoCurso(curso, base, { ficha: baseFicha, limite: 6 });
    return baseFicha;
  }

  /* ---------- pesquisa no dicionário ampliado ---------- */
  function listarPalavras(dic) {
    const set = new Set(dic ? Object.keys(dic) : []);
    for (const k of Object.keys(FICHAS_CURADAS)) set.add(k);
    for (const v of VERBOS_FREQUENTES) set.add(v);
    return [...set];
  }

  /** Pesquisa em italiano (inclusive flexões) ou português, com filtro opcional de classe. */
  function pesquisar(dic, curso, termo = '', opcoes = {}) {
    const q = norm(termo);
    const classeFiltro = opcoes.classe || 'todos';
    const limite = opcoes.limite ?? 40;
    const universo = listarPalavras(dic);
    const resolvido = q ? resolverForma(q, dic) : null;
    const resultados = [];

    for (const palavra of universo) {
      const cur = tem(FICHAS_CURADAS, palavra) ? FICHAS_CURADAS[palavra] : null;
      const trad = (dic && tem(dic, palavra) ? dic[palavra] : '') || (cur && cur[5]) || '';
      const classe = classificarPalavra(palavra, trad);
      if (classeFiltro !== 'todos') {
        if (classeFiltro === 'outros' && ['substantivo', 'verbo', 'adjetivo'].includes(classe)) continue;
        if (classeFiltro !== 'outros' && classe !== classeFiltro) continue;
      }

      let peso = 0;
      if (!q) {
        // Sem busca: prioriza fichas curadas e verbos frequentes com bom conteúdo
        peso = (cur ? 30 : 0) + (FREQUENTES_SET.has(palavra) ? 25 : 0) + (SINONIMOS.has(palavra) || ANTONIMOS.has(palavra) ? 10 : 0);
      } else {
        const pn = norm(palavra), tn = norm(trad);
        if (pn === q) peso = 100;
        else if (resolvido === palavra) peso = 90;
        else if (pn.startsWith(q)) peso = 75;
        else if (tn.split(/[,;]+/).some(x => x.trim() === q)) peso = 70;
        else if (tn.split(/\s+/).some(x => x.replace(/[^\p{L}]/gu, '') === q)) peso = 60;
        else if (pn.includes(q)) peso = 45;
        else if (tn.includes(q)) peso = 35;
        else continue;
        if (cur || FREQUENTES_SET.has(palavra)) peso += 5;
      }

      const info = inferirGeneroEPlural(palavra, classe);
      const art = info.genero && info.genero !== 'masculino / feminino' ? artigos(palavra, info.genero, info.plural) : null;
      resultados.push({
        palavra,
        traducao: trad,
        classe,
        genero: info.genero,
        artigo: art ? art.artigo : null,
        comArtigo: art ? art.comArtigo : null,
        plural: info.plural,
        pluralComArtigo: art ? art.pluralComArtigo : null,
        sinonimos: SINONIMOS.get(palavra) || [],
        antonimos: ANTONIMOS.get(palavra) || [],
        peso,
      });
    }

    resultados.sort((a, b) => b.peso - a.peso || a.palavra.localeCompare(b.palavra, 'it'));
    const cortados = resultados.slice(0, limite).map(({ peso, ...item }) => item);
    if (opcoes.comExemplos && curso) {
      for (const item of cortados) item.exemplos = exemplosDoCurso(curso, item.palavra, { limite: 2 });
    }
    return cortados;
  }

  /** Lista e filtra verbos frequentes e demais verbos do dicionário local. */
  function buscarVerbos(dic, termo = '', opcoes = {}) {
    const q = norm(termo);
    const auxFiltro = opcoes.auxiliar || 'todos';
    const limite = opcoes.limite ?? 50;
    const candidatos = new Set(VERBOS_FREQUENTES);


    const resolvido = q ? resolverForma(q, dic) : null;
    const lista = [];
    for (const inf of candidatos) {
      const c = conjugar(inf, dic);
      if (!c) continue;
      if (auxFiltro === 'reflexivo' && c.grupo !== 'reflexivo') continue;
      if ((auxFiltro === 'avere' || auxFiltro === 'essere') && c.auxiliar !== auxFiltro && c.auxiliarAlternativo !== auxFiltro) continue;

      let peso = c.frequente ? 20 : 0;
      if (q) {
        const pn = norm(inf), tn = norm(c.traducao);
        if (pn === q) peso = 100;
        else if (resolvido === inf) peso = 90;
        else if (pn.startsWith(q)) peso = 75;
        else if (tn.split(/[,;]+/).some(x => x.trim() === q)) peso = 70;
        else if (pn.includes(q)) peso = 45;
        else if (tn.includes(q)) peso = 35;
        else continue;
        if (c.frequente) peso += 5;
      }

      lista.push({
        infinitivo: c.infinitivo,
        traducao: c.traducao,
        grupo: c.grupo,
        auxiliar: c.auxiliar,
        auxiliarAlternativo: c.auxiliarAlternativo,
        frequente: c.frequente,
        peso,
      });
    }

    lista.sort((a, b) => b.peso - a.peso || (VERBOS_FREQUENTES.indexOf(a.infinitivo) === -1 ? 9999 : VERBOS_FREQUENTES.indexOf(a.infinitivo)) - (VERBOS_FREQUENTES.indexOf(b.infinitivo) === -1 ? 9999 : VERBOS_FREQUENTES.indexOf(b.infinitivo)) || a.infinitivo.localeCompare(b.infinitivo, 'it'));
    return lista.slice(0, limite).map(({ peso, ...item }) => item);
  }

  return {
    PESSOAS,
    TEMPOS,
    VERBOS_FREQUENTES,
    norm,
    artigos,
    ehVerboInfinitivo,
    resolverForma,
    exemplosDoCurso,
    ficha,
    pesquisar,
    conjugar,
    buscarVerbos,
  };
});
