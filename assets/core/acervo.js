/* Chaves permanentes independem da posição da aula no curso. */
(function (raiz, criar) {
  if (typeof module === 'object' && module.exports) module.exports = criar(require('./missoes.js'),require('./fluencia.js'));
  else (raiz.Palacio = raiz.Palacio || {}).acervo = criar(raiz.Palacio.missoes,raiz.Palacio.fluencia);
})(globalThis, function (extras,F) {
  const missoes = [
    { id: 'roma', cidade: 'Roma', titulo: 'Compre uma passagem', aulas: [16, 17, 19],
      fala: 'Buongiorno! Preferisce il diretto o il regionale?',
      opcoes: [
        ['Il diretto, per favore.', 'Parte alle otto e costa trenta euro.', 'Quanto costa il biglietto?', 'Trenta euro.', 'Venti euro.'],
        ['Prendo il regionale.', 'Costa venti euro e parte alle nove e un quarto.', 'A che ora parte il treno?', 'Alle nove e un quarto.', 'Alle otto.']
      ] },
    { id: 'firenze', cidade: 'Firenze', titulo: 'Reserve uma visita', aulas: [18, 19],
      fala: 'Per la visita al museo abbiamo due posti. Quale giorno preferisce?',
      opcoes: [
        ['Vorrei venire sabato.', 'Sabato la visita inizia a mezzogiorno.', 'A che ora comincia la visita?', 'Alle dodici.', 'Alle due.'],
        ['Preferisco domenica.', 'Domenica il museo chiude alle cinque. Arrivi un’ora prima.', 'Quando devo arrivare?', 'Alle quattro.', 'Alle cinque.']
      ] },
    { id: 'bologna', cidade: 'Bologna', titulo: 'Faça um pedido no café', aulas: [16, 17],
      fala: 'Buongiorno! Che cosa prende?',
      opcoes: [
        ['Due caffè, grazie.', 'Ogni caffè costa due euro.', 'Quanto pago in tutto?', 'Quattro euro.', 'Due euro.'],
        ['Un cappuccino, grazie.', 'Sono tre euro. Ha una banconota da dieci?', 'Quanto ricevo di resto se pago con dieci euro?', 'Sette euro.', 'Tre euro.']
      ] },
    { id: 'milano', cidade: 'Milano', titulo: 'Resolva uma troca de plataforma', aulas: [16, 19],
      fala: 'Il treno per Como non parte più dal binario tre. Ha già il biglietto?',
      opcoes: [
        ['Sì, dove devo andare?', 'Attraversi il sottopassaggio e salga al binario sette.', 'Da quale binario parte il treno?', 'Dal sette.', 'Dal tre.'],
        ['No, dove posso comprarlo?', 'La biglietteria è chiusa. Usi la macchina accanto al bar.', 'Dove posso acquistare il biglietto?', 'Alla macchina automatica.', 'In biglietteria.']
      ] },
    { id: 'napoli', cidade: 'Napoli', titulo: 'Escolha um quarto', aulas: [17, 18],
      fala: 'Preferisce una camera con vista sul mare o sul cortile?',
      opcoes: [
        ['Sul mare, grazie.', 'Sono ottanta euro a notte, colazione esclusa.', 'Quanto costano due notti senza colazione?', 'Centosessanta euro.', 'Ottanta euro.'],
        ['Sul cortile, per favore.', 'La camera è libera da venerdì fino a domenica mattina.', 'Quando devo lasciare la camera?', 'Domenica mattina.', 'Lunedì mattina.']
      ] },
    { id: 'torino', cidade: 'Torino', titulo: 'Combine um encontro', aulas: [18, 19],
      fala: 'Quando ci vediamo in piazza Castello?',
      opcoes: [
        ['Ci vediamo martedì?', 'Martedì lavoro. Facciamo il giorno dopo, alla stessa ora?', 'Quale giorno propone?', 'Mercoledì.', 'Lunedì.'],
        ['Sabato alle dieci?', 'Va bene sabato, ma arrivo con un quarto d’ora di ritardo.', 'A che ora arriva?', 'Alle dieci e un quarto.', 'Alle dieci meno un quarto.']
      ] }
  ];
  missoes.push(...extras);
  const praticas=[
    ['biblioteca','Leitura e escuta',F.biblioteca],
    ['historia','História',F.historias],
    ['simulados','Simulado',F.simulados],
    ['personagens','Personagem',F.pessoas]
  ].flatMap(([rota,tipo,itens])=>itens.map(x=>{
    const id=rota+'-'+x.id;
    return {id,href:'#'+id,titulo:tipo+' · '+x.nivel+' · '+(x.titulo||x.nome+' · '+x.meta),assunto:x.papel||'',tipo:rota};
  }));
  const chaves=new Set([...missoes,...praticas].map(x=>x.id));
  const vazio = () => ({ v: 1, favoritos: [], recentes: [], listas: [], concluidas: [] });
  const ids = (xs, limite) => Array.isArray(xs) && xs.length <= limite && new Set(xs).size === xs.length &&
    xs.every(x => typeof x === 'string' && (/^a[1-9]\d{0,6}$/.test(x) || chaves.has(x)));
  const valido = a => !!a && a.v === 1 && ids(a.favoritos, 500) && ids(a.recentes, 30) &&
    ids(a.concluidas, missoes.length) && a.concluidas.every(id => missoes.some(m => m.id === id)) &&
    Array.isArray(a.listas) && a.listas.length <= 20 &&
    a.listas.every(l => l && typeof l.nome === 'string' && l.nome.trim().length > 0 && l.nome.length <= 40 && ids(l.itens, 500));
  function alternar(lista, id) {
    const i = lista.indexOf(id);
    if (i < 0) lista.push(id);
    else lista.splice(i, 1);
  }
  const norm = x => x.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  return { missoes, praticas, vazio, valido, alternar, norm };
});
