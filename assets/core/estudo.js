/* Palácio do Italiano — estudo: a sessão guiada do botão "Estudar agora" (ADR 0044). Funções puras.
   - montar: escolhe as etapas que cabem no tempo, nesta ordem: lembrar → aprender → falar → fechar;
   - progresso: diz, só olhando o estado, se cada etapa já foi feita. Nada é marcado à mão nem inventado;
   - registro do dia, cópia do progresso e lembrete para o calendário.
   A sessão só conduz: quem decide o que vence é o FSRS, e quem corrige são as telas que já existem. */
(function (raiz, nome, fabrica) {
  const m = fabrica(raiz);
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (raiz.Palacio = raiz.Palacio || {})[nome] = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, 'estudo', function (raiz) {
  const dep = n => (typeof module === 'object' && module.exports) ? require(`./${n}.js`) : raiz.Palacio[n];
  const TEMPOS = [10, 20, 40], PADRAO = 20, TIPOS = ['revisar', 'palavras', 'treino', 'aula', 'conversa', 'frases', 'vida', 'passeio', 'ia'];
  const MIN = { revisar: 3, palavra: 0.5, erro: 0.5 };       // minutos por aula revista, por palavra e por questão
  const AULA_MINIMA = 6, META_FRASES = 6, DIAS_COPIA = 7;
  const JANELA_DIAS = 14, MIN_AMOSTRA = 6;
  const tempoValido = n => Number.isInteger(n) && n >= 10 && n <= 90;
  const teto = (n, max) => Math.max(0, Math.min(n, max));
  const pl = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

  /**
   * Resumo conservador do desempenho recente e da carga acumulada, só a partir de evidências verificadas no app.
   * Ausência de evidência não vira baixo desempenho; avaliações externas de IA não entram aqui (ADR 0008).
   */
  function desempenho(estado, agora, extras = {}) {
    const e = estado && typeof estado === 'object' ? estado : {};
    const tempo = dep('tempo');
    const agoraData = agora instanceof Date ? agora : new Date(agora || Date.now());
    const agoraMs = agoraData.getTime();
    const naJanela = t => {
      const ms = Date.parse(t);
      if (!Number.isFinite(ms) || !Number.isFinite(agoraMs) || ms > agoraMs) return false;
      const dias = tempo.diasDeCalendario(ms, agoraData);
      return dias >= 0 && dias < JANELA_DIAS;
    };

    let independentes = 0, assistidos = 0, errosRecentes = 0;
    for (const ev of Array.isArray(e.eventos) ? e.eventos : []) {
      if (!ev || ev.contestada || !naJanela(ev.t)) continue;
      if (ev.k === 'tentativa') {
        if (ev.ok === true) { if (ev.assist) assistidos++; else independentes++; }
        else if (ev.ok === false) errosRecentes++;
      } else if (ev.k === 'pulou' && ev.motivo !== 'sem-voz') {
        errosRecentes++;
      }
    }

    let revisoesRecentes = 0, lapsosRecentes = 0, dificeisRecentes = 0;
    const revlog = e.fsrs && Array.isArray(e.fsrs.revlog) ? e.fsrs.revlog : [];
    for (const r of revlog) {
      if (!r || !naJanela(r.t)) continue;
      revisoesRecentes++;
      if (r.nota === 1) lapsosRecentes++;
      else if (r.nota === 2) dificeisRecentes++;
    }

    const tentativas = independentes + assistidos + errosRecentes;
    const taxaIndependente = tentativas >= MIN_AMOSTRA ? Math.round((independentes / tentativas) * 100) : null;
    const taxaAcerto = tentativas >= MIN_AMOSTRA ? Math.round(((independentes + assistidos) / tentativas) * 100) : null;
    const errosPendentes = Number.isInteger(extras.erros) ? Math.max(0, extras.erros)
      : Object.values(e.erros || {}).reduce((n, v) => n + (Number(v) > 0 ? 1 : 0), 0);
    const revisar = Number.isInteger(extras.revisar) ? Math.max(0, extras.revisar) : 0;
    const palavras = Number.isInteger(extras.palavras) ? Math.max(0, extras.palavras) : 0;

    const forte = taxaIndependente !== null && taxaIndependente >= 85 && lapsosRecentes === 0 && errosPendentes <= 1 && revisar <= 2;
    const consolidar = (taxaIndependente !== null && taxaIndependente < 60)
      || lapsosRecentes >= 2
      || errosPendentes >= 8
      || (errosPendentes >= 5 && (revisar >= 4 || lapsosRecentes >= 1 || (taxaIndependente !== null && taxaIndependente < 75)))
      || (revisar >= 8 && (errosPendentes >= 2 || lapsosRecentes >= 1));
    const cautela = !consolidar && (
      (taxaIndependente !== null && taxaIndependente < 75)
      || lapsosRecentes >= 1
      || errosPendentes >= 3
      || revisar >= 5
    );
    const modo = consolidar ? 'consolidar' : cautela ? 'cautela' : 'normal';

    const motivos = [];
    if (taxaIndependente !== null && taxaIndependente < 75) {
      motivos.push(`${taxaIndependente}% de acertos sem ajuda nas últimas ${tentativas} tentativas`);
    }
    if (lapsosRecentes >= 1) {
      motivos.push(`${pl(lapsosRecentes, 'revisão marcada como "Errei"', 'revisões marcadas como "Errei"')} nos últimos ${JANELA_DIAS} dias`);
    }
    if (errosPendentes >= 3) {
      motivos.push(`${pl(errosPendentes, 'questão errada pendente', 'questões erradas pendentes')}`);
    }
    if (revisar >= 5) {
      motivos.push(`${pl(revisar, 'revisão FSRS vencida', 'revisões FSRS vencidas')}`);
    }

    return {
      modo, forte, tentativas, independentes, assistidos, errosRecentes,
      taxaIndependente, taxaAcerto, revisoesRecentes, lapsosRecentes, dificeisRecentes,
      errosPendentes, revisar, palavras, motivos,
    };
  }

  /**
   * Planeja as etapas e explica de forma determinística qualquer adaptação conservadora da carga.
   * d: { minutos, revisar, palavras, erros, aulas: [{ id, min }], frases, conversa: id | null, passeio: nº de passos, vida: bool, ia: minutos, desempenho?, plano? }
   *   `aulas` são as próximas, em ordem nivelada, e `min` é o que falta de cada uma; `vida` diz se já existe uma aula estudada para falar dela;
   *   `ia` é a estimativa da conversa com IA de hoje (0 sem a opção no plano, ou já feita). Ela fecha a sessão e, nas curtas, toma o lugar das outras falas.
   */
  function planejar(d) {
    const T = tempoValido(d.minutos) ? d.minutos : PADRAO, out = [], aulas = d.aulas || (d.aula ? [d.aula] : []);
    const des = d.desempenho && typeof d.desempenho === 'object' ? d.desempenho : null;
    const modo = des && ['normal', 'cautela', 'consolidar'].includes(des.modo) ? des.modo : 'normal';
    const por = (tipo, min, extra = {}) => { out.push({ tipo, min: Math.max(1, Math.round(min)), seg: 0, ...extra }); };
    const usado = () => out.reduce((n, e) => n + e.min, 0);
    const tem = t => out.some(e => e.tipo === t);
    const sobra = () => Math.max(0, T - usado());

    // Reservas do fim (fala, vida, passeio, ia) calculadas antes para preservar o limite da IA e o espaço da aula
    const ia = T >= 20 ? Math.min(d.ia || 0, 5 * Math.floor(T / 15)) : 0, curta = ia && T < 40;
    const falar = curta ? null : d.frases >= META_FRASES && (T < 20 || T >= 40) ? 'frases' : d.conversa ? 'conversa' : null;
    const duas = T >= 45 && falar === 'frases' && d.conversa;      // sessão longa: frases e conversa
    const fala = duas ? 8 : falar ? 4 : 0, vida = T >= 20 && !curta && d.vida ? 2 : 0, passeio = T >= 40 && d.passeio ? 3 : 0;
    const reservaFim = fala + vida + passeio + ia;

    // 1. lembrar: no modo normal preserva o teto de 1/3; em cautela/consolidar amplia revisão e inclui treino de erros
    if (modo === 'normal') {
      const cabe = Math.max(1, Math.min(10, Math.floor(T / 3 / MIN.revisar)));
      if (d.revisar) { const n = teto(d.revisar, cabe); por('revisar', n * MIN.revisar, { n }); }
      else if (d.palavras) { const n = teto(d.palavras, 10); por('palavras', n * MIN.palavra, { n }); }
      else if (d.erros) { const n = teto(d.erros, 6); por('treino', n * MIN.erro, { n }); }
    } else {
      const fatorRev = modo === 'consolidar' ? 0.5 : 0.4;
      const cabe = Math.max(1, Math.min(10, Math.floor(T * fatorRev / MIN.revisar)));
      const maxLembrar = Math.max(0, T - reservaFim);
      if (d.revisar) {
        const n = teto(d.revisar, Math.min(cabe, Math.max(1, Math.floor(maxLembrar / MIN.revisar))));
        if (n > 0) por('revisar', n * MIN.revisar, { n });
      }
      if (d.erros) {
        const disp = Math.max(0, maxLembrar - usado());
        const tetoErros = modo === 'consolidar' ? (T >= 40 ? 10 : 6) : (T >= 40 ? 6 : 4);
        // Em cautela (20+ min), preserva espaço para 1 aula quando o tempo ainda comporta aula + treino
        const limiteCautela = modo === 'cautela' && aulas.length && T >= 20 && disp > AULA_MINIMA
          ? Math.max(0, disp - AULA_MINIMA) : disp;
        const n = teto(d.erros, Math.min(tetoErros, Math.floor(limiteCautela / MIN.erro)));
        if (n > 0) por('treino', n * MIN.erro, { n });
      }
      if (d.palavras && ((!tem('revisar') && !tem('treino')) || (modo === 'consolidar' && T >= 40))) {
        const disp = Math.max(0, maxLembrar - usado());
        const margem = aulas.length ? AULA_MINIMA : 0;
        const dispPal = !tem('revisar') && !tem('treino') ? disp : Math.max(0, disp - margem);
        const maxPal = !tem('revisar') && !tem('treino') ? 10 : 6;
        const n = teto(d.palavras, Math.min(maxPal, Math.floor(dispPal / MIN.palavra)));
        if (n > 0) por('palavras', n * MIN.palavra, { n });
      }
    }

    // 2 a 4: a aula ocupa o que sobra, sempre na ordem nivelada recebida e respeitando o limite conservador
    let resto = Math.max(0, T - usado() - reservaFim);
    const maxAulas = modo === 'consolidar' ? 1 : modo === 'cautela' ? (T >= 60 ? 2 : 1) : aulas.length;
    const so = T < 20 && !out.length;                              // 10 minutos sem nada a lembrar: vale começar a aula
    let nAulas = 0;
    for (const a of aulas) {
      if (nAulas >= maxAulas) break;
      const minNec = so ? 1 : (modo === 'normal' && a.min <= resto && resto >= 3 ? a.min : AULA_MINIMA);
      if (resto < minNec) break;
      const min = Math.min(resto, Math.max(1, a.min));
      por('aula', min, { aula: a.id, continua: a.min > resto });
      resto -= min; nAulas++;
    }
    if (falar === 'frases') por('frases', 4, { n: META_FRASES });
    if (falar === 'conversa' || duas) por('conversa', 4, { conversa: d.conversa });
    if (vida) por('vida', vida);
    if (passeio) por('passeio', passeio, { n: Math.min(5, d.passeio) });
    if (ia) por('ia', ia);

    // sobrou tempo (por exemplo, sem aula ou após limitar aulas novas): reforça o que ainda couber dentro de T
    if (sobra() >= 3 && !tem('palavras') && d.palavras) { const n = teto(d.palavras, Math.min(10, Math.floor(sobra() / MIN.palavra))); if (n > 0) inserir('palavras', n * MIN.palavra, { n }); }
    if (sobra() >= 3 && !tem('treino') && d.erros) { const n = teto(d.erros, Math.min(10, Math.floor(sobra() / MIN.erro))); if (n > 0) inserir('treino', n * MIN.erro, { n }); }
    if (sobra() >= 3 && !tem('passeio') && d.passeio) por('passeio', 3, { n: Math.min(5, d.passeio) });
    if (ia) out.push(...out.splice(out.findIndex(e => e.tipo === 'ia'), 1));      // a conversa com IA é sempre a última

    const motivos = [...(des && Array.isArray(des.motivos) ? des.motivos : [])];
    const detalhes = [];
    const plInfo = d.plano && typeof d.plano === 'object' ? d.plano : null;
    const tempoRestantePlano = !!(plInfo && plInfo.falta > 0 && plInfo.falta < plInfo.bloco && T === Math.max(10, plInfo.falta));
    if (tempoRestantePlano) motivos.push(`restam ${plInfo.falta} min na meta de hoje (bloco configurado de ${plInfo.bloco} min)`);
    else if (T < 20 && aulas.length && !nAulas) motivos.push(`tempo curto disponível (${T} min)`);

    if (modo === 'consolidar') {
      detalhes.push('Carga ajustada para consolidar: mais espaço para revisão e treino de erros antes de avançar.');
      detalhes.push(nAulas ? `Limite de ${pl(nAulas, 'aula nova', 'aulas novas')} nesta sessão na ordem do percurso, mantendo suas metas e agenda FSRS.`
        : 'Conteúdo novo adiado para a próxima sessão para priorizar revisão e erros, mantendo suas metas e agenda FSRS.');
    } else if (modo === 'cautela') {
      detalhes.push('Ritmo cauteloso: inclui treino de erros junto com a revisão antes do conteúdo novo.');
      if (aulas.length > maxAulas) detalhes.push(`Limite de ${pl(maxAulas, 'aula nova', 'aulas novas')} na ordem do percurso, mantendo suas metas e agenda FSRS.`);
      else detalhes.push('Ordem das aulas, tempo escolhido e agenda FSRS preservados.');
    } else if (tempoRestantePlano) {
      detalhes.push(`Sessão ajustada aos ${T} min disponíveis hoje, sem reduzir dias ou metas configuradas.`);
    } else if (T < 20 && aulas.length && !nAulas) {
      detalhes.push(`Em ${T} min, a sessão prioriza revisão e prática curta antes de iniciar nova aula.`);
    }

    const adaptada = modo !== 'normal' || tempoRestantePlano || (T < 20 && aulas.length > 0 && nAulas === 0);
    let resumo = '';
    if (adaptada) {
      const baseMotivos = motivos.length ? ` (${motivos.join('; ')})` : '';
      if (modo === 'consolidar') {
        resumo = `Carga reduzida para consolidar${baseMotivos}: ${nAulas ? `até ${pl(nAulas, 'aula nova', 'aulas novas')} na ordem` : 'prioridade para revisão e erros'} em ${T} min, preservando metas e agenda FSRS.`;
      } else if (modo === 'cautela') {
        resumo = `Ritmo cauteloso${baseMotivos}: reforço incluído e até ${pl(maxAulas, 'aula nova', 'aulas novas')} em ${T} min, preservando metas e agenda FSRS.`;
      } else if (tempoRestantePlano) {
        resumo = plInfo.falta >= 10
          ? `Sessão ajustada aos ${T} min que faltam hoje (de ${plInfo.bloco} min do bloco), sem reduzir suas metas configuradas.`
          : `Faltam ${plInfo.falta} min na meta de hoje; sessão mínima de ${T} min, sem reduzir suas metas configuradas.`;
      } else {
        resumo = `Tempo curto (${T} min): priorizando revisão e reforço antes de avançar, sem reduzir suas metas.`;
      }
    }

    return { etapas: out, minutos: T, modo, adaptada, maxAulas, motivos, detalhes, resumo };
    function inserir(tipo, min, extra) { por(tipo, min, extra); const e = out.pop(), k = out.findIndex(x => !['revisar', 'palavras', 'treino'].includes(x.tipo)); out.splice(k < 0 ? out.length : k, 0, e); }
  }

  /** Atalho compatível: devolve apenas a lista de etapas planejadas. */
  const montar = d => planejar(d).etapas;

  /**
   * O que o plano do dia oferece no Estudar agora (ADR 0047). d: { meta, usado, bloco } em minutos.
   * `sessao` é um bloco do plano, ou só o que falta; sem nada a cumprir, voltam os tempos comuns.
   */
  function doPlano({ meta, usado, bloco }) {
    const falta = Math.max(0, meta - usado);
    if (!falta) return { falta: 0, sessao: null, opcoes: TEMPOS };
    const sessao = Math.max(10, Math.min(bloco, falta));
    return { falta, sessao, opcoes: [...new Set([10, 20, sessao])].sort((a, b) => a - b).filter(n => n <= Math.max(10, falta)) };
  }

  /* ---------- o que já foi feito ---------- */
  const lista = o => Object.values(o || {});
  /** Contadores que só crescem; a etapa guarda o valor de quando a sessão começou. */
  function contar(estado, tipo) {
    if (tipo === 'palavras') return lista(dep('vocabulario').itens(estado)).reduce((n, i) => n + (i.n || 0), 0);
    if (tipo === 'frases') return lista(estado.fala && estado.fala.cartoes).reduce((n, c) => n + c.n, 0);
    if (tipo === 'conversa') return lista(estado.fala && estado.fala.conversas).reduce((n, c) => n + c.n, 0);
    if (tipo === 'ia') return dep('conversaIa').feitas(estado);
    if (tipo === 'revisar') return estado.fsrs.revlog.length;
    return 0;
  }
  const desde = (evs, t0, ok) => evs.filter(e => e.t >= t0 && ok(e)).length;
  /** { feito, meta, ok } de uma etapa da sessão `s`. */
  function progresso(estado, s, e) {
    const base = (s.base && s.base[e.tipo]) || 0, meta = e.n || 1;
    const feito = e.tipo === 'aula' ? +!!(estado.aulas[e.aula] && estado.aulas[e.aula].status === 'concluido')
      : e.tipo === 'vida' ? desde((estado.fala && estado.fala.minutos) || [], s.inicio, m => m.tema > 1000)
      : e.tipo === 'treino' ? desde(estado.eventos, s.inicio, x => x.k === 'tentativa' && x.ctx === 'treino')
      : e.tipo === 'passeio' ? desde(estado.eventos, s.inicio, x => x.k === 'passeio')
      : contar(estado, e.tipo) - base;
    return { feito: Math.max(0, Math.min(feito, meta)), meta, ok: feito >= meta };
  }

  /* ---------- sessão ---------- */
  const vazia = () => ({ v: 1, minutos: PADRAO, atual: null, dias: {} });
  const de = estado => (estado.estudo && valido(estado.estudo) ? estado.estudo : (estado.estudo = vazia()));
  function comecar(estado, minutos, etapas, dia, agora) {
    const s = de(estado), base = {}; for (const t of ['revisar', 'palavras', 'frases', 'conversa', 'ia']) base[t] = contar(estado, t);
    s.minutos = minutos;
    return (s.atual = { inicio: agora, dia, minutos, i: 0, etapas, base, antes: { aulas: concluidas(estado), falas: dep('fala').doDia(estado, dia).n } });
  }
  /** A sessão em curso, se for de hoje. A de ontem não continua: o que venceu já mudou. */
  const atual = (estado, dia) => { const a = estado.estudo && estado.estudo.atual; return a && a.dia === dia ? a : null; };
  const concluidas = estado => lista(estado.aulas).filter(a => a && a.status === 'concluido').length;
  const segundos = s => s.etapas.reduce((n, e) => n + e.seg, 0);
  /** Encerra e devolve o resumo. Sessão de menos de 1 minuto e sem nada feito não entra na conta do dia. */
  function encerrar(estado, dia) {
    const s = de(estado).atual; if (!s) return null;
    const etapas = s.etapas.map(e => ({ ...e, ...progresso(estado, s, e) })), min = Math.round(segundos(s) / 60);
    const r = { dia: s.dia, minutos: min, pedido: s.minutos, etapas, revisadas: contar(estado, 'revisar') - s.base.revisar, palavras: contar(estado, 'palavras') - s.base.palavras,
      aulas: concluidas(estado) - s.antes.aulas, falas: Math.max(0, dep('fala').doDia(estado, s.dia).n - s.antes.falas) };
    r.fez = etapas.some(e => e.feito) || r.revisadas > 0 || r.falas > 0 || min >= 1;
    if (r.fez) { const d = (estado.estudo.dias[s.dia] ||= { n: 0, min: 0 }); d.n++; d.min += min; }
    estado.estudo.atual = null;
    return r;
  }

  /* ---------- cópia e lembrete ---------- */
  /** Pede cópia quando há o que perder e a última tem mais de 7 dias (ou nunca houve). */
  function pedeCopia(estado, agora) {
    if (concluidas(estado) < 1) return false;
    const c = estado.estudo && estado.estudo.copia;
    return !c || Date.parse(agora) - Date.parse(c) > DIAS_COPIA * 864e5;
  }
  const dois = n => String(n).padStart(2, '0');
  /** Evento diário em formato iCalendar, no horário local de quem abrir. `hora` em "19:30". */
  function lembrete({ hora, minutos, url, agora }) {
    const [h, m] = hora.split(':').map(Number), d = new Date(agora), dia = `${d.getFullYear()}${dois(d.getMonth() + 1)}${dois(d.getDate())}`;
    const selo = d.toISOString().replace(/[-:]|\.\d+/g, '');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Palacio do Italiano//Lembrete//PT', 'BEGIN:VEVENT', `UID:palacio-italiano-${selo}@andrentfs.github.io`, `DTSTAMP:${selo}`,
      `DTSTART:${dia}T${dois(h)}${dois(m)}00`, `DURATION:PT${minutos}M`, 'RRULE:FREQ=DAILY', `SUMMARY:Palácio do Italiano: ${minutos} minutos`, `DESCRIPTION:Abra e toque em Estudar agora: ${url}`, `URL:${url}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', 'DESCRIPTION:Palácio do Italiano', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].map(l => l.replace(/(.{60})(?=.)/gu, '$1\r\n ')).join('\r\n');
  }

  /* ---------- validação ---------- */
  const OBJ = x => !!x && typeof x === 'object' && !Array.isArray(x), INT = (n, max = 1e6) => Number.isInteger(n) && n >= 0 && n <= max;
  const DIA = k => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k) && !isNaN(Date.parse(k)), ISO = t => typeof t === 'string' && !isNaN(Date.parse(t));
  const ID_IA = /^ia-[a-z0-9]{12}$/;
  const iaValida = ia => ia === undefined || (OBJ(ia) && Object.entries(ia).every(([k, v]) => ID_IA.test(k) && INT(v, 720) && v >= 1));
  const etapaValida = e => OBJ(e) && TIPOS.includes(e.tipo) && INT(e.min, 720) && INT(e.seg, 86400) && (e.n === undefined || INT(e.n)) && (e.aula === undefined || INT(e.aula)) && (e.conversa === undefined || INT(e.conversa));
  function valido(s) {
    if (!OBJ(s) || s.v !== 1 || !tempoValido(s.minutos) || !OBJ(s.dias)) return false;
    if (!Object.entries(s.dias).every(([k, d]) => DIA(k) && OBJ(d) && INT(d.n) && INT(d.min))) return false;
    if (s.copia !== undefined && !ISO(s.copia)) return false;
    if (s.lembrete !== undefined && !/^\d{2}:\d{2}$/.test(s.lembrete)) return false;
    if (!iaValida(s.ia)) return false;
    const a = s.atual;
    return a === null || (OBJ(a) && ISO(a.inicio) && DIA(a.dia) && INT(a.minutos, 720) && Array.isArray(a.etapas) && a.etapas.length > 0 && a.etapas.every(etapaValida)
      && INT(a.i) && a.i < a.etapas.length && OBJ(a.base) && Object.values(a.base).every(n => INT(n)) && OBJ(a.antes) && INT(a.antes.aulas) && INT(a.antes.falas));
  }

  return { TEMPOS, PADRAO, TIPOS, META_FRASES, ID_IA, JANELA_DIAS, MIN_AMOSTRA, desempenho, planejar, montar, doPlano, contar, progresso, vazia, de, comecar, atual, segundos, encerrar, pedeCopia, lembrete, valido };
});
