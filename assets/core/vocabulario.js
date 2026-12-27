/* Palácio do Italiano — vocabulario: tocar numa palavra, ver a tradução e guardar com a frase em que ela apareceu (ADR 0038).
   Funções puras. O dicionário vem de data/dicionario.json (conteúdo próprio, forma base → tradução). As palavras guardadas
   ficam em `estado.vocab` com um cartão FSRS por palavra, separado dos cartões das aulas: errar uma palavra não mexe na
   agenda de nenhuma aula. A revisão pede a palavra dentro da frase do vídeo, nunca solta. */
(function (raiz, nome, fabrica) {
  const m = fabrica(raiz);
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (raiz.Palacio = raiz.Palacio || {})[nome] = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, 'vocabulario', function (raiz) {
  const dep = n => (typeof module === 'object' && module.exports) ? require(`./${n}.js`) : raiz.Palacio[n];
  const MAX_ITENS = 3000, POR_SESSAO = 12;
  // forma flexionada -> base, quando a regra de sufixo não resolve
  const PARES = txt => txt.trim().split(/\s+/).map(x => x.split(':'));
  const FORMAS = PARES(`poco:po mio:miei tuo:tuoi suo:suoi stesso:stessi spesa:spese permesso:permessi male:mal bene:ben migliore:miglior peggiore:peggior cosa:cos nessuno:nessun ciascuno:ciascun ecco:eccolo,eccola,eccoli,eccole,eccoci,eccomi figurarsi:figuri,figurati cavarsela:cavo salire:sali apparire:appare,appaiono,appaia,apparso
essere:sono,sei,è,siamo,siete,ero,eri,era,eravamo,eravate,erano,fui,fosti,fu,fummo,foste,furono,sia,siate,siano,fossi,fosse,fossimo,fossero,stato,stata,stati,state,sii
avere:aver,ho,hai,ha,abbiamo,avete,hanno,abbia,abbiate,abbiano,ebbi,ebbe,ebbero,abbi
andare:vado,vai,va,vanno,vada,vadano,vattene fare:faccio,fai,fa,facciamo,fanno,fate,faccia,facciate,facciano,facevo,facevi,faceva,facevamo,facevate,facevano,facendo,facessi,facesse,facessimo,facessero,feci,facesti,fece,facemmo,faceste,fecero,fammi,fallo,falla,fammelo
stare:sto,stai,sta,stanno,stia,stiano,stessi,stesse,stessimo,stessero,stetti,stette,stettero,stammi dare:do,dò,dai,dà,danno,dia,diano,dessi,desse,dessero,diedi,diede,diedero,dammi,dammelo,daccelo
dire:dico,dici,dice,diciamo,dite,dicono,dica,diciate,dicano,dicevo,dicevi,diceva,dicevamo,dicevate,dicevano,dicendo,dicessi,dicesse,dicessero,dissi,dicesti,disse,dissero,dimmi,dillo,digli,dimmelo,diglielo venire:vieni,viene,vengono potere:posso,puoi,può,possiamo,possono,possa,possiate,possano
volere:voglio,vuoi,vuole,vogliamo,vogliono,voglia,vogliate,vogliano,volli,volle,vollero dovere:devo,devi,deve,dobbiamo,devono,debba,debbano,debbo,debbono sapere:so,sai,sa,sappiamo,sanno,sappia,sappiate,sappiano,seppi,seppe,seppero
uscire:esco,esci,esce,escono,esca,escano bere:bevo,bevi,beve,beviamo,bevete,bevono,beva,bevano,bevevo,bevevi,beveva,bevevamo,bevevano,bevendo,bevuto,bevessi,bevesse,bevvi,bevve,bevvero tenere:tieni,tiene,tengono sedere:siedo,siedi,siede,siedono,sieda,siedano,siediti
rimanere:rimani,rimane scegliere:scegli,sceglie togliere:togli,toglie cogliere:cogli,coglie morire:muoio,muori,muore,muoiono,muoia,morto,morta,morti,morte piacere:piace,piaci,piacciono,piaccia,piacciano,piaccio,piaciuto,piaciuta,piaciuti,piaciute,piacque,piacquero
proporre:propongo,propone,proponi,proponiamo,propongono,proponeva,proposto,proposta,propose porre:pongo,pone,poni,pongono,posto,pose tradurre:traduco,traduci,traduce,traducono,tradotto,tradotta,tradusse,traduceva produrre:produco,produce,producono,prodotto,produsse condurre:conduco,conduce,conducono,condotto,condusse
nascere:nacqui,nacque,nacquero crescere:crebbi,crebbe,crebbero conoscere:conobbi,conobbe,conobbero cadere:caddi,cadde,caddero rompere:ruppi,ruppe,ruppero vedere:vidi,vide,videro spegnere:spengo,spengono,spenga riuscire:riesco,riesci,riesce,riescono,riesca giocare:gioco,giochi suonare:suono
uomo:uomini uovo:uova dito:dita braccio:braccia paio:paia mano:mani ala:ali bello:bel,bell,bei,begli buono:buon quello:quel,quell,quei,quegli santo:san,sant grande:gran dio:dei ginocchio:ginocchia labbro:labbra ciglio:ciglia centinaio:centinaia migliaio:migliaia lenzuolo:lenzuola`);
  // particípios irregulares (masculino singular): gera as quatro formas
  const PARTICIPIOS = PARES(`introdotto:introdurre concluso:concludere avvenuto:avvenire messo:mettere preso:prendere scritto:scrivere letto:leggere visto:vedere chiesto:chiedere risposto:rispondere deciso:decidere chiuso:chiudere aperto:aprire offerto:offrire fatto:fare detto:dire venuto:venire
corso:correre perso:perdere rotto:rompere rimasto:rimanere scelto:scegliere tolto:togliere vinto:vincere vissuto:vivere nato:nascere accorto:accorgersi convinto:convincere pianto:piangere speso:spendere sceso:scendere acceso:accendere spento:spegnere successo:succedere permesso:permettere promesso:promettere discusso:discutere
coperto:coprire scoperto:scoprire sofferto:soffrire cotto:cuocere mosso:muovere raccolto:raccogliere accolto:accogliere sorriso:sorridere riso:ridere deluso:deludere diviso:dividere espresso:esprimere iscritto:iscrivere descritto:descrivere spinto:spingere dipinto:dipingere corretto:correggere rivolto:rivolgere risolto:risolvere tratto:trarre attratto:attrarre distratto:distrarre difeso:difendere offeso:offendere sospeso:sospendere appeso:appendere cresciuto:crescere conosciuto:conoscere piaciuto:piacere`);
  // passato remoto irregular: radical da 1ª e da 3ª pessoa (misi, mise, misero)
  const REMOTO = PARES(`mis:mettere pres:prendere scriss:scrivere less:leggere chies:chiedere rispos:rispondere decis:decidere chius:chiudere cors:correre pers:perdere rimas:rimanere scels:scegliere tols:togliere vins:vincere viss:vivere pians:piangere spes:spendere sces:scendere acces:accendere spens:spegnere success:succedere permis:permettere promis:promettere venn:venire tenn:tenere vol:volare pos:porre rac:raccontare sorris:sorridere ris:ridere mors:mordere moss:muovere raccols:raccogliere accols:accogliere corress:correggere divis:dividere`).filter(([r]) => !/^(vol|rac)$/.test(r));
  // radicais do futuro e do condicional, e do presente com -g- (vengo, vengano)
  const FUTURO = PARES(`sar:essere avr:avere andr:andare far:fare star:stare dar:dare dir:dire verr:venire potr:potere vorr:volere dovr:dovere sapr:sapere vedr:vedere vivr:vivere cadr:cadere berr:bere terr:tenere rimarr:rimanere usci:uscire porr:porre proporr:proporre tradurr:tradurre produrr:produrre condurr:condurre`).filter(([r]) => r !== 'usci');
  const COM_G = PARES('veng:venire teng:tenere rimang:rimanere salg:salire scelg:scegliere tolg:togliere colg:cogliere raccolg:raccogliere accolg:accogliere mantieng:mantenere mantien:mantenere ottien:ottenere contien:contenere otteng:ottenere manteng:mantenere conteng:contenere diveng:divenire valg:valere');
  const IRREGULARES = Object.freeze((() => {
    const m = {}, poe = (f, b) => { if (!(f in m)) m[f] = b; };                                       // na dúvida vale o primeiro da lista
    for (const [b, fs] of FORMAS) for (const f of fs.split(',')) poe(f, b);
    for (const [f, b] of PARES('far:fare vuol:volere poter:potere maggior:maggiore avviene:avvenire entrambe:entrambi cuoia:cuoio implicita:implicito')) poe(f, b);
    for (const [pp, b] of PARTICIPIOS) for (const v of 'oaie') poe(pp.slice(0, -1) + v, b);
    for (const [r, b] of REMOTO) for (const f of ['i', 'e', 'ero']) poe(r + f, b);
    for (const [r, b] of FUTURO) for (const f of 'ò ai à emo ete anno ei esti ebbe emmo este ebbero'.split(' ')) poe(r + f, b);
    for (const [r, b] of COM_G) for (const f of 'o i e a ono ano iamo iate'.split(' ')) poe(r + f, b);
    return m;
  })());
  // terminações do verbo (sem acento) -> grupos do infinitivo em que elas existem
  const FINS = [
    ['are', 'o i a iamo ate ano avo avi ava avamo avate avano ai asti ammo aste arono ero erai era eremo erete eranno erei eresti erebbe eremmo ereste erebbero ino iate assi asse assimo assero ato ata ati ate ando ante anti'],
    ['ere', 'o i e iamo ete ono evo evi eva evamo evate evano ei esti emmo este erono etti ette ettero ero erai era eremo erete eranno erei eresti erebbe eremmo ereste erebbero a iate ano essi esse essimo essero uto uta uti ute endo ente enti'],
    ['ire', 'o i e iamo ite ono isco isci isce iscono isca iscano ivo ivi iva ivamo ivate ivano ii isti immo iste irono iro irai ira iremo irete iranno irei iresti irebbe iremmo ireste irebbero a iate ano issi isse issimo issero ito ita iti ite endo ente enti'],
  ].flatMap(([inf, fs]) => fs.split(' ').map(f => [f, inf])).sort((a, b) => b[0].length - a[0].length);
  const ADJETIVOS = new Set('libero completo stanco fisso fermo pulito esatto vario'.split(' '));
  const INVARIAVEIS = new Set('entro prego meno verso contro sotto dentro dopo'.split(' '));
  const PRON = '(?:me|te|se|ce|ve|glie)(?:lo|la|li|le|ne)|mi|ti|si|ci|vi|lo|la|li|le|gli|ne';
  const COM_PRONOME = new RegExp(`^(.{1,}?(?:[aei]r|ndo)|.{3,}[aei])(${PRON})$`);

  const limpar = p => String(p).normalize('NFC').toLowerCase();
  const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  /** Quebra a frase em pedaços tocáveis (palavras) e o resto (espaço, pontuação), sem perder nada do texto. */
  function dividir(texto) {
    const r = [], re = /\d[\d\p{L}]*|\p{L}+/gu;      // 1º e 90s ficam inteiros e não são palavra
    let m, fim = 0;
    const t = String(texto);
    while ((m = re.exec(t))) { if (m.index > fim) r.push({ t: t.slice(fim, m.index), palavra: false }); r.push({ t: m[0], palavra: !/^\d/.test(m[0]) }); fim = m.index + m[0].length; }
    if (fim < t.length) r.push({ t: t.slice(fim), palavra: false });
    return r;
  }

  const tem = (dic, k) => Object.prototype.hasOwnProperty.call(dic, k);
  /** Infinitivos possíveis de um radical: desfaz o H de cerchi e devolve o I de mangi e comincerò. */
  function infinitivos(rad, inf) {
    const r = rad.replace(/([cg])h$/, '$1'), rs = [r + inf];
    if (inf === 'are') rs.push(r + 'iare');
    return rs.flatMap(x => [x, x.slice(0, -1) + 'si']);                    // alzo é de alzare ou alzarsi: o dicionário decide
  }
  /** Candidatas à forma base, da mais provável para a menos. O dicionário decide qual existe. */
  function bases(p, fundo = 0) {
    const c = [], s = semAcento(p), irr = tem(IRREGULARES, p) ? [IRREGULARES[p]] : [];
    if (/issim[oaie]$/.test(p)) { const a = p.slice(0, -6).replace(/([cg])h$/, '$1'); c.push(a + 'o', a + 'e', a + 'a'); }
    if (/mente$/.test(p)) { const a = p.slice(0, -5); c.push(a.replace(/a$/, 'o'), a + 'e', a); }
    // nome e adjetivo: plural e feminino
    if (/chi$/.test(p)) c.push(p.slice(0, -2) + 'o'); if (/ghi$/.test(p)) c.push(p.slice(0, -2) + 'o');
    if (/[cg]he$/.test(p)) c.push(p.slice(0, -2) + 'a', p.slice(0, -2) + 'o');
    if (/[cg]e$/.test(p)) c.push(p.slice(0, -1) + 'ia');
    if (/i$/.test(p)) c.push(...[p.slice(0, -1) + 'o', p.slice(0, -1) + 'e', p + 'o'].filter(x => !INVARIAVEIS.has(x)));
    if (/e$/.test(p)) c.push(p.slice(0, -1) + 'a', p.slice(0, -1) + 'o');
    if (/a$/.test(p) && ADJETIVOS.has(p.slice(0, -1) + 'o')) c.push(p.slice(0, -1) + 'o');
    // verbo
    for (const [f, inf] of FINS) if (s.endsWith(f) && s.length - f.length >= 2) c.push(...infinitivos(s.slice(0, s.length - f.length), inf));
    if (/[aei]re$/.test(p)) c.push(p.slice(0, -1) + 'si');
    // "lavora" é de lavorare, não de lavoro: o feminino em -a só entra depois do verbo, menos nos ADJETIVOS acima
    if (/a$/.test(p)) c.push(p.slice(0, -1) + 'o'); if (/i$/.test(p)) c.push(p.slice(0, -1) + 'a');
    // parlarne, alzarsi, guardandolo, prendilo, andarsene: tira os pronomes colados
    const m = fundo < 1 && COM_PRONOME.exec(p);
    if (m) {
      const v = m[1];
      if (/[aei]r$/.test(v)) c.push(...(/^(?:mi|ti|si|ci|vi)$/.test(m[2]) ? [v + 'si', v + 'e'] : [v + 'e', v + 'si']), v + 'sene', v + 'cela', ...bases(v + 'e', fundo + 1)); else c.push(...bases(v, fundo + 1));
    }
    return [...new Set([...irr, ...irr.map(x => x.slice(0, -1) + 'si'), ...c.filter(x => x.length > 2)])].filter(x => x !== p);
  }
  /** @returns {{forma, base, traducao}|null} null = não está no dicionário (a tela mostra só a frase traduzida). */
  function procurar(dic, palavra) {
    const p = limpar(palavra);
    if (!p || !dic) return null;
    if (tem(dic, p)) return { forma: p, base: p, traducao: dic[p] };
    for (const b of bases(p)) if (tem(dic, b)) return { forma: p, base: b, traducao: dic[b] };
    return null;
  }

  /* ---------- palavras guardadas ---------- */
  const OBJ = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const TXT = (x, n) => typeof x === 'string' && x.length <= n;
  const INT = (n, min = 0) => Number.isInteger(n) && n >= min;
  const chaveValida = k => /^[a-zàèéìíòóùú]+$/.test(k) && k.length <= 40;
  function itemValido(i) {
    if (!OBJ(i)) return false;
    const c = i.cartao;
    return TXT(i.pt, 200) && TXT(i.en, 600) && TXT(i.enPt, 800) && TXT(i.forma, 40) && !!i.forma && dep('estado').ISO(i.criada) && INT(i.n) && INT(i.erros) && (i.ultima === null || dep('estado').ISO(i.ultima)) &&
      (i.aula === null || INT(i.aula, 1)) && (i.vid === null || (TXT(i.vid, 20) && Number.isFinite(i.ini) && Number.isFinite(i.fim) && i.fim > i.ini)) &&
      (c === null || (OBJ(c) && dep('estado').ISO(c.dueAt) && Number.isFinite(c.stability)));
  }
  const valido = v => OBJ(v) && v.v === 1 && OBJ(v.itens) && Object.keys(v.itens).length <= MAX_ITENS && Object.entries(v.itens).every(([k, i]) => chaveValida(k) && itemValido(i));

  const itens = estado => (estado.vocab && estado.vocab.itens) || {};
  const guardada = (estado, base) => tem(itens(estado), base);
  /** Guarda a palavra com a frase de origem. Já guardada: não muda nada. Devolve 'nova', 'ja' ou 'cheio'. */
  function guardar(estado, { base, forma, traducao, en = '', enPt = '', aula = null, vid = null, ini = null, fim = null }, agoraIso) {
    const v = estado.vocab ||= { v: 1, itens: {} };
    if (!chaveValida(base)) throw new Error(`palavra inválida: ${base}`);
    if (tem(v.itens, base)) return 'ja';
    if (Object.keys(v.itens).length >= MAX_ITENS) return 'cheio';
    v.itens[base] = { forma: limpar(forma || base), pt: String(traducao || '').slice(0, 200), en: String(en).slice(0, 600), enPt: String(enPt || '').slice(0, 800), aula, vid, ini, fim, criada: agoraIso, cartao: null, n: 0, erros: 0, ultima: null };
    return 'nova';
  }
  function remover(estado, base) { if (!guardada(estado, base)) return false; delete estado.vocab.itens[base]; return true; }

  const disponivel = (i, agora) => (i.cartao ? Date.parse(i.cartao.dueAt) <= agora.getTime() : dep('tempo').diaLocal(i.criada) < dep('tempo').diaLocal(agora));
  /** Palavras a revisar agora: vencidas (mais antigas primeiro) e depois as novas, a partir do dia seguinte. */
  function fila(estado, agora, limite = POR_SESSAO) {
    const venc = [], novas = [];
    for (const [k, i] of Object.entries(itens(estado))) if (disponivel(i, agora)) (i.cartao ? venc : novas).push([k, i]);
    venc.sort((a, b) => a[1].cartao.dueAt.localeCompare(b[1].cartao.dueAt) || a[0].localeCompare(b[0]));
    novas.sort((a, b) => a[1].criada.localeCompare(b[1].criada) || a[0].localeCompare(b[0]));
    return [...venc, ...novas].slice(0, limite).map(x => x[0]);
  }
  /** Treino livre: as mais erradas e as vistas há mais tempo. Não muda a agenda. */
  const livre = (estado, limite = POR_SESSAO) => Object.entries(itens(estado))
    .sort((a, b) => b[1].erros - a[1].erros || (a[1].ultima || '').localeCompare(b[1].ultima || '') || a[0].localeCompare(b[0])).slice(0, limite).map(x => x[0]);
  function resumo(estado, agora) {
    let agoraN = 0, proxima = null;
    const t = Object.values(itens(estado));
    for (const i of t) { if (disponivel(i, agora)) agoraN++; else if (i.cartao && (!proxima || i.cartao.dueAt < proxima)) proxima = i.cartao.dueAt; }
    return { total: t.length, disponiveis: agoraN, proxima, amanha: t.filter(i => !i.cartao && !disponivel(i, agora)).length };
  }

  const escapar = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  /** A frase com a palavra escondida: { antes, depois } ou null se não der para esconder. */
  function lacuna(i) {
    const m = new RegExp(`(^|[^\\p{L}])(${escapar(i.forma)})(?!\\p{L})`, 'iu').exec(i.en);
    if (!m) return null;
    const ini = m.index + m[1].length;
    return { antes: i.en.slice(0, ini), depois: i.en.slice(ini + m[2].length) };
  }
  /** 'certa', 'quase' (a palavra certa em outra forma: ir por fui) ou 'errada'. */
  function conferir(base, i, resposta) {
    const r = limpar(resposta).trim(), a = semAcento(r);
    // o teclado do aluno pode não ter acento: "esta" por "está" vale, porque a frase já mostra o sentido
    if (a === semAcento(i.forma) || (!lacuna(i) && a === semAcento(base))) return 'certa';
    return a === semAcento(base) || bases(r).includes(base) ? 'quase' : 'errada';
  }
  /** Nota FSRS do cartão da palavra: certa de primeira = Bom; certa na segunda = Difícil; senão, Errei. */
  const nota = tentativas => (tentativas[0] === true ? 3 : tentativas[1] === true ? 2 : 1);
  function aplicar(estado, base, cartao, notaFsrs, agoraIso) {
    const i = itens(estado)[base]; if (!i) return;
    if (cartao) i.cartao = cartao;
    i.n++; i.ultima = agoraIso; if (notaFsrs === 1) i.erros++;
  }

  return { MAX_ITENS, POR_SESSAO, dividir, bases, procurar, valido, itemValido, chaveValida, itens, guardada, guardar, remover, fila, livre, resumo, lacuna, conferir, nota, aplicar };
});
