/* Palácio do Italiano — missoes: 94 novas missões de Vivere in Italia (somam 100 com as 6 de acervo.js). */
(function (raiz, criar) {
  if (typeof module === 'object' && module.exports) module.exports = criar();
  else (raiz.Palacio = raiz.Palacio || {}).missoes = criar();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const m = (id, cidade, titulo, aulas, fala, opcoes) => ({ id, cidade, titulo, aulas, fala, opcoes });
  return [
    m('venezia', 'Venezia', 'Peça informações no cais', [16, 19, 20],
      'Buongiorno! Va verso San Marco o verso la stazione?', [
        ['Vado verso San Marco.', 'Prenda la linea due al pontile di destra, parte ogni dodici minuti.', 'Da quale pontile parte la linea due?', 'Dal pontile di destra.', 'Dal pontile di sinistra.'],
        ['Devo tornare in stazione.', 'Allora salga sulla linea uno qui davanti: arriva prima delle cinque.', 'Entro che ora arriva la linea uno in stazione?', 'Prima delle cinque.', 'Dopo le sei.']
      ]),
    m('verona', 'Verona', 'Apresente-se na escola', [5, 6, 11],
      'Salve! È qui per il corso di italiano della mattina?', [
        ['Sì, mi chiamo Luca e vengo dal Brasile.', 'Piacere, Luca! La sua aula è al secondo piano, vicino alla terrazza.', 'Dove si trova l’aula di Luca?', 'Al secondo piano.', 'Al piano terra.'],
        ['No, accompagno mia sorella Giulia.', 'Perfetto, intanto può aspettarla nel giardino interno con un libro.', 'Chi segue il corso della mattina?', 'La sorella Giulia.', 'Il fratello di Giulia.']
      ]),
    m('padova', 'Padova', 'Confira o horário da biblioteca', [18, 19, 26],
      'Buongiorno, cerca una sala per studiare oggi?', [
        ['Sì, fino a che ora restate aperti?', 'Il giovedì chiudiamo alle sette di sera, ma il sabato solo a mezzogiorno.', 'Quando chiude la biblioteca il sabato?', 'A mezzogiorno.', 'Alle sette di sera.'],
        ['Vorrei iscrivermi per usare il wifi.', 'Serve solo un documento d’identità allo sportello accanto all’ingresso.', 'Che cosa serve per iscriversi?', 'Un documento d’identità.', 'Una lettera della scuola.']
      ]),
    m('genova', 'Genova', 'Compre selos nos correios', [8, 10, 17],
      'Buongiorno! Deve spedire lettere o cartoline?', [
        ['Ho quattro cartoline per l’estero.', 'Ecco quattro francobolli blu; le imbuchi nella cassetta rossa fuori dalla porta.', 'In quale cassetta vanno imbucate le cartoline?', 'Nella cassetta rossa.', 'Nella cassetta gialla.'],
        ['Vorrei spedire un pacchetto piccolo.', 'Perfetto, compili il modulo verde qui al banco e lo consegni allo sportello tre.', 'A quale sportello va consegnato il pacchetto?', 'Allo sportello tre.', 'Allo sportello uno.']
      ]),
    m('pisa', 'Pisa', 'Suba na torre com horário marcado', [17, 19, 20],
      'Benvenuti! Avete già lasciato gli zaini al deposito?', [
        ['Sì, abbiamo solo la macchina fotografica.', 'Benissimo, il vostro turno entra alle undici e un quarto dal portone nord.', 'Da dove entra il turno delle undici e un quarto?', 'Dal portone nord.', 'Dal portone sud.'],
        ['No, non sapevamo che fosse obbligatorio.', 'Il deposito è gratuito davanti alla biglietteria e ci vogliono cinque minuti.', 'Quanto costa il deposito degli zaini?', 'È gratuito.', 'Costa cinque euro.']
      ]),
    m('siena', 'Siena', 'Peça um doce típico na confeitaria', [9, 10, 32],
      'Buongiorno! Vuole assaggiare i nostri dolci alle mandorle?', [
        ['Sì, mi piacciono molto i ricciarelli.', 'Li abbiamo appena sfornati; li preferisce in una scatola o nel sacchetto di carta?', 'Come sono i ricciarelli oggi?', 'Appena sfornati.', 'Della settimana scorsa.'],
        ['Preferisco una fetta di panforte.', 'Ottima scelta, quello classico ha miele, spezie e frutta secca.', 'Che cosa contiene il panforte classico?', 'Miele, spezie e frutta secca.', 'Cioccolato bianco e fragole.']
      ]),
    m('lucca', 'Lucca', 'Alugue uma bicicleta nas muralhas', [19, 26, 34],
      'Ciao! Vuoi una bici da città o una bici a due posti?', [
        ['Prendo una bici da città con il cestino.', 'Perfetto, ricordati di chiudere sempre il lucchetto quando ti fermi sulle mura.', 'Che cosa bisogna fare durante le soste?', 'Chiudere il lucchetto.', 'Lasciare la bici al bar.'],
        ['Preferiamo la bici a due posti.', 'Va bene, potete riportarla qui entro le sei e mezza prima del tramonto.', 'Entro che ora va riportata la bici?', 'Entro le sei e mezza.', 'Dopo le otto di sera.']
      ]),
    m('bari', 'Bari', 'Pergunte sobre a feira do bairro', [18, 26, 27],
      'Buongiorno! Cerca il mercato rionale della piazza?', [
        ['Sì, c’è anche il martedì mattina?', 'No, c’è soltanto il mercoledì e il venerdì dalle sette alle tredici.', 'In quali giorni c’è il mercato rionale?', 'Il mercoledì e il venerdì.', 'Il martedì e la domenica.'],
        ['Sì, ci sono banchi di frutta fresca?', 'Certo, li trova lungo il lato ovest, proprio sotto gli alberi.', 'Dove si trovano i banchi di frutta?', 'Sul lato ovest, sotto gli alberi.', 'Davanti alla stazione centrale.']
      ]),
    m('palermo', 'Palermo', 'Experimente comida de rua', [9, 25, 32],
      'Ciao! Prendi qualcosa di caldo appena fritto?', [
        ['Vorrei un’arancina al burro, grazie.', 'Te la scaldo un attimo; ci sono i tovaglioli sul vassoio qui a destra.', 'Dove sono i tovaglioli?', 'Sul vassoio a destra.', 'Sotto il bancone a sinistra.'],
        ['Prendo un panino con le panelle.', 'Lo preparo subito con un po’ di limone fresco e sale.', 'Con che cosa condisce il panino?', 'Con limone fresco e sale.', 'Con aceto balsamico e miele.']
      ]),
    m('catania', 'Catania', 'Reserve um passeio de ônibus panorâmico', [16, 18, 34],
      'Buongiorno! Desidera fare il giro completo della città?', [
        ['Sì, posso scendere alle fermate lungo il percorso?', 'Può salire e scendere tutto il giorno con lo stesso biglietto.', 'Quante volte può usare il biglietto oggi?', 'Tutto il giorno.', 'Una sola volta.'],
        ['Preferisco restare a bordo e ascoltare la guida.', 'Allora prenda gli auricolari all’ingresso: c’è anche la traccia in portoghese.', 'Quale lingua è disponibile negli auricolari?', 'Anche il portoghese.', 'Solo il tedesco.']
      ]),
    m('parma', 'Parma', 'Compre queijo na mercearia', [25, 30, 40],
      'Buongiorno! Desidera del formaggio stagionato oggi?', [
        ['Sì, ne prendo un pezzo di ventiquattro mesi.', 'Lo incarto sottovuoto così dura fino al suo rientro in aereo.', 'Come viene preparato il formaggio?', 'Incartato sottovuoto.', 'Grattugiato in un bicchiere.'],
        ['Preferisco quello più fresco per stasera.', 'Allora le taglio quello di dodici mesi, molto dolce e delicato.', 'Com’è il formaggio di dodici mesi?', 'Dolce e delicato.', 'Molto piccante e duro.']
      ]),
    m('modena', 'Modena', 'Agende uma degustação de vinagre', [18, 19, 34],
      'Salve! Vuole partecipare alla visita guidata in acetaia?', [
        ['Volentieri, quanto dura la spiegazione?', 'Dura circa quarantacinque minuti e finisce con tre assaggi su cucchiaini di legno.', 'Come finisce la visita in acetaia?', 'Con tre assaggi.', 'Con una gara di cucina.'],
        ['Posso prenotare per domani pomeriggio?', 'Domani pomeriggio siamo completi, ma abbiamo due posti alle dieci di mattina.', 'Quando ci sono posti liberi domani?', 'Alle dieci di mattina.', 'Alle quattro del pomeriggio.']
      ]),
    m('perugia', 'Perugia', 'Escolha chocolates artesanais', [10, 25, 32],
      'Buongiorno! Cerca qualcosa al latte o fondente?', [
        ['Mi piace il fondente con le nocciole intere.', 'Le consiglio la tavoletta artigianale nel cofanetto azzurro.', 'In quale confezione si trova la tavoletta?', 'Nel cofanetto azzurro.', 'Nella busta rossa.'],
        ['Cerco dei cioccolatini misti da regalare.', 'Possiamo riempire una scatola piccola con sei gusti diversi.', 'Quanti gusti entrano nella scatola piccola?', 'Sei gusti diversi.', 'Un gusto solo.']
      ]),
    m('trieste', 'Trieste', 'Peça um café ao estilo local', [4, 42, 43],
      'Buongiorno! Un nero o un capo in b stamattina?', [
        ['Un capo in b, grazie.', 'Subito! Qui il cappuccino nel bicchiere piccolo si chiama proprio così.', 'In che cosa viene servito il capo in b?', 'Nel bicchiere piccolo.', 'Nella tazza da tè.'],
        ['Prendo un nero al banco.', 'Glielo preparo subito ristretto e bollente come piace qui.', 'Dove beve il caffè il cliente?', 'Al banco.', 'Sul terrazzo fuori.']
      ]),
    m('lecce', 'Lecce', 'Combine a visita ao ateliê', [18, 35, 38],
      'Salve! Viene a vedere i lavori in cartapesta nel nostro laboratorio?', [
        ['Sì, a che ora iniziate il laboratorio?', 'La mattina lavoriamo dalle nove, mentre il pomeriggio apriamo la mostra alle cinque.', 'Quando apre la mostra pomeridiana?', 'Alle cinque.', 'Alle otto di mattina.'],
        ['Vengo con i miei amici prima di pranzo.', 'Vi aspetto volentieri alle undici per mostrarvi come nascono le statue.', 'A che ora li aspetta nel laboratorio?', 'Alle undici.', 'A mezzanotte.']
      ]),
    m('bergamo', 'Bergamo', 'Pegue o funicular para a cidade alta', [16, 20, 40],
      'Buongiorno! Sale verso Città Alta con la funicolare?', [
        ['Sì, il biglietto dell’autobus vale anche qui?', 'Sì, se lo ha timbrato meno di settantacinque minuti fa.', 'Quando vale il biglietto dell’autobus?', 'Se è stato timbrato da meno di settantacinque minuti.', 'Solo la domenica sera.'],
        ['No, preferisco salire a piedi dal sentiero.', 'Allora segua le scale accanto all’arco: arriva in piazza in venti minuti.', 'Quanto tempo serve a piedi dal sentiero?', 'Venti minuti.', 'Due ore.']
      ]),
    m('brescia', 'Brescia', 'Peça direções para a pinacoteca', [44, 45, 46],
      'Scusi, ha bisogno di aiuto con la mappa?', [
        ['Sì, dov’è la pinacoteca più vicina?', 'Vada sempre dritto fino alla fontana e giri a sinistra dietro il palazzo.', 'Dove bisogna girare dopo la fontana?', 'A sinistra.', 'A destra.'],
        ['Cerco la fermata della metropolitana.', 'Torni indietro di cinquanta metri: l’ingresso è davanti alla libreria.', 'Dov’è l’ingresso della metropolitana?', 'Davanti alla libreria.', 'Dietro la fontana.']
      ]),
    m('ravenna', 'Ravenna', 'Visite os mosaicos antigos', [44, 46, 53],
      'Buongiorno! Vuole il biglietto unico per i monumenti?', [
        ['Che cosa include il biglietto unico?', 'Include cinque basiliche con i mosaici bizantini ed è valido per una settimana.', 'Quante basiliche include il biglietto?', 'Cinque.', 'Due.'],
        ['Prima si entrava gratis con la tessera studenti, vero?', 'Anni fa l’ingresso era libero, oggi invece serve la prenotazione per la cappella.', 'Che cosa serve oggi per entrare nella cappella?', 'La prenotazione.', 'La patente di guida.']
      ]),
    m('rimini', 'Rimini', 'Reserve cadeira e guarda-sol', [26, 38, 59],
      'Buongiorno! Cercate due lettini per tutta la giornata?', [
        ['Sì, preferiremmo una fila vicino all’ombra.', 'Vi assegnerò l’ombrellone numero dodici, vicino alla passerella di legno.', 'Vicino a che cosa è l’ombrellone dodici?', 'Alla passerella di legno.', 'Al campo da tennis.'],
        ['Restiamo solo fino alle due del pomeriggio.', 'Allora vi farò la tariffa ridotta di mezza giornata con la cabina inclusa.', 'Che cosa è incluso nella tariffa ridotta?', 'La cabina.', 'Il pranzo.']
      ]),
    m('como', 'Como', 'Embarque no barco pelo lago', [45, 59, 60],
      'Buongiorno! Prende il battello lento o l’aliscafo rapido?', [
        ['Prendo il battello lento per vedere le ville.', 'Si fermerà in sette paesi lungo la riva e arriverà a Bellagio tra due ore.', 'Tra quanto tempo arriverà a Bellagio?', 'Tra due ore.', 'Tra dieci minuti.'],
        ['Preferisco l’aliscafo rapido per risparmiare tempo.', 'Perfetto, partirà tra dieci minuti dal pontile numero uno.', 'Da quale pontile partirà l’aliscafo?', 'Dal pontile numero uno.', 'Dal pontile numero sette.']
      ]),
    m('salerno', 'Salerno', 'Compre o bilhete do ônibus costeiro', [41, 44, 45],
      'Salve! Dove scende con l’autobus lungo la costa?', [
        ['Scendo alla fermata davanti alla chiesa.', 'Si sieda sul lato destro per vedere il mare durante tutta la strada.', 'Su quale lato conviene sedersi per vedere il mare?', 'Sul lato destro.', 'Sul lato sinistro.'],
        ['Devo arrivare fino al capolinea.', 'L’autobus fa prima una sosta al porto, poi prosegue fino alla piazza centrale.', 'Dove prosegue l’autobus dopo il porto?', 'Fino alla piazza centrale.', 'Verso l’aeroporto.']
      ]),
    m('amalfi', 'Amalfi', 'Visite o museu do papel', [49, 51, 54],
      'Benvenuti all’antico mulino! Avete già visto come si fabbrica la carta?', [
        ['No, l’anno scorso il museo era chiuso.', 'Allora seguite il percorso guidato: il maestro ha appena avviato i vecchi macchinari.', 'Che cosa ha appena fatto il maestro?', 'Ha avviato i vecchi macchinari.', 'Ha chiuso il mulino.'],
        ['Sì, abbiamo già comprato i fogli fatti a mano.', 'Nel cortile troverete anche i timbri tradizionali usati nel Settecento.', 'Dove si trovano i timbri tradizionali?', 'Nel cortile.', 'Al secondo piano.']
      ]),
    m('sorrento', 'Sorrento', 'Compre limões e licor local', [25, 49, 50],
      'Buongiorno! Ha mai assaggiato i limoni raccolti qui in giardino?', [
        ['Sì, ieri ho bevuto una granita fantastica.', 'Oggi abbiamo preparato anche una torta soffice con la scorza fresca.', 'Che cosa hanno preparato oggi?', 'Una torta soffice con scorza fresca.', 'Una zuppa di verdure.'],
        ['No, vorrei capire la differenza tra i due formati.', 'La bottiglia piccola entra nel bagaglio a mano, quella grande va in valigia.', 'Quale bottiglia entra nel bagaglio a mano?', 'La bottiglia piccola.', 'La bottiglia grande.']
      ]),
    m('capri', 'Capri', 'Escolha a trilha panorâmica', [44, 45, 60],
      'Ciao! Vuoi raggiungere il belvedere a piedi o in autobus?', [
        ['Vado a piedi per il sentiero lungo il mare.', 'Troverai una salita breve ma ombreggiata dai pini, con due fontanelle lungo la via.', 'Che cosa c’è lungo il sentiero?', 'Due fontanelle.', 'Un semaforo.'],
        ['Prendo l’autobus fino alla piazza superiore.', 'Il prossimo passerà tra un quarto d’ora davanti all’edicola.', 'Dove passerà il prossimo autobus?', 'Davanti all’edicola.', 'Dentro il porto.']
      ]),
    m('pompei', 'Pompei', 'Retire o audioguia na entrada', [46, 49, 51],
      'Buongiorno! Avete già scaricato la mappa degli scavi?', [
        ['No, preferiamo prendere la mappa cartacea.', 'Eccola; le audioguide vanno poi restituite all’uscita di Porta Marina.', 'Dove vanno restituite le audioguide?', 'All’uscita di Porta Marina.', 'Al bar della stazione.'],
        ['Sì, abbiamo già visto l’anfiteatro stamattina.', 'Allora nel pomeriggio vi consiglio la Villa dei Misteri, molto tranquilla.', 'Che cosa consiglia per il pomeriggio?', 'La Villa dei Misteri.', 'Il parcheggio est.']
      ]),
    m('siracusa', 'Siracusa', 'Assista a uma peça no teatro grego', [19, 59, 60],
      'Buonasera! Ha già il posto numerato per lo spettacolo?', [
        ['Sì, sono sulla gradinata alta.', 'Lo spettacolo inizierà alle sette in punto, proprio quando cala il sole.', 'A che ora inizierà lo spettacolo?', 'Alle sette in punto.', 'Alle nove e mezza.'],
        ['No, vorrei sapere se serve un cuscino.', 'I gradini sono di pietra antica: potrà noleggiare un cuscino morbido all’ingresso.', 'Dove si può noleggiare il cuscino?', 'All’ingresso.', 'Sul palco.']
      ]),
    m('taormina', 'Taormina', 'Suba de teleférico até o centro', [40, 44, 59],
      'Buongiorno! Va su in centro con la funivia dalla spiaggia?', [
        ['Sì, ogni quanto parte la cabina?', 'Parte ogni quindici minuti e il tragitto dura appena tre minuti.', 'Quanto dura il tragitto in funivia?', 'Tre minuti.', 'Quindici minuti.'],
        ['Vorrei sapere dove arriva esattamente.', 'Arriverà proprio fuori dalle mura, a due passi dalla porta principale.', 'Dove arriva la funivia?', 'Fuori dalle mura.', 'Dentro la stazione ferroviaria.']
      ]),
    m('agrigento', 'Agrigento', 'Planeje o passeio ao pôr do sol', [54, 58, 60],
      'Salve! Preferisce visitare la valle di mattina o al tramonto?', [
        ['Al tramonto, ieri faceva troppo caldo.', 'Ottima idea: alle otto di sera accenderanno le luci sui templi.', 'Quando accenderanno le luci sui templi?', 'Alle otto di sera.', 'Alle sei di mattina.'],
        ['Vengo di mattina presto prima della folla.', 'Mentre camminavo alle otto stamattina c’era una brezza piacevole e poca gente.', 'Com’era la mattina alle otto?', 'Con una brezza piacevole e poca gente.', 'Molto affollata e rumorosa.']
      ]),
    m('trapani', 'Trapani', 'Conheça as salinas no fim da tarde', [49, 53, 55],
      'Buonasera! Ha mai visto come lavoravano i mulini a vento qui?', [
        ['No, funzionavano tutto l’anno?', 'Prima pompavano l’acqua nelle vasche tutto l’anno; oggi raccolgono il sale soprattutto d’estate.', 'Quando raccolgono il sale oggi?', 'Soprattutto d’estate.', 'Solo a gennaio.'],
        ['Sì, ho visitato il museo ieri pomeriggio.', 'Allora sa già che gli operai usavano ceste di vimini per raccogliere i cristalli.', 'Che cosa usavano gli operai per raccogliere i cristalli?', 'Ceste di vimini.', 'Sacchi di plastica.']
      ]),
    m('cagliari', 'Cagliari', 'Encontre o mirante do bairro antigo', [44, 45, 51],
      'Scusi, cerca il bastione per vedere il panorama?', [
        ['Sì, c’è un ascensore per evitare le scale?', 'Sì, l’ascensore è dietro la fermata del tram e porta dritto sulla terrazza.', 'Dove si trova l’ascensore?', 'Dietro la fermata del tram.', 'Accanto al faro.'],
        ['No, sono già salito dalle scale stamattina.', 'Allora scenda da via Garibaldi, piena di negozi e gelaterie.', 'Che cosa c’è in via Garibaldi?', 'Negozi e gelaterie.', 'La pista ciclabile del porto.']
      ]),
    m('alghero', 'Alghero', 'Reserve um passeio de barco até a gruta', [59, 60, 103],
      'Buongiorno! Vuole prenotare la barca per la grotta marina?', [
        ['Sì, il mare è calmo oggi?', 'Oggi sì, partiremo dal molo vecchio e la traversata durerà quaranta minuti.', 'Quanto durerà la traversata?', 'Quaranta minuti.', 'Quattro ore.'],
        ['Preferisco andare in macchina fino alla scalinata.', 'Si ricordi che la scalinata ha più di seicento gradini ed è molto esposta al sole.', 'Quanti gradini ha circa la scalinata?', 'Più di seicento.', 'Meno di cinquanta.']
      ]),
    m('olbia', 'Olbia', 'Retire o carro alugado no balcão', [49, 50, 59],
      'Buongiorno! Ha prenotato un’auto piccola o familiare?', [
        ['Ho prenotato un’auto piccola a cambio manuale.', 'Perfetto, le chiavi sono pronte e il serbatoio è già pieno per il ritiro.', 'Com’è il serbatoio al ritiro?', 'Già pieno.', 'Mezzo vuoto.'],
        ['Abbiamo bisogno anche di un seggiolino per bambino.', 'Nessun problema, il nostro collega lo ha già montato sul sedile posteriore.', 'Dove è stato montato il seggiolino?', 'Sul sedile posteriore.', 'Nel bagagliaio.']
      ]),
    m('ancona', 'Ancona', 'Confira o embarque da balsa noturna', [46, 59, 60],
      'Buonasera! Viaggia con il posto ponte o ha prenotato una cabina?', [
        ['Ho prenotato una cabina interna.', 'Allora ritiri la chiave magnetica al banco della reception appena sale a bordo.', 'Dove si ritira la chiave della cabina?', 'Al banco della reception a bordo.', 'All’uscita dell’autostrada.'],
        ['Viaggio con il semplice posto ponte.', 'Troverà poltrone comode nel salone centrale vicino alla caffetteria.', 'Dove si trovano le poltrone comode?', 'Nel salone centrale.', 'Sul tetto della balsa.']
      ]),
    m('urbino', 'Urbino', 'Conte sobre a viagem de ontem', [49, 54, 58],
      'Ciao! Com’è andato il viaggio in autobus tra le colline?', [
        ['Mentre salivamo pioveva, ma poi è uscito il sole.', 'Che fortuna! Almeno siete riusciti a fare una passeggiata nel cortile del palazzo.', 'Che cosa sono riusciti a fare dopo la pioggia?', 'Una passeggiata nel cortile.', 'Un bagno al mare.'],
        ['Siamo arrivati tardi perché c’era nebbia sulla strada.', 'Allora vi conviene riposare ora e visitare le sale domani mattina con calma.', 'Quando conviene visitare le sale?', 'Domani mattina.', 'Stanotte a mezzanotte.']
      ]),
    m('pesaro', 'Pesaro', 'Peça ajuda com o instrumento na loja', [63, 64, 65],
      'Buongiorno! Come posso aiutarla nel reparto musica?', [
        ['Vorrei provare quella chitarra classica in vetrina.', 'Gliela prendo subito; può suonarla nella saletta in fondo.', 'Dove può provare la chitarra?', 'Nella saletta in fondo.', 'Sul marciapiede fuori.'],
        ['Avrei bisogno di un quaderno per spartiti.', 'Li teniamo sullo scaffale alto vicino alle corde di ricambio.', 'Dove si trovano i quaderni per spartiti?', 'Vicino alle corde di ricambio.', 'Accanto alla cassa.']
      ]),
    m('ferrara', 'Ferrara', 'Escolha uma rota de bicicleta', [69, 73, 74],
      'Ciao! Cerchi un percorso facile o un giro più lungo fuori città?', [
        ['Preferisco il percorso più breve e pianeggiante.', 'Prendi la pista lungo il parco: è più fresca e ombreggiata della strada principale.', 'Com’è la pista lungo il parco rispetto alla strada?', 'Più fresca e ombreggiata.', 'Più ripida e rumorosa.'],
        ['Voglio fare il giro più lungo fino al fiume.', 'Allora segui i cartelli verdi e porta una borraccia piena d’acqua.', 'Quale colore hanno i cartelli da seguire?', 'Verdi.', 'Neri.']
      ]),
    m('reggioemilia', 'Reggio Emilia', 'Reserve uma aula experimental de culinária', [61, 63, 67],
      'Buongiorno! Le piacerebbe partecipare al corso di pasta fresca?', [
        ['Sì, vorrei sapere che cosa devo portare.', 'Non deve portare nulla: Le daremo noi il grembiule e il mattarello.', 'Che cosa fornirà la scuola?', 'Il grembiule e il mattarello.', 'Solo il coltello.'],
        ['Verrei volentieri venerdì, ma lavoro fino alle sei.', 'Potrebbe unirsi al gruppo di sabato mattina, che prepara i tortelli alle dieci.', 'Quando si riunisce il gruppo dei tortelli?', 'Sabato mattina alle dieci.', 'Venerdì sera alle nove.']
      ]),
    m('mantova', 'Mantova', 'Siga as instruções da guia no palácio', [69, 70, 72],
      'Buongiorno a tutti! Siete pronti a entrare nella Camera degli Sposi?', [
        ['Sì, possiamo fare fotografie dentro?', 'Faccia pure qualche foto, ma spenga il flash prima di entrare.', 'Che cosa bisogna spegnere prima di entrare?', 'Il flash.', 'L’orologio.'],
        ['Dov’è il punto di ritrovo alla fine del giro?', 'Aspettatemi sotto il portico del cortile grande tra mezz’ora.', 'Dove aspetta la guida tra mezz’ora?', 'Sotto il portico del cortile grande.', 'Fuori dal cancello nord.']
      ]),
    m('cremona', 'Cremona', 'Visite a oficina de violinos', [64, 65, 68],
      'Salve! Desidera vedere i legni che usiamo per costruire gli archi?', [
        ['Sì, li scegliete direttamente in montagna?', 'Li compriamo nelle foreste del Trentino e li lasciamo stagionare per anni.', 'Dove comprano il legno per gli archi?', 'Nelle foreste del Trentino.', 'Al mercato del porto.'],
        ['Vorrei ascoltare il suono di un violino appena finito.', 'Volentieri, chiamo il nostro liutaio e gli chiedo di suonare una scala.', 'A chi chiede di suonare una scala?', 'Al liutaio.', 'Al portiere.']
      ]),
    m('pavia', 'Pavia', 'Peça uma recomendação na livraria', [66, 67, 68],
      'Buongiorno! Cerca un romanzo italiano contemporaneo o un classico?', [
        ['Cerco un racconto breve per mio fratello.', 'Gli consiglio questa raccolta di storie ambientate sul fiume: è scorrevole.', 'Perché il libraio consiglia la raccolta?', 'Perché è scorrevole.', 'Perché ha mille pagine.'],
        ['Vorrei leggere un classico facile da capire.', 'Allora lo legga in questa edizione tascabile con le note a piè di pagina.', 'Che cosa contiene l’edizione tascabile?', 'Le note a piè di pagina.', 'Un disco audio.']
      ]),
    m('trento', 'Trento', 'Compare dois percursos de montanha', [73, 74, 75],
      'Buongiorno! Vuole una passeggiata panoramica o un sentiero impegnativo?', [
        ['Cerco la passeggiata più adatta ai principianti.', 'Il sentiero del bosco è molto più dolce e largo rispetto alla cresta nord.', 'Com’è il sentiero del bosco?', 'Molto più dolce e largo.', 'Più stretto e ripido.'],
        ['Preferisco arrivare al rifugio più alto.', 'Cammini lentamente nei primi venti minuti, perché la salita è costante.', 'Come consiglia di camminare all’inizio?', 'Lentamente.', 'Correndo.']
      ]),
    m('bolzano', 'Bolzano', 'Organize o guarda-volumes na estação', [65, 69, 72],
      'Salve! Deve lasciare valigie grandi o solo borse piccole?', [
        ['Ho una valigia pesante da lasciare qui.', 'La metta sullo scaffale basso e conservi bene la ricevuta gialla.', 'Che cosa deve conservare?', 'La ricevuta gialla.', 'La chiave della stanza.'],
        ['Lascio solo questo zainetto per tre ore.', 'Lo chiuda nell’armadietto numero nove e inserisca la moneta nello sportello.', 'In quale armadietto va chiuso lo zainetto?', 'Nel numero nove.', 'Nel numero diciannove.']
      ]),
    m('udine', 'Udine', 'Troque uma camisa pelo tamanho certo', [63, 65, 66],
      'Buongiorno! La camicia che ha comprato ieri non le va bene?', [
        ['È un po’ stretta, vorrei cambiarla con una taglia più grande.', 'La controllo subito in magazzino e gliela porto in cotone azzurro.', 'In quale tessuto la porta dal magazzino?', 'In cotone azzurro.', 'In lana pesante.'],
        ['La preferirei a maniche corte per il viaggio.', 'Questo modello è disponibile solo a maniche lunghe, ma posso mostrarle una polo simile.', 'Che alternativa propone il commesso?', 'Una polo simile.', 'Un cappotto lungo.']
      ]),
    m('treviso', 'Treviso', 'Peça a sobremesa da casa', [63, 64, 133],
      'Buonasera! Dopo cena desidera provare il nostro dolce tradizionale?', [
        ['Volentieri, prenderei una porzione di tiramisù.', 'Lo prepariamo ogni mattina con savoiardi croccanti e caffè amaro.', 'Quando preparano il tiramisù?', 'Ogni mattina.', 'Una volta al mese.'],
        ['Sarei curioso di assaggiare qualcosa di più leggero.', 'Potrebbe ordinare la macedonia con fragole fresche e menta.', 'Che cosa accompagna le fragole nella macedonia?', 'La menta.', 'La panna montata.']
      ]),
    m('vicenza', 'Vicenza', 'Verifique o prazo da lavanderia', [76, 77, 78],
      'Buongiorno! Porta una giacca da lavare o delle camicie?', [
        ['Ho tre camicie che mi servono per giovedì.', 'Ne stiamo già stirando altre simili: per mercoledì sera le avremo finite.', 'Quando saranno pronte le tre camicie?', 'Per mercoledì sera.', 'Venerdì mattina.'],
        ['Vorrei accorciare leggermente questi pantaloni.', 'Quando la sarta avrà finito la giacca blu, prenderà subito le sue misure.', 'Quando prenderà le misure la sarta?', 'Quando avrà finito la giacca blu.', 'Tra due settimane.']
      ]),
    m('aosta', 'Aosta', 'Confira o estado da trilha de inverno', [76, 79, 80],
      'Buongiorno! Aveva già controllato le condizioni del sentiero prima di partire?', [
        ['Sì, ieri avevano annunciato neve fresca in quota.', 'Infatti ora sta nevicando piano oltre i duemila metri, meglio restare a valle.', 'Che cosa sta succedendo oltre i duemila metri?', 'Sta nevicando piano.', 'C’è vento caldo.'],
        ['No, pensavo che il rifugio fosse aperto tutto l’inverno.', 'I gestori avevano chiuso la cucina a novembre per la pausa stagionale.', 'Quando avevano chiuso la cucina?', 'A novembre.', 'A luglio.']
      ]),
    m('asti', 'Asti', 'Compare duas garrafas de espumante', [73, 74, 75],
      'Buonasera! Cerca una bottiglia secca per l’aperitivo o una dolce?', [
        ['Preferisco la bottiglia più secca per accompagnare i salumi.', 'Questa versione è nettamente meno dolce e va servita ben fredda.', 'Come va servita questa bottiglia?', 'Ben fredda.', 'A temperatura ambiente.'],
        ['Vorrei la più dolce da portare a una festa.', 'Ecco la classica bottiglia aromatica: si abbina benissimo ai biscotti secchi.', 'Con che cosa si abbina benissimo?', 'Con i biscotti secchi.', 'Con il pesce crudo.']
      ]),
    m('alba', 'Alba', 'Reserve mesa para o festival de outono', [63, 77, 78],
      'Buongiorno! Vuole riservare un tavolo per il pranzo di domenica?', [
        ['Sì, vorrei un tavolo vicino alla finestra.', 'Appena gli ospiti delle dodici saranno usciti, prepareremo il tavolo per voi.', 'Quando prepareranno il tavolo?', 'Appena saranno usciti gli ospiti delle dodici.', 'Subito alle undici.'],
        ['Potremmo mangiare nel cortile se non fa freddo?', 'Certo, abbiamo acceso le lampade riscaldanti sotto il pergolato.', 'Che cosa hanno acceso sotto il pergolato?', 'Le lampade riscaldanti.', 'I ventilatori.']
      ]),
    m('sanremo', 'Sanremo', 'Compre flores para um jantar', [65, 67, 72],
      'Buongiorno! Prepara un mazzo di fiori per un compleanno?', [
        ['Sì, li porto a mia zia questa sera.', 'Le faccio un mazzo di rose bianche e glielo avvolgo nella carta di lino.', 'In che cosa avvolge il mazzo di rose?', 'Nella carta di lino.', 'Nella carta stagnola.'],
        ['Cerco una piantina facile da tenere sul balcone.', 'La metta al sole la mattina e la bagni solo quando la terra è asciutta.', 'Quando va bagnata la piantina?', 'Solo quando la terra è asciutta.', 'Ogni due ore.']
      ]),
    m('portofino', 'Portofino', 'Decida entre lancha ou caminhada', [73, 75, 103],
      'Salve! Come preferite tornare verso Santa Margherita?', [
        ['A piedi lungo la costa, se non ci vuole troppo tempo.', 'Ci vogliono circa novanta minuti con passo tranquillo e scarpe comode.', 'Quanto tempo ci vuole a piedi?', 'Circa novanta minuti.', 'Trenta minuti.'],
        ['In battello, così arriviamo più velocemente.', 'Il battello è molto più rapido del sentiero e ferma proprio davanti al parco.', 'Dove ferma il battello?', 'Davanti al parco.', 'Alla stazione nord.']
      ]),
    m('laspezia', 'La Spezia', 'Use o passe ferroviário regional', [69, 70, 71],
      'Buongiorno! Avete già convalidato la carta dei treni regionali?', [
        ['No, dove dobbiamo timbrarla?', 'Scrivete il vostro nome sul retro e passatela nella macchinetta verde prima di salire.', 'Che cosa bisogna scrivere sul retro?', 'Il proprio nome.', 'Il numero del treno.'],
        ['Sì, l’abbiamo già timbrata all’ufficio turistico.', 'Perfetto, non perdetela perché vale anche per i sentieri e gli autobus locali.', 'Per che altro vale la carta?', 'Per i sentieri e gli autobus locali.', 'Per i musei di Roma.']
      ]),
    m('livorno', 'Livorno', 'Encomende o prato típico do porto', [64, 76, 79],
      'Buonasera! Vuole ordinare la zuppa di pesce della tradizione?', [
        ['Volentieri, la preparate anche senza crostacei?', 'Possiamo farla su ordinazione se ce lo avvisa prima che inizi la cena.', 'Quando bisogna avvisare la cucina?', 'Prima che inizi la cena.', 'Al momento del dolce.'],
        ['Avevo già mangiato i frutti di mare a pranzo.', 'Allora stasera le consiglierei il pesce al forno con patate e olive.', 'Che cosa consiglia per la cena?', 'Pesce al forno con patate e olive.', 'Una doppia porzione di zuppa.']
      ]),
    m('arezzo', 'Arezzo', 'Negocie antiguidades na feira', [85, 86, 87],
      'Buongiorno! Le interessa qualcuna di queste vecchie cartoline della Toscana?', [
        ['Sì, ne prendo tre con i paesaggi di campagna.', 'Ottimo, di queste ne ho ancora dieci nella scatola di legno sotto il banco.', 'Quante cartoline restano nella scatola di legno?', 'Dieci.', 'Tre.'],
        ['Cerco piuttosto una cornice ovale per una foto.', 'Ne avevo due stamattina, ma ne è rimasta soltanto una in ottone.', 'Quante cornici ovali sono rimaste?', 'Una soltanto.', 'Due.']
      ]),
    m('cortona', 'Cortona', 'Conte quantos degraus faltam', [82, 83, 88],
      'Salve! State salendo fino al santuario in cima alla collina?', [
        ['Sì, ci vuole ancora molto da qui?', 'No, ci siamo quasi: mancano solo due curve dopo la fontana.', 'Che cosa manca per arrivare al santuario?', 'Solo due curve dopo la fontana.', 'Mezz’ora di salita ripida.'],
        ['Ci siamo fermati a riposare un minuto, quanti gradini ci sono ancora?', 'Ce ne sono circa trenta fino al piazzale panoramico.', 'Quanti gradini mancano fino al piazzale?', 'Circa trenta.', 'Cento.']
      ]),
    m('montepulciano', 'Montepulciano', 'Leve uma caixa de vinhos para viagem', [85, 89, 90],
      'Buongiorno! Vuole assaggiare il rosso prima di scegliere le bottiglie?', [
        ['Sì, se mi piace ne compro due bottiglie da portare via.', 'Gliele imballo nella scatola imbottita così non si rompono in treno.', 'Come vengono imballate le bottiglie?', 'Nella scatola imbottita.', 'In una borsa di tela sottile.'],
        ['Preferisco spedirle a casa con il corriere.', 'Mi lasci l’indirizzo alla cassa e gliele mando direttamente martedì.', 'Quando spedirà le bottiglie?', 'Martedì.', 'Sabato prossimo.']
      ]),
    m('sangimignano', 'San Gimignano', 'Peça duas bolas de sorvete premiado', [85, 86, 89],
      'Ciao! Che gusti vuoi oggi? Abbiamo crema allo zafferano e pistacchio.', [
        ['Ne prendo due palline nel cono croccante.', 'Te lo preparo subito: metto lo zafferano sotto e il pistacchio sopra.', 'Quale gusto mette sopra nel cono?', 'Il pistacchio.', 'Lo zafferano.'],
        ['Vorrei una coppetta con frutta di stagione.', 'Te la servo con fragola e limone e ci aggiungo una cialda.', 'Che cosa aggiunge alla coppetta?', 'Una cialda.', 'Del cioccolato caldo.']
      ]),
    m('assisi', 'Assisi', 'Entregue um pacote na recepção', [89, 90, 91],
      'Buongiorno! Cerca la signora Martini per consegnarle il pacco?', [
        ['Sì, ma se non c’è glielo lascio qui.', 'La signora è uscita per commissioni: me lo dia pure, glielo consegno io stasera.', 'Quando consegnerà il pacco alla signora Martini?', 'Stasera.', 'Domattina.'],
        ['Devo anche lasciare questa chiave della sala riunioni.', 'Me la appoggi sul tavolo accanto al registro, ci penso io a sistemarla.', 'Dove va appoggiata la chiave?', 'Accanto al registro.', 'Nella cassetta della posta.']
      ]),
    m('spoleto', 'Spoleto', 'Devolva o livro emprestado ao colega', [89, 92, 95],
      'Ciao Marco! Hai ancora il romanzo che ti avevo prestato?', [
        ['Sì, eccolo! Te l’avrei restituito ieri, ma pioveva forte.', 'Non preoccuparti, lo rimetto nello zaino e grazie per averlo tenuto così bene.', 'Quando glielo avrebbe restituito Marco?', 'Ieri.', 'La settimana prossima.'],
        ['L’ho lasciato a casa, te lo porto domani in ufficio.', 'Va benissimo, se me lo porti prima di pranzo riesco a prestarlo a Giulia.', 'A chi vuole prestare il libro dopo?', 'A Giulia.', 'Al direttore.']
      ]),
    m('orvieto', 'Orvieto', 'Identifique o prédio certo na praça', [93, 94, 100],
      'Salve! Cercate il palazzo con l’orologio antico?', [
        ['Sì, è quello in cui si trova la mostra fotografica?', 'No, la mostra è nell’edificio di fronte, quello che ha il portone ad arco.', 'Come si riconosce l’edificio della mostra?', 'Ha il portone ad arco.', 'Ha l’orologio antico.'],
        ['Cerchiamo la libreria di cui ci ha parlato l’albergatore.', 'È proprio la bottega accanto al pozzo, con la vetrina piena di mappe.', 'Che cosa c’è nella vetrina della libreria?', 'Molte mappe.', 'Solo giornali sportivi.']
      ]),
    m('gubbio', 'Gubbio', 'Lamente o atraso do passeio guiado', [95, 102, 103],
      'Buongiorno! Siete arrivati tardi per la visita delle dieci?', [
        ['Sì, saremmo arrivati in orario se l’autobus non avesse perso la coincidenza.', 'Non c’è problema, potete unirvi al gruppo delle undici che parte tra dieci minuti.', 'Tra quanto parte il gruppo delle undici?', 'Tra dieci minuti.', 'Tra un’ora.'],
        ['Non sapevamo che la piazza centrale fosse chiusa alle auto.', 'Lo capisco, ma dal parcheggio coperto ci vogliono solo cinque minuti con l’ascensore.', 'Come si sale dal parcheggio coperto?', 'Con l’ascensore.', 'In treno.']
      ]),
    m('pescara', 'Pescara', 'Recupere o guarda-chuva esquecido', [89, 90, 93],
      'Buonasera! È passato a cercare qualcosa che ha dimenticato ieri?', [
        ['Sì, un ombrello pieghevole che ho lasciato vicino alla porta.', 'Eccolo qui dietro il bancone: me lo aveva consegnato il cameriere.', 'Chi aveva trovato l’ombrello?', 'Il cameriere.', 'Un cliente.'],
        ['Cerco la sciarpa grigia che avevo appoggiato sulla sedia.', 'L’abbiamo piegata in una busta pulita, gliela porto subito.', 'Dove hanno messo la sciarpa?', 'In una busta pulita.', 'Sull’appendiabiti fuori.']
      ]),
    m('laquila', 'L’Aquila', 'Escolha a sala de leitura silenciosa', [83, 84, 94],
      'Buongiorno! Cerca un tavolo con prese elettriche per il computer?', [
        ['Sì, ci si può collegare senza password nella sala studio?', 'Lì ci sono le prese lungo tutta la parete e la rete è aperta a tutti.', 'Dove sono le prese elettriche nella sala studio?', 'Lungo tutta la parete.', 'Solo al centro della stanza.'],
        ['Preferisco la saletta in cui non si usano i telefoni.', 'Salga al primo piano: è la stanza luminosa che dà sul giardino.', 'Dove dà la saletta silenziosa?', 'Sul giardino.', 'Sulla piazza del mercato.']
      ]),
    m('matera', 'Matera', 'Explore as casas escavadas na rocha', [84, 93, 94],
      'Salve! Vuole vedere come erano organizzati gli ambienti scavati nel tufo?', [
        ['Sì, che cos’è la stanza in cui c’è la grande cisterna?', 'Serviva a raccogliere l’acqua piovana per tutto il vicinato.', 'A che cosa serviva la grande cisterna?', 'A raccogliere l’acqua piovana.', 'A conservare il grano.'],
        ['C’è un punto panoramico facile da raggiungere da qui?', 'Ci si arriva in cinque minuti seguendo la stradina lastricata verso il belvedere.', 'In quanto tempo si arriva al belvedere?', 'In cinque minuti.', 'In quaranta minuti.']
      ]),
    m('alberobello', 'Alberobello', 'Hospede-se numa casa tradicional', [86, 93, 95],
      'Benvenuti! È la prima volta che dormite in un trullo originale?', [
        ['Sì, avremmo voluto prenotarne uno già l’anno scorso.', 'Quest’anno avete trovato il periodo migliore: le pietre spesse tengono la casa fresca.', 'Che vantaggio danno le pietre spesse?', 'Tengono la casa fresca.', 'Lasciano entrare il vento.'],
        ['Sì, qual è la finestra da cui entra più luce la mattina?', 'Quella che dà sul piccolo orto di ulivi dietro la cucina.', 'Che cosa c’è dietro la cucina?', 'Un piccolo orto di ulivi.', 'Una strada trafficata.']
      ]),
    m('ostuni', 'Ostuni', 'Encontre o terraço indicado pelo amigo', [90, 93, 94],
      'Buonasera! Cercate il locale di cui vi aveva parlato il vostro amico?', [
        ['Sì, ci ha detto che la terrazza è sui tetti bianchi.', 'Siete nel vicolo giusto: salite la scala di pietra e gliela mostro subito.', 'Come si raggiunge la terrazza?', 'Salendo la scala di pietra.', 'Attraversando il garage.'],
        ['Vorremmo solo bere qualcosa di fresco all’aperto.', 'Vi porto due bicchieri di succo d’arancia appena spremuto e qualche mandorla.', 'Che cosa accompagna il succo d’arancia?', 'Qualche mandorla.', 'Un piatto di pasta.']
      ]),
    m('otranto', 'Otranto', 'Planeje o roteiro caso não tivesse chovido', [95, 115, 116],
      'Buongiorno! Alla fine siete rimasti in centro per il temporale?', [
        ['Sì, se non avesse piovuto avremmo noleggiato le barche per la baia.', 'Avete fatto bene comunque: intanto avete visitato la cattedrale con il pavimento a mosaico.', 'Che cosa hanno visitato intanto?', 'La cattedrale con il mosaico.', 'Lo stadio comunale.'],
        ['Saremmo andati al faro, ma le strade erano bagnate.', 'Nel pomeriggio tornerà il sereno, così potrete farvi una bella passeggiata sul lungomare.', 'Quando tornerà il sereno?', 'Nel pomeriggio.', 'Tra tre giorni.']
      ]),
    m('tropea', 'Tropea', 'Aprenda os costumes da mesa local', [96, 97, 99],
      'Buonasera! È la prima volta che prova le cipolle rosse dolci della zona?', [
        ['Sì, come si preparano di solito qui?', 'Si tagliano sottili in insalata con i pomodori oppure si cuociono sulla brace.', 'Come si preparano in insalata?', 'Tagliate sottili con i pomodori.', 'Bollite con il latte.'],
        ['Vorrei portarle a casa in aereo: si possono tenere fuori dal frigo?', 'Si conservano benissimo in un luogo asciutto e ventilato per molte settimane.', 'Come vanno conservate le cipolle?', 'In un luogo asciutto e ventilato.', 'Nel congelatore.']
      ]),
    m('cefalu', 'Cefalù', 'Descubra o tempo de caminhada até a rocha', [102, 103, 105],
      'Salve! Sapete già da dove parte il sentiero per salire sulla Rocca?', [
        ['No, conosce l’orario dell’ultimo ingresso?', 'So che chiudono i cancelli alle cinque del pomeriggio, quindi conviene partire ora.', 'A che ora chiudono i cancelli della Rocca?', 'Alle cinque del pomeriggio.', 'A mezzogiorno.'],
        ['Quanto ci vuole ad arrivare in cima con passo normale?', 'Ci vogliono circa quarantacinque minuti, ma con il caldo è meglio portare acqua.', 'Quanto tempo ci vuole per salire?', 'Circa quarantacinque minuti.', 'Cinque minuti.']
      ]),
    m('ragusa', 'Ragusa', 'Peça sugestões de quem conhece o bairro', [102, 104, 109],
      'Buongiorno! Conosce già i giardini pubblici nella parte bassa della città?', [
        ['No, sa dirmi se sono aperti anche la sera?', 'Sì, d’estate restano illuminati fino alle undici e sono molto tranquilli.', 'Fino a che ora restano illuminati d’estate?', 'Fino alle undici di sera.', 'Fino alle sei del pomeriggio.'],
        ['Ho sentito parlare di una pasticceria storica vicino alla piazza.', 'La conosco benissimo: chieda della signora Elena, le racconterà la ricetta antica.', 'Chi conosce la ricetta antica?', 'La signora Elena.', 'Il postino.']
      ]),
    m('noto', 'Noto', 'Combine o horário com dúvida educada', [105, 109, 110],
      'Salve! Pensa che il concerto nella corte cominci puntuale stasera?', [
        ['Spero che cominci alle nove, così riesco a cenare prima.', 'Di solito aspettano che arrivi tutto il pubblico, verso le nove e dieci.', 'Verso che ora comincia di solito?', 'Verso le nove e dieci.', 'Alle sette in punto.'],
        ['Crede che sia necessario prenotare i posti davanti?', 'Conviene che Lei passi alle otto a ritirare il biglietto gratuito all’ingresso.', 'Quanto costa il biglietto per la corte?', 'È gratuito.', 'Costa trenta euro.']
      ]),
    m('tivoli', 'Tivoli', 'Verifique como funcionam as fontes do parque', [96, 98, 100],
      'Buongiorno! Vi siete informati sull’orario della fontana musicale?', [
        ['No, come si è svolto il concerto d’acqua stamattina?', 'Si è sentito alle dieci e mezza in tutto il giardino inferiore e dura dieci minuti.', 'Quanto dura il concerto d’acqua?', 'Dieci minuti.', 'Un’ora intera.'],
        ['Si può camminare su tutti i viali alberati del parco?', 'Sì, tranne sulla terrazza laterale che è in manutenzione fino a venerdì.', 'Quale zona è in manutenzione fino a venerdì?', 'La terrazza laterale.', 'L’ingresso principale.']
      ]),
    m('viterbo', 'Viterbo', 'Cheque as regras das águas termais', [97, 99, 101],
      'Buongiorno! Ha già portato accappatoio e ciabatte per le vasche?', [
        ['Sì, dove ci si cambia prima di entrare in acqua?', 'Negli spogliatoi dietro la reception; troverà gli armadietti con la chiave al polso.', 'Dove sono gli spogliatoi?', 'Dietro la reception.', 'Accanto alla fermata dell’autobus.'],
        ['Fino a che ora si può restare nelle vasche calde?', 'Si può uscire fino alle dieci di sera, ma l’ultimo ingresso è alle nove.', 'Qual è l’orario dell’ultimo ingresso?', 'Alle nove di sera.', 'Alle dieci di sera.']
      ]),
    m('caserta', 'Caserta', 'Calcule o tempo para cruzar os jardins', [100, 101, 103],
      'Salve! Volete attraversare tutto il parco fino alla cascata?', [
        ['Sì, quanto tempo ci mettiamo andando a piedi?', 'Andando a passo sostenuto ci vogliono cinquanta minuti solo all’andata.', 'Quanto tempo ci vuole a piedi solo all’andata?', 'Cinquanta minuti.', 'Dieci minuti.'],
        ['Preferiamo prendere la navetta interna per risparmiare energie.', 'La navetta parte davanti al cortile e vi lascia proprio ai piedi della cascata.', 'Dove lascia i passeggeri la navetta?', 'Ai piedi della cascata.', 'Fuori dal centro storico.']
      ]),
    m('positano', 'Positano', 'Agradeça uma dica que funcionou ontem', [105, 106, 107],
      'Buongiorno! Vi è piaciuta la trattoria sulla terrazza che vi ho consigliato?', [
        ['Moltissimo! Sono contento che ci abbia suggerito di prenotare presto.', 'Mi fa piacere! Temevo che non ci fosse più posto dopo le otto di sera.', 'Che cosa temeva il consigliere?', 'Che non ci fosse più posto dopo le otto.', 'Che il ristorante fosse chiuso il sabato.'],
        ['Sì, peccato che ieri fosse finito il dolce al limone.', 'Allora tornate oggi pomeriggio per merenda: ne hanno preparato uno intero.', 'Che cosa hanno preparato oggi pomeriggio?', 'Un dolce intero al limone.', 'Una pizza ai funghi.']
      ]),
    m('ischia', 'Ischia', 'Reaja a uma mudança de horário no porto', [106, 108, 110],
      'Attenzione! La nave delle tre è stata spostata alle tre e mezza.', [
        ['Non pensavo che partisse così tardi per il vento.', 'È solo un ritardo di trenta minuti dovuto al mare mosso nel canale.', 'Qual è il motivo del ritardo?', 'Il mare mosso nel canale.', 'Un guasto alla biglietteria.'],
        ['Credevo che potessimo cambiare il biglietto per l’altra compagnia.', 'Purtroppo ogni biglietto vale soltanto sulla propria imbarcazione.', 'Su quale barca vale il biglietto?', 'Solo sulla propria imbarcazione.', 'Su tutte le navi del porto.']
      ]),
    m('chioggia', 'Chioggia', 'Converse sobre a pesca da manhã', [96, 98, 104],
      'Buongiorno! Avete visto arrivare le barche al mercato stamattina?', [
        ['Sì, ci hanno raccontato che escono prima dell’alba.', 'È vero: i pescatori partono alle quattro e vendono tutto alle sette.', 'A che ora vendono il pesce al mercato?', 'Alle sette.', 'Alle quattro del pomeriggio.'],
        ['No, ma vorrei parlare con qualcuno che cucina i piatti tipici.', 'Allora chieda al ristorante sul ponte: dicono sempre quale pesce è arrivato in giornata.', 'Dove suggerisce di chiedere per il pesce del giorno?', 'Al ristorante sul ponte.', 'Alla farmacia della piazza.']
      ]),
    m('monza', 'Monza', 'Visite o parque no fim de semana', [100, 101, 105],
      'Salve! Cercate il viale che porta alla Villa Reale?', [
        ['Sì, pensiamo che il roseto sia già fiorito in questo periodo.', 'Infatti è nel momento più bello, tra maggio e giugno l’ingresso è libero.', 'Quando è libero l’ingresso al roseto?', 'Tra maggio e giugno.', 'Solo a dicembre.'],
        ['Vogliamo fare un picnic sul prato vicino ai mulini.', 'Ricordatevi di usare i tavoli di legno lungo il fiume per lasciare l’erba pulita.', 'Dove conviene mangiare lungo il fiume?', 'Ai tavoli di legno.', 'Sulla pista ciclabile.']
      ]),
    m('stresa', 'Stresa', 'Expresse preferência sobre o passeio às ilhas', [105, 109, 110],
      'Buongiorno! Preferisce visitare prima l’Isola Bella o l’Isola dei Pescatori?', [
        ['Vorrei che iniziassimo dall’Isola Bella per vedere i giardini.', 'Perfetto, così evitiamo le comitive che arrivano dopo mezzogiorno.', 'Che cosa evitano iniziando dall’Isola Bella?', 'Le comitive dopo mezzogiorno.', 'La chiusura dei battelli.'],
        ['Spero che ci sia tempo anche per pranzare sull’Isola dei Pescatori.', 'Certamente: avremo due ore libere tra le dodici e mezza e le due e mezza.', 'Quanto tempo libero avranno sull’Isola dei Pescatori?', 'Due ore.', 'Quaranta minuti.']
      ]),
    m('piacenza', 'Piacenza', 'Confirme uma reserva incerta de jantar', [105, 106, 109],
      'Pronto, Trattoria del Corso! Come posso aiutarla?', [
        ['Chiamo per sapere se avete ricevuto la nostra prenotazione per stasera.', 'Sì, temevo che foste in sei, invece vedo segnati quattro posti alle otto.', 'Per quante persone è segnata la prenotazione?', 'Per quattro persone.', 'Per sei persone.'],
        ['Credevo che aveste anche un giardino esterno coperto.', 'Abbiamo una veranda riscaldata sul retro; se preferite vi sposto subito lì.', 'Dove si trova la veranda riscaldata?', 'Sul retro.', 'Al secondo piano.']
      ]),
    m('fermo', 'Fermo', 'Pergunte como se chega ao mirante histórico', [97, 102, 103],
      'Buongiorno! Sa come si arriva alla terrazza panoramica sopra la piazza?', [
        ['No, ci vuole molto da questa via?', 'Si passa sotto il portico del teatro e ci vogliono cinque minuti in salita.', 'Sotto che cosa si passa per salire?', 'Sotto il portico del teatro.', 'Sotto il ponte della ferrovia.'],
        ['Conosce un bar aperto con vista sulle colline?', 'Sì, quello all’angolo della piazza serve granite fresche fino al tramonto.', 'Fino a quando serve granite il bar all’angolo?', 'Fino al tramonto.', 'Solo fino a mezzogiorno.']
      ]),
    m('brindisi', 'Brindisi', 'Diferencie certeza e hipótese na conversa', [111, 112, 113],
      'Ciao! Sai se il museo marittimo è aperto oggi pomeriggio?', [
        ['Sono sicuro che è aperto perché ho visto l’orario sulla porta.', 'Benissimo, allora andiamoci subito prima che arrivi il gruppo scolastico.', 'Perché è sicuro che il museo sia aperto?', 'Ha visto l’orario sulla porta.', 'Glielo ha detto un tassista.'],
        ['Non sono certo che sia aperto di lunedì pomeriggio.', 'Se dovesse essere chiuso, possiamo passeggiare lungo il lungomare fino al castello.', 'Che cosa faranno se il museo sarà chiuso?', 'Passeggeranno sul lungomare fino al castello.', 'Torneranno subito in albergo.']
      ]),
    m('taranto', 'Taranto', 'Avalie um plano alternativo para a tarde', [113, 114, 116],
      'Salve! Che programmi avete se oggi soffia vento forte sul ponte?', [
        ['Se il vento aumenta, visiteremo il museo archeologico.', 'Ottima scelta: dentro le sale troverete la collezione di ori antichi.', 'Che cosa vedranno nel museo archeologico?', 'La collezione di ori antichi.', 'Una mostra di auto d’epoca.'],
        ['Se avessimo portato le giacche a vento, saremmo usciti sul molo.', 'Al negozio qui davanti vendono mantelline leggere e comode per la brezza.', 'Che cosa vendono nel negozio davanti?', 'Mantelline leggere.', 'Ombrelli da spiaggia.']
      ]),
    m('benevento', 'Benevento', 'Reflita sobre um passeio perdido', [115, 116, 126],
      'Ciao! Siete riusciti a vedere l’Arco di Traiano con la luce del mattino?', [
        ['Purtroppo no: se ci fossimo svegliati prima, avremmo fatto foto migliori.', 'Non importa, anche nel tardo pomeriggio la pietra prende un bel colore caldo.', 'Quando la pietra prende un bel colore caldo?', 'Nel tardo pomeriggio.', 'A mezzanotte.'],
        ['Sì, benché la strada fosse in salita, siamo arrivati in anticipo.', 'Bravi! Adesso potete godervi un caffè tranquillo vicino al teatro romano.', 'Dove possono prendere un caffè adesso?', 'Vicino al teatro romano.', 'In autostrada.']
      ]),
    m('forli', 'Forlì', 'Entenda o aviso de restauração do teatro', [117, 118, 119],
      'Buongiorno! Ha letto il cartello davanti all’ingresso del teatro?', [
        ['Sì, dice che la facciata viene restaurata in questo mese.', 'Esatto, però gli spettacoli serali si tengono regolarmente passando dall’ingresso laterale.', 'Da dove si entra per gli spettacoli serali?', 'Dall’ingresso laterale.', 'Dalla facciata principale.'],
        ['Non sapevo che il vecchio ingresso fosse stato chiuso.', 'È stato chiuso lunedì mattina per montare i ponteggi di legno.', 'Quando è stato chiuso il vecchio ingresso?', 'Lunedì mattina.', 'Domenica sera.']
      ]),
    m('faenza', 'Faenza', 'Repasse o recado da professora de cerâmica', [120, 121, 126],
      'Ciao! Che cosa ti ha detto l’insegnante riguardo ai vasi dipinti ieri?', [
        ['Mi ha detto che li avrebbe messi nel forno oggi pomeriggio.', 'Perfetto, quindi potremo ritirarli domani mattina una volta raffreddati.', 'Quando potranno ritirare i vasi?', 'Domani mattina.', 'Stasera prima di cena.'],
        ['Ha spiegato che bisognava aspettare un giorno prima di passarci lo smalto.', 'Ha ragione, altrimenti il colore non si fissa bene sulla ceramica.', 'Perché bisognava aspettare un giorno?', 'Perché altrimenti il colore non si fissa bene.', 'Perché il forno era rotto.']
      ]),
    m('prato', 'Prato', 'Resuma a história do museu têxtil', [122, 124, 125],
      'Salve! Le è piaciuta la sezione dedicata ai tessuti medievali?', [
        ['Sì, ho letto che gli artigiani fondarono la gilda nel Duecento.', 'Proprio così; osservando i telai esposti si capisce subito quanta cura ci mettessero.', 'In quale secolo fondarono la gilda?', 'Nel Duecento.', 'Nel Novecento.'],
        ['Molto interessante vedere le stoffe recuperate dall’antico archivio.', 'Lavorando sui campioni originali, i ricercatori hanno ricostruito persino i colori naturali.', 'Che cosa hanno ricostruito i ricercatori?', 'I colori naturali.', 'Il tetto della fabbrica.']
      ]),
    m('volterra', 'Volterra', 'Aceite uma condição na oficina de alabastro', [126, 127, 128],
      'Buongiorno! Vuole provare a lavorare un piccolo pezzo di alabastro?', [
        ['Sì, purché non serva esperienza precedente.', 'Nessun problema: affinché il lavoro sia sicuro, indosserà grembiule e occhiali protettivi.', 'Che cosa indosserà per sicurezza?', 'Grembiule e occhiali protettivi.', 'Guanti di lana e cappello.'],
        ['Volentieri, ma ho paura di fare un pasticcio con lo scalpello.', 'Non si preoccupi: l’importante è andare piano, poi verrà fuori un bel fermacarte.', 'Che cosa verrà fuori dal laboratorio?', 'Un fermacarte.', 'Una tazza da caffè.']
      ]),
    m('spello', 'Spello', 'Supere um contratempo na caminhada', [128, 129, 130],
      'Ciao! Ce l’avete fatta a trovare il vicolo fiorito senza perdervi?', [
        ['Alla fine ce l’abbiamo fatta, anche se abbiamo sbagliato strada due volte.', 'L’importante è cavarsela con il sorriso! Qui i vicoli si assomigliano tutti.', 'Quante volte hanno sbagliato strada?', 'Due volte.', 'Mai.'],
        ['Ci siamo fermati a riposare perché ce la stavamo prendendo con calma.', 'Avete fatto bene: è inutile andarsene di fretta quando il paese è così silenzioso.', 'Perché si sono fermati a riposare?', 'Se la stavano prendendo con calma.', 'Avevano perso lo zaino.']
      ]),
    m('gaeta', 'Gaeta', 'Adapte o tratamento entre amigos e desconhecidos', [131, 132, 143],
      'Buongiorno! Posso darle del tu o preferisce che parliamo con il Lei?', [
        ['Qui al mare parliamoci pure del tu, così è più naturale.', 'D’accordo, allora dimmi subito se ti va di assaggiare la tiella calda.', 'Come decidono di parlarsi?', 'Con il tu.', 'Con il Lei formale.'],
        ['Preferisco il Lei per questa riunione con i colleghi nuovi.', 'Certamente, Le porto subito la cartellina con il programma della giornata.', 'Che cosa porta al cliente con il programma?', 'La cartellina.', 'Il menù della cena.']
      ]),
    m('vasto', 'Vasto', 'Evite falsos amigos ao fazer compras', [132, 141, 143],
      'Buongiorno! Che cosa stava cercando tra gli scaffali del negozio?', [
        ['Cercavo del burro fresco da spalmare sul pane.', 'Lo trova nel banco frigo in fondo, accanto ai formaggi morbidi.', 'Dove si trova il burro fresco?', 'Nel banco frigo in fondo.', 'Nel reparto frutta.'],
        ['Volevo sapere se avete altri formati di pasta in magazzino.', 'Guardo subito nel deposito sul retro: dovrebbe esserci una scatola nuova.', 'Che cosa significa «magazzino» in questo caso?', 'Il deposito delle merci.', 'Una rivista illustrata.']
      ]),
    m('carrara', 'Carrara', 'Participe de uma entrevista de estágio', [135, 136, 137],
      'Buongiorno e benvenuto! Si accomodi pure per il nostro colloquio.', [
        ['Grazie, ho portato una copia del mio curriculum aggiornato.', 'Perfetto, ci racconti intanto qual è stata la sua esperienza più formativa in squadra.', 'Che cosa chiede l’intervistatore?', 'L’esperienza più formativa in squadra.', 'Il piatto preferito del candidato.'],
        ['Grazie, vorrei sapere quali sono gli orari dell’ufficio.', 'Lavoriamo dalle nove alle diciotto con un’ora flessibile per il pranzo in mensa.', 'Quanto dura la pausa pranzo?', 'Un’ora flessibile.', 'Quindici minuti.']
      ]),
    m('pistoia', 'Pistoia', 'Visite um apartamento para temporada', [131, 138, 144],
      'Buongiorno! Le mostro volentieri l’appartamento per il mese di luglio.', [
        ['Grazie! Le spese del condominio sono incluse nell’affitto?', 'Sì, condominio e internet sono compresi; resta a parte solo l’aria condizionata.', 'Che cosa resta a parte nell’affitto?', 'Solo l’aria condizionata.', 'Le spese del condominio.'],
        ['Ottimo! Dove si possono lasciare le biciclette la sera?', 'C’è una rastrelliera coperta nel cortile interno, protetta dal cancello.', 'Dove si trova la rastrelliera per le bici?', 'Nel cortile interno.', 'Sul balcone della cucina.']
      ]),
    m('fiumicino', 'Fiumicino', 'Despache a bagagem no balcão do aeroporto', [139, 140, 142],
      'Buongiorno! Passaporto e carta d’imbarco, per favore. Imbarca questa valigia?', [
        ['Sì, la metto in stiva e vorrei un posto vicino al finestrino.', 'Ecco il posto sedici A; il gate chiude venticinque minuti prima del decollo.', 'Quando chiude il gate?', 'Venticinque minuti prima del decollo.', 'Dopo il decollo.'],
        ['No, porto solo questo trolley con me in cabina.', 'Perfetto, controlli solo che i liquidi siano nella bustina trasparente ai controlli.', 'Dove vanno messi i liquidi ai controlli?', 'Nella bustina trasparente.', 'In una scatola di legno.']
      ]),
    m('ivrea', 'Ivrea', 'Compre itens de viagem na farmácia e no mercado', [141, 142, 144],
      'Buongiorno! Posso aiutarla con qualcosa per la gita di domani?', [
        ['Vorrei dei cerotti traspiranti e una crema solare leggera.', 'Ecco la confezione da venti cerotti e la protezione alta resistente all’acqua.', 'Quanti cerotti ci sono nella confezione?', 'Venti.', 'Dieci.'],
        ['Cerco anche una borraccia riutilizzabile al supermercato accanto.', 'La trova proprio all’ingresso, insieme ai sacchetti di tela pieghevoli.', 'Dove si trova la borraccia nel supermercato?', 'All’ingresso.', 'Accanto ai surgelati.']
      ])
  ];
});
