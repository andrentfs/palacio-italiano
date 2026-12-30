(function(root, criar) {
  if (typeof module==='object' && module.exports) module.exports=criar();
  else root.Palacio.bolso=criar();
})(globalThis,function(){
  const guia=[
    ['Transporte',[
      ['Vorrei un biglietto di sola andata per Roma.','Queria uma passagem só de ida para Roma.'],
      ['Da quale binario parte il treno?','De qual plataforma sai o trem?'],
      ['Dove devo convalidare il biglietto?','Onde devo validar a passagem?'],
      ['Questa è la fermata per il centro?','Este é o ponto para o centro?']]],
    ['Hospedagem',[
      ['Ho una prenotazione a nome di Silva.','Tenho uma reserva em nome de Silva.'],
      ['La colazione è inclusa?','O café da manhã está incluído?'],
      ['Posso lasciare qui i bagagli?','Posso deixar a bagagem aqui?'],
      ['A che ora devo lasciare la camera?','A que horas devo desocupar o quarto?']]],
    ['Restaurante',[
      ['Avete un tavolo per due?','Vocês têm uma mesa para duas pessoas?'],
      ['Questo piatto contiene latte?','Este prato contém leite?'],
      ['Vorrei dell’acqua naturale, per favore.','Queria água sem gás, por favor.'],
      ['Ci porta il conto, per favore?','Pode trazer a conta, por favor?']]],
    ['Na rua',[
      ['Come si arriva in piazza a piedi?','Como se chega à praça a pé?'],
      ['Può indicarmelo sulla mappa?','Pode me mostrar no mapa?'],
      ['Quanto dista la stazione?','A que distância fica a estação?'],
      ['Può parlare più lentamente?','Pode falar mais devagar?']]],
    ['Imprevistos',[
      ['Ho perso il passaporto.','Perdi o passaporte.'],
      ['Mi serve un medico.','Preciso de um médico.'],
      ['Dov’è la farmacia più vicina?','Onde fica a farmácia mais próxima?'],
      ['Può chiamare un’ambulanza?','Pode chamar uma ambulância?']]],
    ['Compras',[
      ['Quanto costa questo?','Quanto custa isto?'],
      ['Posso pagare con la carta?','Posso pagar com cartão?'],
      ['Posso provarlo?','Posso experimentar?'],
      ['Mi dà lo scontrino, per favore?','Pode me dar o recibo, por favor?']]]
  ];
  const tipos=['Frase','Regra','Anotação'];
  const vazio=()=>({v:1,notas:[],favoritos:[],erros:[]});
  const texto=(t,max)=>typeof t==='string' && !!t.trim() && t.length<=max;
  const lista=(xs,max,ok)=>Array.isArray(xs)&&xs.length<=max&&new Set(xs).size===xs.length&&xs.every(ok);
  function valido(b) {
    return !!b && b.v===1 && lista(b.favoritos,100,t=>guia.some(([,pares])=>pares.some(([it])=>it===t))) &&
      lista(b.erros,100,t=>texto(t,1000)) && Array.isArray(b.notas) && b.notas.length<=500 &&
      b.notas.every(n=>n && tipos.includes(n.tipo) && texto(n.texto,1500) &&
        typeof n.dia==='string' && /^\d{4}-\d\d-\d\d$/.test(n.dia) && Number.isFinite(Date.parse(n.dia)) &&
        new Date(n.dia).toISOString().slice(0,10)===n.dia);
  }
  const normal=s=>s.normalize('NFC').toLowerCase().replace(/[’‘]/g,"'").replace(/[^\p{L}\d']+/gu,' ').trim();
  function lacuna(s) {
    const palavras=[...s.matchAll(/\p{L}+/gu)];
    const p=palavras.sort((a,b)=>b[0].length-a[0].length)[0];
    return p ? [s.slice(0,p.index)+'____'+s.slice(p.index+p[0].length),p[0]] : [s,s];
  }
  function registrar(b,frase,acerto) {
    b.erros=b.erros.filter(t=>t!==frase);
    if (!acerto) b.erros=[frase,...b.erros].slice(0,100);
  }
  return {guia,tipos,vazio,valido,normal,lacuna,registrar};
});
