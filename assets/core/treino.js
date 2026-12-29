/* Palácio do Italiano — treino: sessão curta só com o que o aluno errou (ADR 0037).
   Escolhe questões do curso, controla a rodada e nada mais. A tentativa vira evidência com ctx 'treino'; o cartão FSRS e
   a agenda não mudam (treinar o erro minutos depois não mede retenção, ADR 0007). Funções puras. */
(function (raiz, nome, fabrica) {
  const m = fabrica(raiz);
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (raiz.Palacio = raiz.Palacio || {})[nome] = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, 'treino', function (raiz) {
  const dep = n => (typeof module === 'object' && module.exports) ? require(`./${n}.js`) : raiz.Palacio[n];
  const POR_SESSAO = 10;

  // Uma nova tentativa na mesma sessão não comprova retenção. Um erro
  // posterior, inclusive fora do treino, reinicia a recuperação.
  function recuperacoes(eventos, questoes, agora) {
    const { diaLocal } = dep('tempo'), porRef = new Map();
    // Basta o último erro e os três dias mais recentes. Não ordenar o histórico inteiro.
    const erros = new Map();
    for (const e of eventos || []) {
      const q = questoes.get(e?.q);
      if (!q || e.contestada || (e.v != null && q.v != null && e.v !== q.v)) continue;
      const t = Date.parse(e.t);
      if (!Number.isFinite(t) || t > agora.getTime()) continue;
      if ((e.k === 'tentativa' && e.ok === false) || (e.k === 'pulou' && e.motivo !== 'sem-voz')) {
        erros.set(e.q, Math.max(erros.get(e.q) ?? -Infinity, t));
      } else if (e.k === 'tentativa' && e.ctx === 'treino' && e.ok === true && e.n === 1 && e.assist === false) {
        const dia = diaLocal(t), dias = porRef.get(e.q) || new Map();
        dias.set(dia, Math.max(dias.get(dia) ?? -Infinity, t));
        if (dias.size > 3) dias.delete([...dias.keys()].sort()[0]);
        porRef.set(e.q, dias);
      }
    }
    const resultado = new Map();
    for (const [ref, dias] of porRef) {
      const validos = [...dias].filter(([, t]) => t > (erros.get(ref) ?? -Infinity)).map(([d]) => d);
      if (validos.length) resultado.set(ref, { dias: validos.length, dia: validos.sort().at(-1) });
    }
    return resultado;
  }

  /** Referências a treinar, da mais errada para a menos: contador vivo da prática + último resultado errado nas evidências. */
  function pendentes(estado, curso, agora, existe = () => true) {
    const ev = dep('evidencias').construir(estado, curso, agora), m = new Map();
    for (const [ref, n] of Object.entries(estado.erros || {})) if (n > 0 && existe(ref)) m.set(ref, { ref, erros: n, t: (ev.questoes.get(ref) || {}).ultimo ? ev.questoes.get(ref).ultimo.t : '' });
    for (const q of ev.questoes.values()) if (q.situacao === 'erro' && existe(q.id) && !m.has(q.id)) m.set(q.id, { ref: q.id, erros: q.erros, t: q.ultimo ? q.ultimo.t : '' });
    const hoje = dep('tempo').diaLocal(agora);
    for (const [ref, r] of recuperacoes(estado.eventos, ev.questoes, agora)) {
      if (r.dias < 3 && r.dia < hoje && !m.has(ref) && existe(ref)) {
        m.set(ref, { ref, erros: 0, t: r.dia });
      }
    }
    return [...m.values()].sort((a, b) => b.erros - a.erros || a.t.localeCompare(b.t) || a.ref.localeCompare(b.ref));
  }

  const iniciar = (refs, id) => ({ id, fila: refs.slice(0, POR_SESSAO), base: Math.min(refs.length, POR_SESSAO), pos: 0, primeira: 0, erradas: [] });
  const atual = s => s.fila[s.pos] || null;
  /** Registra a resposta. Errada volta no fim da rodada, no máximo duas vezes. */
  function responder(s, ok) {
    const ref = atual(s), vezes = s.fila.slice(0, s.pos + 1).filter(r => r === ref).length;
    if (ok) { if (vezes === 1) s.primeira++; }
    else { if (!s.erradas.includes(ref)) s.erradas.push(ref); if (vezes < 3) s.fila.push(ref); }
    return vezes;
  }
  const avancar = s => { s.pos++; return atual(s); };

  return { POR_SESSAO, recuperacoes, pendentes, iniciar, atual, responder, avancar };
});
