/* Regras compartilhadas pela aula, pelo ditado e pelas revisões. */
(function (raiz, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else (raiz.Palacio = raiz.Palacio || {}).pratica = api;
})(globalThis, function () {
  // A resposta faz parte da gravação da tentativa. Reabrir a aula só reapresenta o resultado.
  function respostaAtual(s, getEx) {
    const a = s.respostaAtual;
    if (!a || a.pos !== s.pos || a.ref !== s.fila?.[s.pos]) return null;
    const ex = getEx(a.ref)?.ex;
    return ex && a.v === (ex.v || null) && typeof a.given === 'string' && typeof a.ok === 'boolean' ? a : null;
  }
  const norm = s => String(s).normalize('NFC').toLowerCase().replace(/[’‘ʼ`]/g, "'").replace(/[^a-z0-9à-ÿ' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const sameText = (a, b) => norm(a) === norm(b);
  function hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function perm(n, seed) {
    const a = [...Array(n).keys()]; let x = seed || 1;
    for (let i = n - 1; i > 0; i--) { x = (Math.imul(x, 1103515245) + 12345) >>> 0; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    if (n > 1 && a.every((v, i) => v === i)) a.push(a.shift());
    return a;
  }
  function compareWords(target, heard, esc) {
    const t = norm(target).split(' ').filter(Boolean), h = norm(heard).split(' ').filter(Boolean);
    const L = Array.from({ length: t.length + 1 }, () => Array(h.length + 1).fill(0));
    for (let i = t.length - 1; i >= 0; i--) for (let j = h.length - 1; j >= 0; j--) L[i][j] = t[i] === h[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const hit = new Set(); let i = 0, j = 0;
    while (i < t.length && j < h.length) { if (t[i] === h[j]) { hit.add(i); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    return { score: t.length ? Math.round(100 * hit.size / t.length) : 0, html: t.map((w, k) => hit.has(k) ? `<mark>${esc(w)}</mark>` : `<s>${esc(w)}</s>`).join(' ') };
  }
  function confere(e, given) {
    if (['escolha', 'cena', 'parada'].includes(e.tipo)) return given === e.resposta;
    if (e.tipo === 'ordem') return sameText(given, e.palavras.join(' '));
    if (e.tipo === 'ditado') return sameText(given, e.en);
    return e.resposta.some(r => sameText(given, r));
  }

  return { respostaAtual, sameText, compareWords, confere, hash, perm };
});
