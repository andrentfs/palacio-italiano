(function(root, criar) {
  const node = typeof module === 'object' && module.exports;
  const dep = nome => node ? require('./'+nome+'.js') : root.Palacio[nome];
  const api = criar(dep('tempo'),dep('narrativas'),dep('leituras'),dep('provas'));
  if (node) module.exports = api;
  else root.Palacio.fluencia = api;
})(globalThis, function(tempo,narrativas,leituras,provas) {
  const pessoas = [
    ['lucia','Lucia','A1','Colega de curso em Roma','Combine um passeio',['Come ti chiami e di dove sei?','Che cosa ti piace fare il sabato?','Dove ci vediamo e a che ora?']],
    ['paolo','Paolo','A1','Barista em Bologna','Peça o café da manhã',['Buongiorno, che cosa prende?','Vuole anche un cornetto?','Paga in contanti o con la carta?']],
    ['giulia','Giulia','A2','Guia em Firenze','Escolha um museu',['Che cosa vorrebbe visitare?','Ha già prenotato i biglietti?','Preferisce la mattina o il pomeriggio?']],
    ['marco','Marco','A2','Recepcionista em Napoli','Troque de quarto',['Qual è il numero della sua camera?','Che problema ha riscontrato?','Le va bene una camera al secondo piano?']],
    ['sara','Sara','B1','Vizinha em Torino','Organize uma festa',['Chi vorresti invitare?','Quanto possiamo spendere?','E se dovesse piovere?']],
    ['luca','Luca','B1','Colega de trabalho em Milano','Renegocie o prazo',['A che punto siamo con il progetto?','Da cosa dipende il ritardo?','Che cosa proponiamo al cliente?']],
    ['anna','Anna','B2','Recrutadora em Genova','Defenda sua candidatura',['Di quale risultato va più fiero o fiera?','Come ha affrontato un conflitto nel gruppo?','Che cosa farebbe diversamente oggi?']],
    ['rosa','Rosa','A1','Florista em Siena','Escolha um presente',['Per chi sono i fiori?','Quale colore preferisci?','Vuoi anche un biglietto?']],
    ['dino','Dino','A2','Mecânico em Ferrara','Marque o conserto da bicicleta',['Che problema ha la bici?','Quando è successo?','Puoi passare domani a ritirarla?']],
    ['irene','Irene','B1','Bibliotecária em Bari','Organize uma roda de leitura',['Che libro proponi al gruppo?','Perché lo hai scelto?','Come coinvolgeresti i nuovi lettori?']],
    ['aldo','Aldo','B2','Síndico em Trieste','Negocie o uso do pátio',['Quale modifica propone per il cortile?','Come risponderebbe a chi teme il rumore?','Su quali orari sarebbe disposto a trattare?']],
    ['eva','Eva','C1','Editora em Padova','Defenda uma decisão de tradução',['Quale sfumatura rischia di perdersi?','Che effetto avrebbe una resa letterale?','Come giustificherebbe la sua scelta al pubblico?']],
    ['enzo','Enzo','C1','Jornalista em Palermo','Discuta o turismo sustentável',['Quali effetti ha il turismo sugli affitti?','Come risponderebbe a chi teme di perdere il lavoro?','Quali dati potrebbero farle cambiare opinione?']]
  ].concat(narrativas.pessoas).map(([id,nome,nivel,papel,meta,perguntas])=>({id,nome,nivel,papel,meta,perguntas}));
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
      escrita:'Riscrivi la conclusione del rapporto esplicitando i limiti.', fala:'Formula un’obiezione alla proposta e suggerisci una soluzione.' },
    {id:'pranzo', nivel:'A1', titulo:'A tavola',
      texto:'Dario prepara la pasta. Sua sorella lava i pomodori per l’insalata e il papà compra il pane.',
      leitura:['Chi va a comprare il pane?','Il papà.','Dario.','La sorella.'],
      audio:'Dario, sono papà. Il negozio è chiuso. A casa ci sono dei grissini? Mandami un messaggio.',
      escuta:['Perché il papà telefona?','Per sapere se ci sono grissini.','Per ordinare la pasta.','Per chiedere il prezzo del pane.'],
      escrita:'Rispondi a papà e indica dove sono i grissini.', fala:'Descrivi il tuo pranzo di oggi.'},
    {id:'piscina', nivel:'A2', titulo:'Un cambio di orario',
      texto:'Da lunedì la piscina aprirà alle sette anziché alle otto. Il sabato resterà aperta solo la mattina. La domenica sarà chiusa.',
      leitura:['Quando si può nuotare nel fine settimana?','Il sabato mattina.','Il sabato sera.','La domenica mattina.'],
      audio:'Ho già comprato due biglietti per sabato. Ti presto volentieri una cuffia, però ricordati di portare le ciabatte perché ne ho solo un paio.',
      escuta:['Che cosa deve portare chi riceve il messaggio?','Le ciabatte.','I biglietti.','Una cuffia di ricambio.'],
      escrita:'Proponi un orario per incontrarvi.', fala:'Spiega come arrivare in piscina da casa tua.'},
    {id:'pacco', nivel:'B1', titulo:'Un pacco per due',
      texto:'La portinaia ha ritirato due pacchi identici per due inquilini con lo stesso cognome. Per evitare scambi ha lasciato su ciascun pacco un biglietto con il numero dell’appartamento.',
      leitura:['A cosa servono i biglietti?','A distinguere i destinatari.','A calcolare le spese.','A indicare il peso.'],
      audio:'Purtroppo un foglietto si è staccato e sull’altro l’inchiostro è sbavato. Prima di scendere, controllate il codice di spedizione nella mail e mostratemelo sul telefono.',
      escuta:['Quale soluzione propone la portinaia?','Confrontare i codici.','Aprire entrambi i pacchi.','Telefonare al corriere.'],
      escrita:'Chiedi se puoi ritirare il pacco domani.', fala:'Racconta un equivoco e come lo hai risolto.'},
    {id:'silenzio', nivel:'B2', titulo:'Un vagone tranquillo',
      texto:'Nel vagone silenzioso è vietato telefonare. Nulla si dice, invece, delle notifiche sonore. Se lo scopo è consentire a tutti di riposare, forse sarebbe più utile descrivere il comportamento atteso che elencare i dispositivi vietati.',
      leitura:['Cosa suggerisce il testo?','Esplicitare una regola generale.','Proibire qualsiasi dispositivo.','Eliminare il vagone.'],
      audio:'La proposta mi convince, purché il personale possa intervenire senza dover ogni volta discutere su cosa sia o non sia fastidioso. Aggiungerei un paio di esempi concreti.',
      escuta:['Perché aggiungere esempi?','Per rendere più semplice applicare la regola.','Per sostituire il personale.','Per autorizzare le telefonate.'],
      escrita:'Formula un breve avviso per i viaggiatori.', fala:'Difendi una regola lasciando spazio alle eccezioni.'},
    {id:'margine', nivel:'C1', titulo:'Il margine della pagina',
      texto:'Che il traduttore sia invisibile è un complimento curioso. Loda la naturalezza della prosa proprio mentre occulta il lavoro che l’ha resa possibile. Una nota a margine, talvolta, rende al lettore la libertà di immaginare un’altra soluzione.',
      leitura:['Quale funzione viene attribuita alla nota?','Rendere percepibili alternative interpretative.','Rimediare a errori di stampa.','Scoraggiare la lettura del testo originale.'],
      audio:'Se dovessi giustificare ogni scelta, il commento finirebbe per soffocare il romanzo. Faccio un’eccezione quando un gioco di parole, irriproducibile nella nostra lingua, torna a distanza di capitoli e tiene insieme la trama.',
      escuta:['Quando si giustifica un intervento esplicativo?','Quando si perderebbe un nesso narrativo essenziale.','Ogni volta che cambia il registro.','Solo nella prefazione.'],
      escrita:'Confronta le due posizioni in una recensione.', fala:'Illustra un gioco di parole difficile da tradurre.'},
    {id:'festa', nivel:'A2', titulo:'La festa in cortile',
      texto:'Per la festa di venerdì ogni famiglia porta qualcosa da mangiare. Il condominio offre le bevande. Se piove, ci troviamo in garage.',
      leitura:['Chi pensa alle bevande?','Il condominio.','Il bar vicino.','Una sola famiglia.'],
      audio:'Ho preparato una torta per stasera. La porto prima delle sette, ma non posso fermarmi perché lavoro di notte.',
      escuta:['Perché la persona non resta alla festa?','Ha il turno di notte.','Deve fare la torta.','Ha perso le chiavi.'],
      escrita:'Ringrazia per il dolce e proponi un altro incontro.', fala:'Descrivi una festa tipica della tua città.'},
    {id:'scambio', nivel:'B1', titulo:'Libri in viaggio',
      texto:'Alla stazione è comparso uno scaffale di libri usati. Non è necessario lasciare un volume per prenderne uno. È gradito, invece, un messaggio sulla prima pagina per chi lo leggerà dopo.',
      leitura:['Che cosa è facoltativo ma incoraggiato?','Scrivere una dedica.','Pagare una quota.','Lasciare un documento.'],
      audio:'Ho trovato un romanzo con tre messaggi di lettori diversi. Vorrei aggiungere il mio, ma la prima pagina è piena. Metterò un segnalibro con qualche riga, così nessuno dovrà cancellare le altre.',
      escuta:['Perché usare un segnalibro?','Per conservare i messaggi precedenti.','Per nascondere il titolo.','Per annotare il numero del treno.'],
      escrita:'Lascia un messaggio al prossimo lettore.', fala:'Consiglia un libro senza rivelare il finale.'}
  ];
  // Em cada questão a primeira alternativa é a correta. A tela ordena as opções.
  const simulados = [
    {id:'corso', nivel:'A1', titulo:'La prima lezione',
      texto:'Il corso di disegno inizia martedì alle cinque del pomeriggio, nella sala verde. Porta una matita. I fogli sono già sui tavoli.',
      leitura:[['Quando inizia il corso?','Martedì alle 17.','Martedì alle 15.','Giovedì alle 17.'],
        ['Che cosa devi portare?','Una matita.','Un tavolo.','I fogli.']],
      audio:'Ciao, sono Elisa. Oggi la sala verde è chiusa. Ci vediamo nella sala blu, vicino alle scale. Dopo la lezione prendiamo un gelato insieme?',
      escuta:[['Dove si fa lezione oggi?','Nella sala blu.','Nella sala verde.','Sulle scale.'],
        ['Che cosa propone Elisa dopo il corso?','Un gelato.','Un caffè.','Un film.']],
      escrita:'Rispondi a Elisa. Conferma il luogo e accetta o rifiuta l’invito.',
      fala:'Presentati al gruppo. Di’ come ti chiami, dove abiti e che cosa ti piace disegnare.',
      criterios:['Confirmei a sala certa e respondi ao convite.','Usei frases simples para me apresentar e dizer do que gosto.']},
    {id:'bici', nivel:'A2', titulo:'Due ruote sul lago',
      texto:'Sabato noleggiamo le biciclette al porto. Il prezzo di dodici euro comprende il casco. Per avere anche un cestino si pagano altri tre euro. Restituzione entro le diciotto, anche per chi parte dopo pranzo.',
      leitura:[['Quanto costa la bici con casco e cestino?','Quindici euro.','Dodici euro.','Diciotto euro.'],
        ['Chi parte alle due del pomeriggio quando deve tornare?','Entro le sei di sera.','Dopo sei ore.','Prima di pranzo.']],
      audio:'Ciao Ada, ho controllato le previsioni. Sabato mattina piove, ma nel pomeriggio torna il sole. Mangiamo a casa mia e poi andiamo al porto a piedi. Ci vogliono solo dieci minuti.',
      escuta:[['Perché cambiano programma?','Per la pioggia.','Per il prezzo.','Per il traffico.'],
        ['Come raggiungono il porto?','A piedi.','In macchina.','In autobus.']],
      escrita:'Scrivi al noleggio. Chiedi due biciclette per sabato pomeriggio e specifica gli accessori.',
      fala:'Racconta una gita che hai fatto. Dove sei andato e che tempo faceva?',
      criterios:['Indiquei quantidade, horário e acessórios em um pedido educado.','Contei o passeio no passado e descrevi o tempo.']},
    {id:'orto', nivel:'B1', titulo:'Un orto in comune',
      texto:'Per due estati l’orto della scuola è rimasto senza cure durante le vacanze. Quest’anno le famiglie si divideranno i turni. Chi non potrà annaffiare le piante potrà invece riparare gli attrezzi a giugno. Il raccolto andrà alla mensa del quartiere.',
      leitura:[['Quale problema si vuole risolvere?','La mancanza di cure in estate.','Il costo della mensa.','La scarsità di spazio.'],
        ['Come può contribuire chi parte per tutta l’estate?','Sistemando gli attrezzi prima di partire.','Comprando ortaggi per la mensa.','Saltando il turno senza avvisare.']],
      audio:'Ho visto il calendario e mi sono accorta che il mio turno coincide con un viaggio di lavoro. Se qualcuno potesse sostituirmi la prima settimana di luglio, in cambio coprirei volentieri due fine settimana ad agosto. Scrivetemi entro venerdì, così avviso la scuola.',
      escuta:[['Di che cosa ha bisogno la volontaria?','Di un cambio di turno.','Di un passaggio per la scuola.','Di un nuovo calendario scolastico.'],
        ['Che cosa offre in cambio?','Due fine settimana in agosto.','Tutto il mese di luglio.','Un viaggio di lavoro.']],
      escrita:'Proponi uno scambio. Indica i giorni disponibili e spiega un tuo limite.',
      fala:'Spiega a un vicino perché partecipare all’orto. Fai un esempio e rispondi a una possibile obiezione.',
      criterios:['Propus datas viáveis e justifiquei uma restrição.','Defendi uma ideia com exemplo e respondi a uma objeção.']},
    {id:'turni', nivel:'B2', titulo:'Una settimana diversa',
      texto:'L’azienda presenta la settimana corta come un successo. A parità di stipendio, però, i dipendenti hanno concentrato le stesse ore in quattro giorni. Il sondaggio sulla soddisfazione ha coinvolto soltanto chi ha aderito alla sperimentazione. Chi ha rinunciato, spesso per impegni familiari serali, non ha avuto voce.',
      leitura:[['Che cosa è cambiato per chi ha aderito?','La distribuzione delle ore.','La paga mensile.','Il totale delle ore settimanali.'],
        ['Quale limite evidenzia il testo?','Il campione esclude chi non ha aderito.','Nessuno ha risposto al sondaggio.','Le famiglie hanno deciso per tutti.']],
      audio:'Non tornerei al vecchio orario, eppure il venerdì libero mi costa caro. Esco troppo tardi per l’ultimo autobus e devo usare l’auto. Prima di estendere il progetto, proverei a scaglionare gli ingressi. A me basterebbe cominciare mezz’ora prima.',
      escuta:[['Qual è la posizione di chi parla?','Favorevole con riserve.','Decisamente contraria.','Indifferente al cambiamento.'],
        ['A cosa servirebbe anticipare l’ingresso?','A poter prendere l’autobus al ritorno.','A lavorare anche il venerdì.','A ottenere un aumento.']],
      escrita:'Scrivi una nota alla direzione. Distingui i dati dalle conclusioni e proponi una verifica.',
      fala:'Confronta due soluzioni per conciliare lavoro e famiglia. Difendi la tua scelta riconoscendone un limite.',
      criterios:['Separei evidências de opiniões e propus como verificar a hipótese.','Comparei alternativas e usei uma concessão para qualificar minha posição.']},
    {id:'restauro', nivel:'C1', titulo:'Le tracce del tempo',
      texto:'Restituire alla piazza il suo «volto autentico» è una promessa seducente. Resta da capire a quale secolo si intenda concedere il privilegio dell’autenticità. Nel disegno premiato, il mercato ottocentesco scompare per lasciare in vista il selciato medievale. A ben vedere, ciò che viene presentato come una restituzione è già un’interpretazione.',
      leitura:[['Che funzione ha la domanda implicita sul secolo?','Mettere in dubbio la neutralità della scelta.','Chiedere una datazione del mercato.','Sostenere la priorità del Medioevo.'],
        ['Quale paradosso emerge dal progetto?','Per valorizzare una traccia se ne cancella un’altra.','Il mercato sarà ricostruito due volte.','Il selciato rimarrà nascosto.']],
      audio:'Sarebbe comodo liquidare le proteste dei commercianti come una difesa del fatturato. E certo, il fatturato conta. Ma a chi sostiene che il mercato si possa spostare senza perdere nulla chiederei se, trasferendo i banchi, si trasferiscano anche le consuetudini che in due secoli si sono sedimentate intorno a essi.',
      escuta:[['Quale idea contesta la voce?','Che lo spostamento sia privo di costi sociali.','Che i ricavi abbiano un peso.','Che il mercato abbia origini antiche.'],
        ['A cosa serve il riferimento al fatturato?','A concedere un punto prima di ampliare il discorso.','A negare qualsiasi interesse economico.','A quantificare i danni dei lavori.']],
      escrita:'Redigi un editoriale che metta in relazione le due posizioni e formuli una proposta di tutela.',
      fala:'Intervieni in consiglio comunale. Riformula con equilibrio la tesi avversaria, poi confutala senza banalizzarla.',
      criterios:['Articulei as duas perspectivas em registro editorial e formulei uma proposta.','Reformulei o argumento contrário com precisão e respondi às suas nuances.']}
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
      ]},
    {id:'edizione', titulo:'Prima di andare in stampa', nivel:'B2',
      inicio:'Un comunicato annuncia che il teatro riaprirà in autunno. Mancano dieci minuti alla chiusura del giornale e il titolo è già pronto: «A settembre si torna in sala».',
      caminhos:[
        ['Chiami la direttrice','«Settembre? Magari! Per ora abbiamo soltanto una stima. I collaudi potrebbero protrarsi fino a novembre».','Quale titolo rispetta la precisazione?','Riapertura prevista in autunno.','Collaudi conclusi a settembre.','La direttrice conferma la formulazione e promette di avvisarti appena ci sarà una data.'],
        ['Controlli il programma','A settembre gli spettacoli si terranno nel cortile del museo. La sala principale è ancora in restauro.','Quale distinzione conta per il lettore?','La stagione riparte, ma altrove.','Il teatro ha cancellato la stagione.','Pubblichi una mappa del cortile. Un lettore ti ringrazia per avergli evitato un viaggio a vuoto.']
      ]},
    {id:'lascito', titulo:'Il lascito della poetessa', nivel:'C1',
      inicio:'Una poetessa ha lasciato i suoi quaderni alla città, a patto che «le voci altrui non diventino merce». Stai curando la prima mostra e scopri decine di lettere private fra le pagine.',
      caminhos:[
        ['Consulti il carteggio','In una lettera la poetessa distingue tra il consentire lo studio di un documento e il farne un richiamo pubblicitario.','Quale scelta rispecchia meglio tale distinzione?','Consentire la consultazione riservata senza usare estratti sui manifesti.','Stampare le lettere sui biglietti della mostra.','Nella sala di studio predisponi un percorso di consultazione con accesso regolato.'],
        ['Incontri gli eredi','Gli eredi non si oppongono a citazioni concordate con i mittenti. Temono invece che, isolate dal contesto, sembrino confessioni scandalose.','Quale cautela risponde a entrambe le preoccupazioni?','Concordare i brani e accompagnarli con note esplicative.','Omettere le date e puntare sulle frasi più ambigue.','Due mittenti collaborano alle didascalie. La mostra diventa un dialogo fra generazioni.']
      ]},
  ];
  historias.push(...narrativas.historias);
  biblioteca.push(...leituras);
  simulados.push(...provas);
  // Mantém o calendário publicado para 2026 e 2027. Depois, quatro anos de leituras novas.
  const doMes = dia => {
    const ano=Number(dia.slice(0,4)), mes=Number(dia.slice(5,7))-1;
    if (ano<2027) return biblioteca[(ano*12+mes)%5];
    const ciclo=(ano-2027)%5;
    return biblioteca[ciclo===0 ? (mes+4)%12 : 12+(((ciclo-1)*12+mes)*11)%48];
  };
  const vazio = () => ({v:1, diario:{}, notas:'', meta:5, dias:[], cenas:{}, sons:{}, desafios:{}});
  const obj = x=>!!x && typeof x==='object' && !Array.isArray(x);
  const texto = (s,n)=>typeof s==='string' && s.length<=n;
  const diaValido = d=>typeof d==="string" && /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d;
  function valido(f) {
    return !!(obj(f) && f.v===1 && texto(f.notas,1500) && Number.isInteger(f.meta) && f.meta>=1 && f.meta<=7 &&
      (!('simulados' in f) || (obj(f.simulados) && Object.entries(f.simulados).every(([id,r])=>
        simulados.some(s=>s.id===id) && obj(r) && diaValido(r.dia) && typeof r.apoio==='boolean' &&
        [r.leitura,r.escuta].every(n=>Number.isInteger(n) && n>=0 && n<=2)))) &&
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
    const provas = Object.values(f.simulados||{}).filter(r=>dentro(r.dia));
    const desempenho = lista=>lista.length ? lista.reduce((n,r)=>n+r.leitura+r.escuta,0)+'/'+(4*lista.length) : '—';
    return {semApoio:desempenho(provas.filter(r=>!r.apoio)), comApoio:desempenho(provas.filter(r=>r.apoio)), dias, ativos, aulas, escuta, falas, textos, certas, total};
  }
  return {simulados, pessoas, temas, tema, biblioteca, historias, doMes, vazio, valido, periodo};
});
