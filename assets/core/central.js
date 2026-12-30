/* Palácio do Italiano — central: objetivo, roteiro com tempo, retomada e atalhos do início. Funções puras.
   O roteiro só organiza a ordem: confirmar uma etapa não conclui aula, não dá nota e não muda a agenda FSRS.
   A coleção `central` é opcional no estado: ausente até a primeira escolha. */
(function (raiz, nome, fabrica) {
  const m = fabrica(raiz);
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (raiz.Palacio = raiz.Palacio || {})[nome] = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, 'central', function (raiz) {
  const dep = n => (typeof module === 'object' && module.exports) ? require(`./${n}.js`) : raiz.Palacio[n];
  const TEMPOS = [10, 20, 40], PADRAO = 20, MAX_ATALHOS = 5, MAX_HISTORICO = 60;

  /** Tudo o que pode virar atalho ou atividade do roteiro: endereço, nome e descrição. */
  const DESTINOS = [
    ['central', 'Central de estudos', 'Monte um roteiro para o seu tempo'],
    ['professor', 'Professor', 'O que praticar agora, pelos seus erros'],
    ['revisar', 'Revisar aulas', 'Aulas que já podem ser revistas'],
    ['treino', 'Corrigir erros', 'Questões que você errou'],
    ['palavras', 'Palavras', 'Suas palavras guardadas'],
    ['falar', 'Falar', 'Conversas e frases em voz alta'],
    ['sombra', 'Sombra', 'Ouça e repita as frases'],
    ['ditado', 'Ditado', 'Escreva o que você ouve'],
    ['ouvido', 'Treinar o ouvido', 'Diferencie sons e frases'],
    ['dicionario', 'Dicionário', 'Busque em italiano ou português'],
    ['verbos', 'Verbos', 'Pratique as conjugações'],
    ['caderno', 'Caderno', 'Suas anotações de estudo'],
    ['guia', 'Guia de viagem', 'Frases úteis na Itália'],
    ['viagem', 'Vivere in Italia', 'Resolva situações de viagem'],
    ['personagens', 'Personagens', 'Ensaie conversas guiadas'],
    ['pronuncia', 'Pronúncia', 'Pratique sons do italiano'],
    ['biblioteca', 'Biblioteca', 'Leia e interprete textos'],
    ['simulados', 'Simulados', 'Pratique as quatro habilidades'],
    ['diario', 'Diário', 'Escreva em italiano'],
    ['passeio', 'Passeio', 'Lembre as aulas pelo cômodo'],
    ['acervo', 'Acervo', 'Aulas, favoritos e listas'],
    ['plano', 'Meu plano', 'Rotina e previsão'],
    ['fluencia', 'Minha fluência', 'Veja sua evolução']
  ].map(([h, nome, texto]) => ({ h, nome, texto }));
  const PERSONAGENS = {
    'personagens-sara': 'Conversar com a vizinha Sara', 'personagens-aldo': 'Negociar com o síndico Aldo',
    'personagens-anna': 'Ensaiar uma entrevista com Anna', 'personagens-luca': 'Renegociar um prazo com Luca'
  };
  const destino = h => DESTINOS.find(d => d.h === h) || (PERSONAGENS[h] ? { h, nome: PERSONAGENS[h], texto: 'Conversa guiada' } : null);

  /** `aulas` guarda IDs permanentes; `atividades`, endereços alternados pelo que foi feito há mais tempo. */
  const OBJETIVOS = {
    geral: { nome: 'Italiano geral', texto: 'Equilibra fala, escuta, leitura e escrita.',
      atividades: ['falar', 'ouvido', 'biblioteca', 'diario'], atalhos: ['professor', 'falar', 'ouvido', 'dicionario', 'caderno'], aulas: [] },
    viagem: { nome: 'Viajar para a Itália', texto: 'Prioriza situações de viagem, frases úteis e escuta.',
      atividades: ['viagem', 'guia', 'ouvido', 'falar'], atalhos: ['viagem', 'guia', 'falar', 'ouvido', 'dicionario'], aulas: [42, 44, 45, 133, 139, 140, 141, 142] },
    cidadania: { nome: 'Cidadania e vida na Itália', texto: 'Prioriza vida cotidiana, leitura e escrita. Os requisitos de cada processo devem ser conferidos no órgão responsável.',
      atividades: ['simulados', 'personagens-sara', 'diario', 'personagens-aldo'], atalhos: ['simulados', 'verbos', 'diario', 'falar', 'caderno'], aulas: [6, 17, 18, 131, 138, 141, 142] },
    trabalho: { nome: 'Trabalhar em italiano', texto: 'Prioriza entrevistas, prazos e linguagem formal.',
      atividades: ['personagens-anna', 'diario', 'personagens-luca', 'ouvido'], atalhos: ['personagens', 'diario', 'falar', 'verbos', 'dicionario'], aulas: [126, 131, 135, 136, 137] },
    conversa: { nome: 'Conversar com naturalidade', texto: 'Prioriza fala, repetição e escuta.',
      atividades: ['falar', 'sombra', 'personagens', 'ouvido'], atalhos: ['falar', 'sombra', 'personagens', 'ouvido', 'pronuncia'], aulas: [109, 128, 129, 143, 144] },
    certificacao: { nome: 'Preparar uma certificação', texto: 'Prioriza simulados, verbos, leitura e escuta. O treino não certifica nível.',
      atividades: ['simulados', 'verbos', 'biblioteca', 'ouvido', 'diario'], atalhos: ['simulados', 'verbos', 'ouvido', 'biblioteca', 'diario'], aulas: [47, 48, 107, 110, 116, 126] }
  };

  const vazio = () => ({ v: 1, objetivo: 'geral', min: PADRAO, atalhos: null, roteiro: null, historico: [] });
  const objetivoDe = c => OBJETIVOS[c.objetivo] || OBJETIVOS.geral;

  /* ---------- validação ---------- */
  const OBJ = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const TEXTO = (x, n) => typeof x === 'string' && x.trim().length > 0 && x.length <= n;
  const HASH = x => TEXTO(x, 60) && /^[a-z][a-z0-9-]*$/.test(x);
  const DIA = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && !isNaN(Date.parse(x)) && new Date(x).toISOString().startsWith(x);
  const etapaValida = e => OBJ(e) && HASH(e.h) && TEXTO(e.nome, 160) && Number.isInteger(e.min) && e.min >= 1 && e.min <= 90;
  const roteiroValido = r => OBJ(r) && DIA(r.dia) && Object.hasOwn(OBJETIVOS, r.objetivo) && TEMPOS.includes(r.min) &&
    Array.isArray(r.etapas) && r.etapas.length > 0 && r.etapas.length <= 8 && r.etapas.every(etapaValida) &&
    Number.isInteger(r.i) && r.i >= 0 && r.i < r.etapas.length;
  const valido = c => OBJ(c) && c.v === 1 && typeof c.objetivo === 'string' && Object.hasOwn(OBJETIVOS, c.objetivo) && TEMPOS.includes(c.min) &&
    (c.atalhos === null || (Array.isArray(c.atalhos) && c.atalhos.length <= MAX_ATALHOS && c.atalhos.every(HASH) && new Set(c.atalhos).size === c.atalhos.length)) &&
    (c.roteiro === null || roteiroValido(c.roteiro)) &&
    Array.isArray(c.historico) && c.historico.length <= MAX_HISTORICO && c.historico.every(x => OBJ(x) && DIA(x.dia) && HASH(x.h));

  /* ---------- atalhos ---------- */
  /** Os atalhos em uso. Sem escolha própria, valem os do objetivo; endereço que saiu do app é ignorado. */
  const atalhos = c => (c.atalhos || objetivoDe(c).atalhos).filter(h => DESTINOS.some(d => d.h === h)).slice(0, MAX_ATALHOS).map(destino);
  /** Nova lista depois de adicionar, remover, subir ou descer. Não altera a recebida. */
  function mudarAtalhos(lista, acao, h) {
    const l = [...lista], i = l.indexOf(h);
    if (acao === 'adicionar') { if (i < 0 && l.length < MAX_ATALHOS && DESTINOS.some(d => d.h === h)) l.push(h); return l; }
    if (i < 0) return l;
    if (acao === 'remover') { l.splice(i, 1); return l; }
    const j = i + (acao === 'subir' ? -1 : 1);
    if (j >= 0 && j < l.length) [l[i], l[j]] = [l[j], l[i]];
    return l;
  }

  /* ---------- professor ---------- */
  /** A aula de uma referência de questão: a003-x1, C:3 (cena) ou F:3 (frase própria). */
  function aulaDaRef(ref) {
    const m = /^(?:a(\d+)-|[CF]:(\d+)$)/.exec(String(ref));
    return m ? Number(m[1] || m[2]) : null;
  }
  /** Agrupa as questões pendentes por aula, da que mais pede reforço à que menos pede. */
  function focos(pendentes, aulas) {
    const porId = new Map(aulas.map(a => [a.id, a])), grupos = new Map(), classificar = dep('aprendizagem').classificar;
    for (const p of pendentes) {
      const aula = porId.get(aulaDaRef(p.ref)); if (!aula || !(p.erros > 0)) continue;
      const g = grupos.get(aula.id) || { aula, questoes: 0, erros: 0, peso: 0, temas: [] };
      g.questoes++; g.erros += p.erros; g.peso += 1 + Math.min(5, p.erros);
      const q = [...(aula.exercicios || []), ...(aula.paradas || [])].find(x => x.id === p.ref);
      for (const { nome } of classificar(q && q.explica)) if (!g.temas.includes(nome)) g.temas.push(nome);
      grupos.set(aula.id, g);
    }
    // cada questão conta, e a repetição pesa até o quinto erro por questão, para uma só não dominar o foco
    return [...grupos.values()].sort((a, b) => b.peso - a.peso || a.aula.num - b.aula.num);
  }
  /** Atividades do objetivo: primeiro as nunca feitas em roteiro, depois as feitas há mais tempo. */
  function atividades(c) {
    const ultima = h => c.historico.findLastIndex(x => x.h === h);
    return objetivoDe(c).atividades.map((h, i) => ({ h, i, u: ultima(h) })).sort((a, b) => a.u - b.u || a.i - b.i).map(x => destino(x.h));
  }
  /** Aulas do objetivo ainda não concluídas, na ordem do curso. */
  const aulasDoObjetivo = (c, aulas, feita) => aulas.filter(a => objetivoDe(c).aulas.includes(a.id) && !feita(a.id));

  /**
   * Roteiro que soma exatamente o tempo pedido: lembrar, avançar e praticar o objetivo.
   * d: { dia, revisar, erros, palavras, aula: { num, titulo } | null }
   */
  function montar(c, d) {
    const T = TEMPOS.includes(c.min) ? c.min : PADRAO, nLembrar = { 10: 1, 20: 2, 40: 3 }[T];
    const etapa = (h, nome, min = 5) => ({ h, nome: nome.slice(0, 160), min });
    const lembrar = [d.revisar && etapa('revisar', 'Revisar aulas'), d.erros && etapa('treino', 'Corrigir questões que errei'),
      d.palavras && etapa('palavras-treino', 'Rever minhas palavras')].filter(Boolean).slice(0, nLembrar);
    const pratica = atividades(c).slice(0, T === 40 ? 2 : 1).map(x => etapa(x.h, x.nome));
    const sobra = T - 5 * (lembrar.length + pratica.length), meio = [];
    if (sobra > 0 && d.aula) meio.push(etapa(`aula-${d.aula.num}`, `Aula ${d.aula.num}: ${d.aula.titulo}`, sobra));
    else if (sobra > 0) pratica[0].min += sobra;       // curso completo: o tempo da aula vai para a prática
    return { dia: d.dia, objetivo: c.objetivo, min: T, i: 0, etapas: [...lembrar, ...meio, ...pratica] };
  }
  /** Passa à próxima etapa. `feita` entra no histórico, que alterna as atividades. Devolve true quando o roteiro acaba. */
  function avancar(c, dia, feita = true) {
    const r = c.roteiro; if (!r) return true;
    if (feita) c.historico = [...c.historico, { dia, h: r.etapas[r.i].h }].slice(-MAX_HISTORICO);
    if (r.i + 1 < r.etapas.length) { r.i++; return false; }
    c.roteiro = null;
    return true;
  }

  /* ---------- retomar ---------- */
  const concluida = (estado, id) => !!estado.aulas[id] && estado.aulas[id].status === 'concluido';
  const iniciada = a => !!a && a.status !== 'concluido' && !!(a.viu || a.pratica || a.pct > 0 || a.pos > 0);
  /** Endereço da etapa atual do Estudar agora, igual ao da barra da sessão. */
  function destinoSessao(sessao, aulas, estado) {
    const e = sessao.etapas[sessao.i], num = id => (aulas.find(a => a.id === id) || {}).num;
    if (e.tipo === 'aula') return num(e.aula) ? `aula-${num(e.aula)}` : 'palacio';
    if (e.tipo === 'conversa') return e.conversa ? `falar-conversa-${e.conversa}` : 'falar';
    if (e.tipo === 'vida') {
      const daSessao = sessao.etapas.filter(x => x.tipo === 'aula' && concluida(estado, x.aula)).at(-1);
      const ultima = aulas.filter(a => concluida(estado, a.id)).sort((a, b) => (estado.aulas[a.id].data || '').localeCompare(estado.aulas[b.id].data || '') || a.num - b.num).at(-1);
      const n = num(daSessao ? daSessao.aula : ultima && ultima.id);
      return n ? `falar-minuto-aula-${n}` : 'falar';
    }
    return { revisar: 'revisar', palavras: 'palavras-treino', treino: 'treino', frases: 'falar-frases', passeio: 'passeio', ia: 'conversar-ia' }[e.tipo] || 'palacio';
  }
  /** O que está aberto, do mais imediato ao menos: sessão de hoje, revisão, roteiro e aulas; por fim, a próxima aula. */
  function retomar(estado, aulas, dia) {
    const out = [], por = (tipo, h, titulo, texto) => out.push({ tipo, h, titulo, texto });
    const nome = a => `Aula ${a.num}: ${a.titulo}`;
    const s = dep('estudo').atual(estado, dia);
    if (s) por('sessao', destinoSessao(s, aulas, estado), 'Continuar a sessão de estudo', `Etapa ${s.i + 1} de ${s.etapas.length}`);
    const rv = estado.revisaoAtual;
    if (rv) { const a = aulas.find(x => x.id === Number(rv.aula)); por('revisao', 'revisar', 'Continuar a revisão', a ? nome(a) : 'Revisão aberta'); }
    const r = estado.central && estado.central.roteiro;
    if (r) por('roteiro', 'central', 'Continuar o roteiro', `Etapa ${r.i + 1} de ${r.etapas.length}: ${r.etapas[r.i].nome}`);
    const seq = estado.nivelamento ? dep('nivelamento').ordenar(aulas, estado.nivelamento.comeco) : aulas;
    // a última resposta registrada diz qual aula aberta foi mexida por último
    const mexida = new Map(); for (const e of estado.eventos || []) if (e && e.aula != null && typeof e.t === 'string' && e.t > (mexida.get(Number(e.aula)) || '')) mexida.set(Number(e.aula), e.t);
    const abertas = seq.filter(a => iniciada(estado.aulas[a.id])).sort((a, b) => (mexida.get(b.id) || '').localeCompare(mexida.get(a.id) || ''));
    for (const a of abertas.slice(0, 3)) por('aula', `aula-${a.num}`, 'Continuar a aula', nome(a));
    const prox = seq.find(a => !concluida(estado, a.id));
    if (!abertas.length && prox) por('proxima', `aula-${prox.num}`, aulas.some(a => concluida(estado, a.id)) ? 'Próxima aula' : 'Começar uma aula', nome(prox));
    return out;
  }

  return { TEMPOS, PADRAO, MAX_ATALHOS, MAX_HISTORICO, DESTINOS, OBJETIVOS, vazio, valido, destino, objetivoDe, atalhos, mudarAtalhos,
    aulaDaRef, focos, atividades, aulasDoObjetivo, montar, avancar, destinoSessao, retomar };
});
