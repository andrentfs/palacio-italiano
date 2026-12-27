/* Palácio do Italiano — nivelamento: por qual ambiente começar (ADR 0039).
   Sobe ou desce pelos 8 ambientes com questões que já existem no curso. Diz por onde começar; não dá nível, nota nem
   certificado. As respostas não viram evidência de estudo: o aluno ainda não fez aquelas aulas. Funções puras. */
(function (raiz, nome, fabrica) {
  const m = fabrica(raiz);
  if (typeof module === 'object' && module.exports) module.exports = m;
  else (raiz.Palacio = raiz.Palacio || {})[nome] = m;
})(typeof globalThis !== 'undefined' ? globalThis : this, 'nivelamento', function (raiz) {
  // quatro questões por ambiente, dos temas que mais separam quem já sabe de quem precisa da aula
  const QUESTOES = Object.freeze([
    ['a008-x2', 'a012-x2', 'a014-x2', 'a019-x2'],
    ['a026-x2', 'a032-x2', 'a038-x2', 'a037-x2'],
    ['a049-x2', 'a053-x2', 'a054-x2', 'a060-x2'],
    ['a063-x2', 'a066-x2', 'a072-x2', 'a080-x2'],
    ['a082-x2', 'a085-x2', 'a089-x2', 'a094-x2'],
    ['a096-x2', 'a103-x2', 'a106-x2', 'a110-x2'],
    ['a113-x2', 'a117-x2', 'a120-x2', 'a127-x2'],
    ['a132-x2', 'a133-x2', 'a137-x2', 'a139-x2'],
  ]);
  const PASSA = 3, FALHA = 2;                    // passa com 3 certas; para com 2 erradas
  const INICIO = Object.freeze({ pouco: 2, bastante: 4 });

  const novo = partida => ({ ambiente: INICIO[partida] || 2, respostas: [], passou: [], falhou: [] });
  const doAmbiente = (s, n) => s.respostas.filter(r => r.ambiente === n);

  /** Próxima questão, ou null quando já dá para recomendar. */
  function proxima(s) {
    if (s.fim) return null;
    return { ambiente: s.ambiente, q: QUESTOES[s.ambiente - 1][doAmbiente(s, s.ambiente).length] };
  }
  function responder(s, ok) {
    const p = proxima(s);
    if (!p) return s;
    s.respostas.push({ ambiente: p.ambiente, q: p.q, ok: !!ok });
    const d = doAmbiente(s, p.ambiente), certas = d.filter(r => r.ok).length, erradas = d.length - certas;
    if (certas >= PASSA) { s.passou.push(p.ambiente); if (p.ambiente === 8 || s.falhou.includes(p.ambiente + 1)) s.fim = true; else s.ambiente = p.ambiente + 1; }
    else if (erradas >= FALHA) { s.falhou.push(p.ambiente); if (p.ambiente === 1 || s.passou.includes(p.ambiente - 1)) s.fim = true; else s.ambiente = p.ambiente - 1; }
    return s;
  }
  /** Ambiente recomendado: o primeiro em que faltou base. Quem passou em todos começa pelo último. */
  function recomendado(s) {
    if (!s.fim) return null;
    return s.falhou.length ? Math.min(...s.falhou) : 8;
  }
  /** Aulas das questões erradas em ambientes que ele vai pular: valem uma visita. */
  function reforcar(s, aulaDa) {
    const r = recomendado(s);
    return [...new Set(s.respostas.filter(x => !x.ok && x.ambiente < r).map(x => aulaDa(x.q)))];
  }

  /** Aulas a partir do começo escolhido; as anteriores vão para o fim, sem sumir. */
  function ordenar(aulas, comeco) {
    const i = aulas.findIndex(a => a.id === comeco);
    return i > 0 ? [...aulas.slice(i), ...aulas.slice(0, i)] : aulas;
  }
  const valido = n => !!n && typeof n === 'object' && !Array.isArray(n) && n.v === 1 && Number.isInteger(n.comeco) && n.comeco >= 1 && typeof n.t === 'string' && !isNaN(Date.parse(n.t));

  return { QUESTOES, PASSA, FALHA, novo, proxima, responder, recomendado, reforcar, ordenar, valido };
});
