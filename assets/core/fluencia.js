(function(root, criar) {
  const node = typeof module === 'object' && module.exports;
  const api = criar(node ? require('./tempo.js') : root.Palacio.tempo);
  if (node) module.exports = api;
  else root.Palacio.fluencia = api;
})(globalThis, function(tempo) {
  const pessoas = [
    ['lucia','Lucia','A1','Colega de curso em Roma','Combine um passeio',['Come ti chiami e di dove sei?','Che cosa ti piace fare il sabato?','Dove ci vediamo e a che ora?']],
    ['paolo','Paolo','A1','Barista em Bologna','Peça o café da manhã',['Buongiorno, che cosa prende?','Vuole anche un cornetto?','Paga in contanti o con la carta?']],
    ['giulia','Giulia','A2','Guia em Firenze','Escolha um museu',['Che cosa vorrebbe visitare?','Ha già prenotato i biglietti?','Preferisce la mattina o il pomeriggio?']],
    ['marco','Marco','A2','Recepcionista em Napoli','Troque de quarto',['Qual è il numero della sua camera?','Che problema ha riscontrato?','Le va bene una camera al secondo piano?']],
    ['sara','Sara','B1','Vizinha em Torino','Organize uma festa',['Chi vorresti invitare?','Quanto possiamo spendere?','E se dovesse piovere?']],
    ['luca','Luca','B1','Colega de trabalho em Milano','Renegocie o prazo',['A che punto siamo con il progetto?','Da cosa dipende il ritardo?','Che cosa proponiamo al cliente?']],
    ['anna','Anna','B2','Recrutadora em Genova','Defenda sua candidatura',['Di quale risultato va più fiero o fiera?','Come ha affrontato un conflitto nel gruppo?','Che cosa farebbe diversamente oggi?']],
    ['enzo','Enzo','C1','Jornalista em Palermo','Discuta o turismo sustentável',['Quali effetti ha il turismo sugli affitti?','Come risponderebbe a chi teme di perdere il lavoro?','Quali dati potrebbero farle cambiare opinione?']]
  ].map(([id,nome,nivel,papel,meta,perguntas])=>({id,nome,nivel,papel,meta,perguntas}));
  const temas = [
    'Descrivi la tua giornata con tre verbi riflessivi.', 'Che cosa hai fatto ieri?', 'Confronta due città che conosci.',
    'Come passeresti un mese libero?', 'Invita un amico a cena.', 'Perché hai deciso di studiare italiano?',
    'Dai tre consigli a un nuovo vicino.', 'Com’era il tuo quartiere dieci anni fa?', 'Scrivi un dialogo al mercato.',
    'Che cosa speri che cambi quest’anno?', 'Riassumi una notizia con parole tue.', 'Racconta un errore utile.',
    'Inventa una storia usando mentre e quando.', 'Chiedi di spostare un appuntamento.', 'Esprimi un’opinione e anticipa un’obiezione.'
  ];
  const assuntos = 'un trasloco|un mercato|una gita|una giornata senza internet|un incontro inatteso|una ricetta di famiglia|il primo lavoro|un temporale|un viaggio in treno|un concerto|una gara|una festa|una visita al museo|un ritardo|una sorpresa|un regalo|una lezione|un colloquio|una passeggiata|un compleanno|una prenotazione|un equivoco|un nuovo vicino|una scoperta|un sogno|un ricordo|un cambio di programma|una valigia smarrita|una telefonata|un picnic|un libro|un desiderio|un imprevisto|una cena|un progetto'.split('|');
  for (const tarefa of ['Scrivi tre domande','Racconta un aneddoto al passato','Fai due paragoni','Immagina un dialogo','Inventa un titolo e un breve articolo','Usa tre aggettivi','Scrivi un messaggio a un amico','Descrivi due emozioni','Usa il futuro','Esprimi un dubbio']) {
    for (const assunto of assuntos) temas.push(tarefa + '. Tema: ' + assunto + '.');
  }
  const tema = dia => {
    const n = Math.floor(Date.parse(dia+'T12:00Z')/86400000);
    return temas[((n*37)%temas.length+temas.length)%temas.length];
  };
  const biblioteca = [
    { id:'binario', titulo:'Il treno di Nina', nivel:'A1',
      texto:'Nina abita a Parma. Il lunedì va a Bologna in treno. Oggi è domenica e Nina resta a casa con il suo gatto.',
      leitura:['Dove si trova Nina oggi?', 'A casa.', 'A Bologna.', 'Sul treno.'],
      audio:'Buongiorno Nina, sono Carlo. Domani ti aspetto davanti alla stazione alle otto, non alle nove. A presto!',
      escuta:['A che ora si incontrano?', 'Alle otto.', 'Alle nove.', 'Alle dieci.'],
      escrita:'Scrivi un messaggio per confermare l’orario.', fala:'Saluta Carlo e chiedi dove si trova la biglietteria.' },
    { id:'borsa', titulo:'Una borsa al mercato', nivel:'A2',
      texto:'Al mercato Teresa ha comprato mele e pane. Solo alla fermata si è accorta di avere una borsa piena di pomodori. È tornata di corsa dal fruttivendolo.',
      leitura:['Quando ha notato lo scambio?', 'Mentre aspettava il mezzo.', 'Prima di pagare.', 'Appena arrivata a casa.'],
      audio:'Teresa, ho io le tue mele! Sono Laura. Il mercato è già chiuso. Ci vediamo davanti alla farmacia fra dieci minuti?',
      escuta:['Dove propone di incontrarsi Laura?', 'Davanti alla farmacia.', 'Dentro il mercato.', 'Alla fermata.'],
      escrita:'Racconta in tre frasi come è finita la storia.', fala:'Spiega a Laura che cosa hai trovato nella borsa.' },
    { id:'sala', titulo:'La sala del quartiere', nivel:'B1',
      texto:'Quando la biblioteca ha ridotto gli orari, gli studenti hanno chiesto al comune uno spazio per studiare la sera. Un cinema ha offerto il suo ingresso nei giorni senza spettacoli.',
      leitura:['Quale esigenza ha motivato la richiesta?', 'Studiare dopo la chiusura della biblioteca.', 'Guardare film gratis.', 'Aprire una nuova scuola.'],
      audio:'Da martedì avremo venti posti. La prenotazione è gratuita ma obbligatoria. Chi rinuncia è pregato di avvisare, così possiamo chiamare la prossima persona in lista.',
      escuta:['Perché bisogna avvisare in caso di rinuncia?', 'Per liberare il posto per altri.', 'Per ottenere un rimborso.', 'Per spostare lo spettacolo.'],
      escrita:'Scrivi al comune e proponi una seconda soluzione.', fala:'Convincimi a usare questo spazio per studiare.' },
    { id:'isola', titulo:'Un’isola senza auto', nivel:'B2',
      texto:'Il sindaco propone di limitare le auto in estate. I residenti approvano a patto che le corse serali dei traghetti aumentino. Gli albergatori chiedono una deroga per il trasporto dei bagagli.',
      leitura:['Che cosa condiziona il sostegno dei residenti?', 'Più collegamenti serali.', 'Una deroga per gli alberghi.', 'Un parcheggio gratuito.'],
      audio:'Il consiglio ha rinviato il voto. Non manca il sostegno politico, ma nessuno ha ancora calcolato il costo delle corse aggiuntive.',
      escuta:['Perché il voto è stato rimandato?', 'Manca una stima delle spese.', 'La maggioranza si oppone.', 'Gli alberghi sono chiusi.'],
      escrita:'Proponi un compromesso tenendo conto delle due richieste.', fala:'Difendi il punto di vista di un residente.' },
    { id:'archivio', titulo:'Voci d’archivio', nivel:'C1',
      texto:'Le testimonianze raccolte sembrano concordi. Sarebbe tuttavia azzardato attribuire tale unanimità all’intera comunità, dal momento che a rispondere sono stati quasi soltanto i promotori del progetto.',
      leitura:['Quale limite evidenzia il testo?', 'La scarsa rappresentatività delle fonti.', 'La brevità delle interviste.', 'La mancanza di consenso tra i promotori.'],
      audio:'Non butterei via il lavoro fatto. Piuttosto, prima di trarre conclusioni, cercherei chi aveva declinato il primo invito, offrendo anche la possibilità di intervenire in forma anonima.',
      escuta:['Qual è la strategia proposta?', 'Ampliare il campione tutelando la riservatezza.', 'Ricominciare da zero.', 'Pubblicare i nomi di chi ha rifiutato.'],
      escrita:'Riscrivi la conclusione del rapporto esplicitando i limiti.', fala:'Formula un’obiezione alla proposta e suggerisci una soluzione.' }
  ];
  const historias = [
    {id:'chiave', titulo:'La chiave di casa', nivel:'A1',
      inicio:'Sei davanti a casa. La porta è chiusa e non hai la chiave. Sul telefono trovi un messaggio di Marta: «Sono al bar con tuo fratello».',
      caminhos:[
        ['Vai al bar','Marta ha due chiavi. Quella rossa è per la bici, quella blu è per casa.','Quale chiave prendi?','Quella blu.','Quella rossa.','Torni a casa e apri la porta. Sul tavolo trovi una torta per te!'],
        ['Chiami tuo fratello','«Arrivo subito», dice lui. «Aspettami davanti al portone, non andare via!»','Dove aspetti?','Davanti a casa.','Al bar.','Tuo fratello apre la porta e ti regala una copia della chiave.']
      ]},
    {id:'pioggia', titulo:'Il temporale', nivel:'A2',
      inicio:'Hai promesso a Lea di portarle un libro prima delle sei. Inizia a piovere e la bici ha una gomma a terra.',
      caminhos:[
        ['Prendi l’autobus','Il conducente ti avvisa che il ponte è chiuso. Devi scendere una fermata prima del solito.','Dove scendi?','Prima del ponte.','Dopo il ponte.','Attraversi il ponte a piedi. Lea ti aspetta con un ombrello.'],
        ['Entri in libreria','La libraia conosce Lea. Ti mostra un passaggio coperto attraverso il cortile.','Come eviti la pioggia?','Attraverso il cortile.','Riparo la bici.','Arrivi con il libro asciutto e due minuti di anticipo.']
      ]},
    {id:'foto', titulo:'La fotografia', nivel:'B1',
      inicio:'In una soffitta trovi una fotografia del porto di Genova. Sul retro qualcuno ha scritto «La nostra ultima estate». Vuoi scoprire chi l’ha scattata.',
      caminhos:[
        ['Intervisti tua zia','Tua zia riconosce la grafia del nonno, ma ricorda che la macchina fotografica era nelle mani della sua vicina.','Chi ha probabilmente scattato la foto?','La vicina.','Il nonno.','La vicina ti mostra il resto del rullino. Nella foto successiva compare anche il nonno.'],
        ['Visiti l’archivio','Un giornale pubblicò la foto nel 1962 senza indicare l’autore. Il bibliotecario ti suggerisce di cercare la lettera inviata alla redazione insieme alla foto.','Quale documento potrebbe rivelare il nome?','La lettera.','La pagina del giornale.','In fondo alla lettera trovi una firma e un indirizzo a due passi dal porto.']
      ]}
  ];
  const doMes = dia => biblioteca[(Number(dia.slice(0,4))*12 + Number(dia.slice(5,7))-1) % biblioteca.length];
  const vazio = () => ({v:1, diario:{}, notas:'', meta:5, dias:[], cenas:{}, sons:{}, desafios:{}});
  const obj = x=>!!x && typeof x==='object' && !Array.isArray(x);
  const texto = (s,n)=>typeof s==='string' && s.length<=n;
  const diaValido = d=>typeof d==="string" && /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d;
  function valido(f) {
    return !!(obj(f) && f.v===1 && texto(f.notas,1500) && Number.isInteger(f.meta) && f.meta>=1 && f.meta<=7 &&
      obj(f.desafios) && Object.entries(f.desafios).every(([mes,r])=>obj(r) && diaValido(r.dia) && mes===r.dia.slice(0,7) &&
        typeof r.leitura==='boolean' && typeof r.escuta==='boolean' && typeof r.apoio==='boolean') &&
      Array.isArray(f.dias) && f.dias.every(diaValido) && obj(f.diario) && Object.entries(f.diario).every(([d,t])=>diaValido(d) && texto(t,4000)) &&
      obj(f.cenas) && Object.entries(f.cenas).every(([id,d])=>pessoas.some(p=>p.id===id) && diaValido(d)) &&
      obj(f.sons) && Object.entries(f.sons).every(([id,x])=>/^[a-z]{1,16}(-[a-z]{1,16})?$/.test(id) && obj(x) && diaValido(x.dia) && ['repetir','bem'].includes(x.nota)));
  }
  function periodo(e, fim, n) {
    const f = e.fluencia || vazio();
    const dias = Array.from({length:n},(_,i)=>new Date(Date.parse(fim+'T12:00Z')-(n-i-1)*86400000).toISOString().slice(0,10));
    const ativos = new Set(), dentro = d=>dias.includes(d);
    let aulas=0, escuta=0, falas=0, textos=0, certas=0, total=0;
    for (const a of Object.values(e.aulas)) if (a.status==='concluido' && dentro(a.data)) { aulas++; ativos.add(a.data); }
    for (const d of dias) {
      const [site,fora] = e.escuta?.dias[d] || [0,0];
      const feitas = (e.fala?.dias[d]?.n||0)+(e.sombra?.dias[d]||0);
      escuta+=site+fora; falas+=feitas;
      if (f.diario[d]) textos++;
      if (site+fora || feitas || f.diario[d]) ativos.add(d);
    }
    for (const d of f.dias) if (dentro(d)) ativos.add(d);
    for (const x of e.eventos) {
      if (x.contestada) continue;
      const d = tempo.diaLocal(x.t);
      if (!dentro(d)) continue;
      if (x.k==='tentativa' || x.k==='passeio') ativos.add(d);
      if (x.k==='tentativa' && x.n===1 && !x.assist && typeof x.ok==='boolean') { total++; if(x.ok) certas++; }
    }
    for (const i of Object.values(e.vocab?.itens||{})) if (i.ultima) {
      const d = tempo.diaLocal(i.ultima);
      if (dentro(d)) ativos.add(d);
    }
    for (const x of e.fsrs?.revlog||[]) {
      const d = tempo.diaLocal(x.t);
      if (dentro(d)) ativos.add(d);
    }
    return {dias, ativos, aulas, escuta, falas, textos, certas, total};
  }
  return {pessoas, temas, tema, biblioteca, historias, doMes, vazio, valido, periodo};
});
