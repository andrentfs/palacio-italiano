/* Chaves permanentes independem da posição da aula no curso. */
(function (raiz, criar) {
  if (typeof module === 'object' && module.exports) module.exports = criar();
  else (raiz.Palacio = raiz.Palacio || {}).acervo = criar();
})(globalThis, function () {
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
      ] }
  ];
  const vazio = () => ({ v: 1, favoritos: [], recentes: [], listas: [], concluidas: [] });
  const ids = (xs, limite) => Array.isArray(xs) && xs.length <= limite && new Set(xs).size === xs.length &&
    xs.every(x => typeof x === 'string' && (/^a[1-9]\d{0,6}$/.test(x) || missoes.some(m => m.id === x)));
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
  return { missoes, vazio, valido, alternar, norm };
});
