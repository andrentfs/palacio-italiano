/* Palácio do Italiano — desafios semanais locais (últimos 7 dias), conquistas e elegibilidade do certificado.
   Funções puras sobre os dados já existentes no estado, sem persistir novo estado nem enviar dados externos. */
(function (raiz, nome, fabrica) {
  const m = fabrica(raiz);
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (raiz.Palacio = raiz.Palacio || {})[nome] = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, 'desafios', function (raiz) {
  const dep = n => (typeof module === 'object' && module.exports) ? require(`./${n}.js`) : raiz.Palacio[n];

  const METAS = [
    { id: 'dias', titulo: 'Estudar em 5 dos últimos 7 dias', meta: 5, h: 'fluencia' },
    { id: 'aulas', titulo: 'Concluir aulas ou fazer revisões', meta: 3, h: 'revisar' },
    { id: 'escuta', titulo: 'Ouvir 15 minutos em italiano', meta: 15, h: 'progresso' },
    { id: 'falas', titulo: 'Falar 15 frases em voz alta', meta: 15, h: 'falar' },
    { id: 'palavras', titulo: 'Guardar ou revisar 5 palavras', meta: 5, h: 'palavras' },
    { id: 'escrita', titulo: 'Escrever 2 textos no diário ou caderno', meta: 2, h: 'diario' }
  ];

  const baseEstado = e => (e && typeof e === 'object') ? { aulas: {}, eventos: [], ...e } : { aulas: {}, eventos: [] };
  const diaDe = (t, tempo) => {
    if (typeof t !== 'string' || !Number.isFinite(Date.parse(t))) return null;
    return tempo.diaLocal(t);
  };

  /** Desafios dos últimos 7 dias terminando em `hoje` ('YYYY-MM-DD'), lidos dos registros existentes. */
  function semana(estado, hoje) {
    const tempo = dep('tempo'), fluencia = dep('fluencia');
    const e = baseEstado(estado), p = fluencia.periodo(e, hoje, 7), dentro = new Set(p.dias);

    let revlog = 0;
    for (const x of (e.fsrs && e.fsrs.revlog) || []) {
      const d = diaDe(x && x.t, tempo);
      if (d && dentro.has(d)) revlog++;
    }

    let palavras = 0;
    for (const i of Object.values((e.vocab && e.vocab.itens) || {})) {
      if (!i) continue;
      const dCriada = diaDe(i.criada, tempo), dUltima = diaDe(i.ultima, tempo);
      if ((dCriada && dentro.has(dCriada)) || (dUltima && dentro.has(dUltima))) palavras++;
    }

    let notas = 0;
    for (const n of (e.bolso && e.bolso.notas) || []) {
      if (n && typeof n.dia === 'string' && dentro.has(n.dia)) notas++;
    }

    const valores = {
      dias: p.ativos.size,
      aulas: p.aulas + revlog,
      escuta: Math.floor(p.escuta / 60),
      falas: p.falas,
      palavras,
      escrita: p.textos + notas
    };

    return METAS.map(m => {
      if (m.id==='dias') {
        const meta=e.fluencia?.meta || m.meta;
        m={...m,meta,titulo:'Estudar em '+meta+' dos últimos 7 dias'};
      }
      const atual = valores[m.id] || 0;
      return { ...m, atual, concluida: atual >= m.meta };
    });
  }

  /** Quantidade de aulas do curso concluídas no estado. */
  function concluidas(estado, curso) {
    const aulas = (curso && Array.isArray(curso.aulas)) ? curso.aulas : [];
    const mapa = (estado && estado.aulas) || {};
    return aulas.filter(a => mapa[a.id] && mapa[a.id].status === 'concluido').length;
  }

  /** Verdadeiro somente quando todas as aulas do curso foram concluídas. */
  function cursoConcluido(estado, curso) {
    const aulas = (curso && Array.isArray(curso.aulas)) ? curso.aulas : [];
    return aulas.length > 0 && concluidas(estado, curso) === aulas.length;
  }

  /** Dados do certificado pessoal imprimível (liberado apenas ao concluir todo o curso). */
  function certificado(estado, curso, hoje) {
    const aulas = (curso && Array.isArray(curso.aulas)) ? curso.aulas : [];
    const n = concluidas(estado, curso);
    return { liberado: aulas.length > 0 && n === aulas.length, concluidas: n, total: aulas.length, data: hoje };
  }

  const rotulo = c => (c.valor === 1 ? c.um : c.muitos);

  /** Contadores para cartões de conquistas compartilháveis localmente. */
  function conquistas(estado, curso, hoje) {
    const habito = dep('habito'), e = baseEstado(estado);
    const seq = habito.sequencia(habito.dias(e), new Date(hoje + 'T12:00:00'));
    const metas = semana(e, hoje).filter(m => m.concluida).length;
    const f = e.fluencia || {};
    return [
      { id: 'aulas', valor: concluidas(e, curso), um: 'aula concluída', muitos: 'aulas concluídas', h: 'palacio' },
      { id: 'sequencia', valor: seq, um: 'dia de sequência', muitos: 'dias de sequência', h: 'fluencia' },
      { id: 'missoes', valor: ((e.acervo && e.acervo.concluidas) || []).length, um: 'missão cumprida', muitos: 'missões cumpridas', h: 'viagem' },
      { id: 'palavras', valor: Object.keys((e.vocab && e.vocab.itens) || {}).length, um: 'palavra guardada', muitos: 'palavras guardadas', h: 'palavras' },
      { id: 'simulados', valor: Object.keys(f.simulados || {}).length, um: 'simulado praticado', muitos: 'simulados praticados', h: 'simulados' },
      { id: 'diario', valor: Object.keys(f.diario || {}).length, um: 'entrada no diário', muitos: 'entradas no diário', h: 'diario' },
      { id: 'personagens', valor: Object.keys(f.cenas || {}).length, um: 'conversa com personagem', muitos: 'conversas com personagens', h: 'personagens' },
      { id: 'semana', valor: metas, um: 'meta semanal atingida', muitos: 'metas semanais atingidas', h: 'desafios' }
    ];
  }

  /** Textos exibidos no cartão PNG local de uma conquista. */
  function cartao(item) {
    return { titulo: 'Palácio do Italiano', valor: String(item.valor), rotulo: rotulo(item), lema: 'Passo dopo passo!' };
  }

  return { METAS, semana, concluidas, cursoConcluido, certificado, conquistas, rotulo, cartao };
});
