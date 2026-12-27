/* Palácio do Italiano — portuliano: acha, sem IA, os erros mais comuns de quem fala português (ADR 0035).
   Função pura sobre o texto do aluno (escrito ou reconhecido pela voz). Prefere não avisar a avisar errado:
   só entram palavras que não existem em italiano e estruturas que estão sempre erradas. Não julga se a frase está certa.
   Ficaram de fora de propósito, porque também são italiano: mais (milho), onde (ondas), cedo (eu cedo), preciso (exato),
   carro (carroça), sua, pelo (pelo do corpo), ali (asas), moro (moreno). */
(function (raiz, nome, fabrica) {
  const m = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (raiz.Palacio = raiz.Palacio || {})[nome] = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, 'portuliano', function () {
  // português -> italiano: só palavras que não são italiano
  const PALAVRAS = {
    'não': 'non (ou no, sozinho)', 'sim': 'sì', 'você': 'tu (ou Lei, formal)', 'vocês': 'voi', 'obrigado': 'grazie', 'obrigada': 'grazie', 'também': 'anche', 'tambem': 'anche', 'eu': 'io', 'ele': 'lui', 'ela': 'lei', 'nós': 'noi', 'eles': 'loro', 'elas': 'loro',
    'muito': 'molto', 'muita': 'molta', 'muitos': 'molti', 'muitas': 'molte', 'com': 'con', 'em': 'in', 'um': 'un', 'uma': 'una', 'ou': 'o', 'pra': 'per', 'para': 'per', 'por': 'per (ou da, na voz passiva)', 'são': 'sono', 'estão': 'sono (ou stanno)', 'tenho': 'ho', 'tem': 'ha (ou c’è, para existir)', 'temos': 'abbiamo', 'sou': 'sono', 'estou': 'sono (ou sto)', 'está': 'è (ou sta)', 'vou': 'vado', 'quero': 'voglio (ou vorrei)', 'posso ter': null,
    'fazer': 'fare', 'faço': 'faccio', 'trabalho': 'lavoro', 'trabalhar': 'lavorare', 'trabalha': 'lavora', 'falar': 'parlare', 'falo': 'parlo', 'morar': 'abitare', 'gosto': 'mi piace', 'gostaria': 'vorrei (ou mi piacerebbe)', 'conheço': 'conosco', 'esquecer': 'dimenticare', 'esqueci': 'ho dimenticato', 'ficar': 'restare (ou rimanere)', 'fiquei': 'sono rimasto (ou rimasta)', 'comprar': 'comprare', 'viajar': 'viaggiare', 'estudar': 'studiare', 'estudo': 'studio',
    'hoje': 'oggi', 'ontem': 'ieri', 'amanhã': 'domani', 'manhã': 'mattina', 'noite': 'sera (ou notte)', 'agora': 'adesso (ou ora)', 'depois': 'dopo (ou poi)', 'então': 'allora', 'até': 'fino a', 'nunca': 'mai', 'já': 'già', 'mas': 'ma', 'porque': 'perché', 'quem': 'chi', 'porém': 'però', 'aqui': 'qui', 'isso': 'questo (ou quello)', 'isto': 'questo',
    'bom': 'buono (ou buon)', 'boa': 'buona', 'melhor': 'meglio (ou migliore)', 'pior': 'peggio (ou peggiore)', 'maior': 'più grande (ou maggiore)', 'meu': 'mio', 'minha': 'mia', 'teu': 'tuo', 'seu': 'suo', 'dois': 'due', 'duas': 'due', 'oito': 'otto', 'vinte': 'venti',
    'filho': 'figlio', 'filha': 'figlia', 'irmão': 'fratello', 'irmã': 'sorella', 'mulher': 'donna (ou moglie)', 'homem': 'uomo', 'mãe': 'madre', 'pai': 'padre', 'cidade': 'città', 'rua': 'via (ou strada)', 'casa de banho': null, 'janela': 'finestra', 'cadeira': 'sedia', 'dinheiro': 'soldi (ou denaro)', 'escritório': 'ufficio', 'viagem': 'viaggio', 'coisa': 'cosa', 'coisas': 'cose', 'livro': 'libro', 'escola': 'scuola', 'praia': 'spiaggia', 'leite': 'latte', 'água': 'acqua', 'cerveja': 'birra', 'almoço': 'pranzo', 'jantar': 'cena (ou cenare)', 'cachorro': 'cane', 'ônibus': 'autobus', 'trem': 'treno', 'brasileiro': 'brasiliano', 'brasileira': 'brasiliana', 'brasil': 'Brasile',
    'perche': 'perché', 'piu': 'più', 'cosi': 'così', 'citta': 'città', 'gia': 'già', 'puo': 'può', 'universita': 'università',
  };
  for (const k of Object.keys(PALAVRAS)) if (!PALAVRAS[k]) delete PALAVRAS[k];
  const SEM_ACENTO = new Set(['perche', 'piu', 'cosi', 'citta', 'gia', 'puo', 'universita']);

  const DIAS = 'luned[iì]|marted[iì]|mercoled[iì]|gioved[iì]|venerd[iì]|sabato|domenica';
  const L = 'a-zàèéìíòóùúçãõâêô';
  const INI = `(?<![${L}])`, FIM = `(?![${L}])`;
  const PARENTE = 'padre|madre|fratello|sorella|figlio|figlia|marito|moglie|nonno|nonna|zio|zia|cugino|cugina|cognato|cognata|suocero|suocera';
  const INF = `(?!mare|cuore|fiore|ore|more|sere|bere)[${L}]{2,}(?:are|ere|ire|arsi|ersi|irsi)`;
  // [expressão, sugestão, explicação]. $1 e $2 viram os trechos capturados.
  const REGRAS = [
    ['(?:io )?gosto d[ei]', 'mi piace…', 'Gostar em italiano é mi piace: a coisa é que agrada a mim, sem di.'],
    ['io (?:gusto d(?:i|el|ella|ei|elle)|piaccio (?:il|lo|la|i|gli|le|di))', 'mi piace…', 'Gostar em italiano é mi piace: a coisa é que agrada a mim.'],
    ['(?<!a )me (piace|piacciono|piaceva|piacerebbe|chiamo|sveglio|alzo|vesto|lavo|sento|ricordo|dimentico)', 'mi $1', 'O pronome antes do verbo é mi: mi piace, mi chiamo.'],
    ['(?<!a )te (piace|piacciono|chiami|svegli|alzi|ricordi)', 'ti $1', 'O pronome antes do verbo é ti: ti piace, ti chiami.'],
    [`mi piace di (${INF})`, 'mi piace $1', 'Depois de mi piace, o verbo vai direto, sem di: mi piace leggere.'],
    [`mi piace (?:molto |tanto )?(?:i|gli|le) (?!mie |tue |sue )[${L}]+`, 'mi piacciono…', 'Com nome no plural, o verbo vai para o plural: mi piacciono i libri.'],
    [`mi piacciono ${INF}`, 'mi piace + verbo', 'Com verbo no infinitivo é sempre singular: mi piace viaggiare.'],
    ['(?:ho|hai|ha|abbiamo|avete|hanno) (andat[oaie]|venut[oaie]|arrivat[oaie]|partit[oaie](?! iva)|nat[oaie]|uscit[oa]|tornat[oaie]|entrat[oa]|stat[oaie]|rimast[oaie]|diventat[oaie]|restat[oaie])', 'essere + $1', 'Verbos de movimento e de mudança pedem essere no passado: sono andato, è nata.'],
    ['io sono (?:\\d+|vent[a-z]*|trent[a-z]*|quarant[a-z]*|cinquant[a-z]*|sessant[a-z]*) anni', 'ho … anni', 'Idade vai com avere: ho trent’anni.'],
    ['quanti anni sei', 'quanti anni hai', 'Idade vai com avere: quanti anni hai?'],
    ['(?:sono|sto|sei|stai|è) con (fame|sete|sonno|freddo|caldo|paura|fretta|febbre)', 'avere + $1', 'Essas sensações vão com avere: ho fame, ho sonno.'],
    ['sto (stanc[oa]|malat[oa]|content[oa]|felice|triste|arrabbiat[oa]|occupat[oa]|preoccupat[oa])', 'sono $1', 'Com adjetivo, o italiano usa essere: sono stanco.'],
    ['(?<!non )(?:sono|sei) (bene|male)', 'sto $1 / stai $1', 'Para saúde e ânimo usa-se stare: sto bene.'],
    [`in (${DIAS})`, '$1', 'Com dias da semana não vai in: lunedì, il lunedì (toda segunda).'],
    ['no (?:luned[iì]|sabato|bar|centro|lavoro|mare|cinema|ristorante)', 'il… / al… / nel…', '«No» em italiano é só a resposta negativa. A preposição com artigo é al, nel ou sul.'],
    [`(vado|vai|va|andiamo|andate|vanno) (${INF})`, '$1 a $2', 'Entre andare e outro verbo vai a: vado a mangiare.'],
    ['vado in (roma|milano|napoli|firenze|venezia|torino|bologna|palermo)', 'vado a $1', 'Cidade vai com a: vado a Roma.'],
    ['(?:abito|vivo|sono|lavoro|studio) in (roma|milano|napoli|firenze|venezia|torino|bologna|palermo)', 'a $1', 'Cidade vai com a: abito a Milano.'],
    ['(?:vado|abito|vivo|sono|lavoro|torno) a (italia|francia|spagna|germania|inghilterra|argentina)', 'in $1', 'País vai com in: vado in Italia.'],
    ['di (il|lo|la|i|gli|le)(?= [' + L + '])', 'del, dello, della, dei, degli, delle', 'Di + artigo viram uma palavra só: del, dello, della…'],
    ['a (il|lo|i|gli|le)(?= [' + L + '])', 'al, allo, ai, agli, alle', 'A + artigo viram uma palavra só: al, allo, alla…'],
    ['in (il|lo|la|i|gli|le)(?= [' + L + '])', 'nel, nello, nella, nei, negli, nelle', 'In + artigo viram uma palavra só: nel, nello, nella…'],
    ['da (il|lo|la|i|gli|le)(?= [' + L + '])', 'dal, dallo, dalla, dai, dagli, dalle', 'Da + artigo viram uma palavra só: dal, dallo, dalla…'],
    ['su (il|lo|la|i|gli|le)(?= [' + L + '])', 'sul, sullo, sulla, sui, sugli, sulle', 'Su + artigo viram uma palavra só: sul, sullo, sulla…'],
    [`(?:il|la) ((?:mio|mia|tuo|tua|suo|sua|nostro|nostra|vostro|vostra) (?:${PARENTE}))(?! (?:maggior|minor|più|preferit|car[oa]|grande|piccol))`, '$1', 'Com um parente no singular, o possessivo vai sem artigo: mio padre, tua sorella.'],
    ['(?:la|una|questa) (viaggio|messaggio|paesaggio|garage|colore|dolore|ponte|fiore|albero|naso)', 'il $1 / un $1', 'Esta palavra é masculina em italiano.'],
    ['(?:il|un|questo) (domenica|colazione|estate|arte|sedia|sera|scelta|macchina)', 'la $1 / una $1', 'Esta palavra é feminina em italiano.'],
    ['la gente (?:sono|hanno|parlano|vanno|fanno|pensano|vogliono|dicono|vivono|lavorano)', 'la gente + singular', 'Gente é singular: la gente parla, la gente è.'],
    ['molto (cose|persone|volte|case|ore)', 'molte $1', 'Antes de nome, molto concorda: molte persone.'],
    ['molto (amici|libri|anni|soldi|giorni|problemi|turisti|studenti)', 'molti $1', 'Antes de nome, molto concorda: molti amici.'],
    ['molto (gente|acqua|fame|fretta|paura)', 'molta $1', 'Antes de nome, molto concorda: molta gente.'],
    ['molt[aie] (bell[oaei]|buon[oaei]|grand[ei]|piccol[oaei]|car[oaei]|stanc[oa]|interessant[ei]|important[ei]|difficil[ei]|facil[ei])', 'molto $1', 'Antes de adjetivo, molto não muda: molto bella.'],
    ['più (?:miglior[ei]|meglio)', 'migliore / meglio', 'Migliore e meglio já são comparativos: não levam più.'],
    ['più (?:peggior[ei]|peggio)', 'peggiore / peggio', 'Peggiore e peggio já são comparativos: não levam più.'],
    ['è le (?:due|tre|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici)', 'sono le…', 'Só l’una, mezzogiorno e mezzanotte vão no singular: sono le due.'],
    ['sono l[’\'](?:una|1)', 'è l’una', 'Com l’una o verbo é singular.'],
    ['penso in (te|lui|lei|voi|loro|questo(?! modo)|quello)', 'penso a $1', 'Pensar em alguém é pensare a: penso a te.'],
    [`devo d[ie] (${INF})`, 'devo $1', 'Depois de dovere, o verbo vai direto: devo partire.'],
    [`ho che (${INF})`, 'devo $1', '«Ter que» em italiano é dovere: devo lavorare.'],
    [`preciso (?:di |de )?(${INF})`, 'devo $1 / ho bisogno di $1', 'Preciso em italiano quer dizer exato. Para «precisar»: devo, ou ho bisogno di.'],
    [`ho bisogno (un|una|il|la|lo|${INF})`, 'ho bisogno di $1', 'Aver bisogno pede di: ho bisogno di aiuto.'],
    ['prend[oi] (?:la |una )?doccia', 'faccio la doccia', 'Tomar banho é fare la doccia.'],
    ['(?:assisto|assistere|assistito) (?:a )?(?:un|una|il|lo|la) (?:film|serie|video|partita)', 'guardo / ho guardato…', 'Assistir a um filme é guardare un film.'],
    ['caffè (?:di|della) mattina', 'la colazione', 'Café da manhã é la colazione; tomar café da manhã é fare colazione.'],
    ['(?<!so |sa |sai |sapere |sapevo |chiedo |chiede |chiesto |domando |domandavo |capisco |capire )se (?:io |tu )?(?:avrei|sarei|potrei|farei|andrei|vorrei|avresti|saresti|avrebbe|sarebbe|potrebbe)', 'se avessi, se fossi…', 'Depois de se (condição) não vai condicional: se avessi tempo, viaggerei.'],
    ['(?:voglio|vorrei|spero) che (?:tu |lui |lei |Lei )?(?:è|sei|hai|ha|vieni|viene|vai|va|fai|fa|puoi|può|parli tu)', 'che + congiuntivo', 'Depois de voglio che e spero che vai congiuntivo: spero che tu venga.'],
    ['qual[’\']è', 'qual è', 'Qual è se escreve sem apóstrofo.'],
    ['un pò', 'un po’', 'Un po’ leva apóstrofo, não acento: é a forma curta de poco.'],
    ['un[’\'](amico|uomo|anno|albero|albergo|esempio|errore|ufficio|italiano|altro)', 'un $1', 'Antes de masculino, un vai sem apóstrofo. Só o feminino leva: un’amica.'],
    ['c[’\']e', 'c’è', 'Falta o acento: c’è.'],
  ].map(([re, sug, exp]) => [new RegExp(INI + '(?:' + re + ')' + FIM, 'giu'), sug, exp]);
  const PAL_RE = new RegExp(INI + '(' + Object.keys(PALAVRAS).sort((a, b) => b.length - a.length).join('|') + ')' + `(?![${L}’'])`, 'giu');   // com’è e c’è são italiano: com apóstrofo não vale

  /** Avisos na ordem do texto: [{ i, trecho, sugestao, explica }]. No máximo `limite`; cada tipo aparece uma vez. */
  function verificar(texto, limite = 6) {
    const t = String(texto || '').normalize('NFC').replace(/[‘ʼ]/g, '’').replace(/\s+/g, ' ');
    const out = [], vistos = new Set();
    for (const [re, sug, explica] of REGRAS) {
      re.lastIndex = 0;
      const m = re.exec(t);
      if (m) out.push({ i: m.index, trecho: m[0].trim(), sugestao: sug.replace(/\$1/g, (m[1] || '').toLowerCase()).replace(/\$2/g, (m[2] || '').toLowerCase()), explica });
    }
    PAL_RE.lastIndex = 0;
    for (let m; (m = PAL_RE.exec(t));) {
      const k = m[1].toLowerCase();
      if (m[1] === 'SIM' || vistos.has(k)) continue;
      vistos.add(k);
      if (out.some(o => m.index >= o.i && m.index < o.i + o.trecho.length)) continue;
      out.push({ i: m.index, trecho: m[1], sugestao: PALAVRAS[k], explica: SEM_ACENTO.has(k) ? 'Falta o acento.' : 'Esta palavra é do português.' });
    }
    return out.sort((a, b) => a.i - b.i).slice(0, limite);
  }
  return { verificar, REGRAS, PALAVRAS };
});
