#!/usr/bin/env python3
"""Escolhe os trechos com a voz do professor para o ditado (ADR 0030) e para a sombra (ADR 0035) e grava data/ditados.json.

    python3 scripts/build_ditados.py            # gera data/ditados.json
    python3 scripts/build_ditados.py --verifica # só confere se o arquivo está em dia (sai com 1 se não)

Determinístico: o mesmo curso e as mesmas legendas (data/legendas/*.json) dão sempre o mesmo arquivo.

As legendas em italiano quase não têm ponto final: a frase nova só se reconhece pela maiúscula no meio da linha.
Por isso as frases são remontadas palavra por palavra:
- começa frase depois de . ? ! ou em palavra com maiúscula que também aparece em minúscula no curso (não é nome próprio);
- entram frases inteiras de 4 a 12 palavras e 1,4 a 7 s, em ritmo de fala possível, sem algarismos nem símbolos;
- até 6 por aula, afastadas 12 s ou mais, com preferência para palavras da regra e dos exemplos da aula;
- o áudio toca da primeira à última linha em que a frase aparece, inteiras: só a legenda sabe o tempo de cada linha, e cortar
  dentro dela cortaria a fala. Quando sobra fala de outra frase (até 3,5 s de cada lado), o item leva "folga" e a tela avisa;
  as que cabem certinho têm preferência;
- a tradução só acompanha quando a frase coincide com a linha da legenda (senão ficaria trocada).
"""
import json
import pathlib
import re
import sys
from collections import Counter

ROOT = pathlib.Path(__file__).resolve().parent.parent
POR_AULA = 6
MIN_PAL, MAX_PAL = 4, 12
MIN_DUR, MAX_DUR = 1.4, 7.0
AFASTAMENTO = 12.0
MARGEM = 0.25    # segundos antes do trecho, para não cortar a fala
MARGEM_FIM = 0.4 # e depois dele: a legenda costuma sumir um pouco antes de a pessoa terminar
SOBRA, TOL = 3.5, 0.35
LETRAS = "A-Za-zÀÈÉÌÍÒÓÙÚàèéìíòóùú"
FORA = re.compile(r"\biscriv|commenti|microfono|buon lavoro|video di oggi|questo video|nuovo video|\bcanale\b|\bcampanell|learnamo|vaporetto|patreon|instagram|\blink\b|sottotitoli|_", re.I)
POUCO_UTEIS = set("il lo la i gli le l un uno una di del della dei a al alla in nel con su per da e o che si è sono non mi ti ci vi ne io tu suo mio come molto più".split())
FIM_RUIM = set("il lo la i gli le l un uno una di del dello della dei degli delle a al allo alla ai agli alle in nel nella con su sul sulla per da dal dalla e o che si mi ti ci vi ne io come molto più se ma perché quando è sono ho ha senza tra fra ogni può possono usare dire voglio diciamo abbiamo usiamo avere eh alcuni".split())


def hash32(txt):
    """Igual a Palacio.frases.hash32: a versão muda se o texto muda."""
    h = 2166136261
    for c in txt:
        cp = ord(c)
        if cp > 0xFFFF:
            cp = 0xD800 + ((cp - 0x10000) >> 10)
        h ^= cp
        h = (h * 16777619) & 0xFFFFFFFF
    return h % 2147483646 + 1


def palavras(txt):
    return re.findall(f"[{LETRAS}]+", txt)


def vocabulario(aula):
    txt = " ".join([k for k, _ in aula.get("regra", [])] + aula.get("exemplos", [])).lower()
    return {w for w in palavras(txt) if w not in POUCO_UTEIS}


def minusculas(todas):
    c = Counter(w for cues in todas for q in cues for w in palavras(q[3]) if w[0].islower())
    return {w for w, n in c.items() if n >= 3}


def frases(cues, comuns):
    """Remonta as frases: lista de (ini, fim, texto, índices das linhas usadas, pontuação final)."""
    ws = []
    for i, q in enumerate(cues):
        toks, total = q[3].split(), max(1, len(q[3]))
        pos = 0
        for t in toks:
            a = q[1] + (q[2] - q[1]) * pos / total
            pos += len(t) + 1
            ws.append((t, a, q[1] + (q[2] - q[1]) * min(1, pos / total), i))
    out, cur = [], []

    def fecha(por_ponto):
        if cur:
            out.append((cur[0][1], cur[-1][2], " ".join(w[0] for w in cur), sorted({w[3] for w in cur}), por_ponto))
        cur.clear()

    for w in ws:
        m = re.search(f"[{LETRAS}]+", w[0])
        novo = bool(m and m[0][0].isupper() and m[0].lower() in comuns)
        if novo and cur and re.sub(r"\W", "", cur[-1][0]).lower() in FIM_RUIM:
            novo = False          # "la Rai", "a Roma": maiúscula no meio da frase
        if cur and (novo or w[1] - cur[-1][2] > 1.2):
            fecha(False)
        cur.append(w)
        if re.search(r"[.?!…]$", w[0]):
            fecha(True)
    fecha(False)
    return out


def permitida(q, pt_bilingue):
    """Linha que pode virar ditado. Aula pt bilíngue: só o italiano (x[6] == 'it'). Aula it: não 'mul', 'pt' nem 'en'."""
    tag = q[6] if len(q) > 6 else None
    return tag == "it" if pt_bilingue else tag not in ("mul", "pt", "en")


def corridas(cues, pt_bilingue):
    """Trechos contínuos de linhas permitidas: [(índice da primeira no vídeo, linhas)]. Linha proibida corta a frase."""
    out, ini = [], None
    for i in range(len(cues) + 1):
        if i < len(cues) and permitida(cues[i], pt_bilingue):
            if ini is None:
                ini = i
        elif ini is not None:
            out.append((ini, cues[ini:i]))
            ini = None
    return out


def candidatas(cues, comuns, pt_bilingue=False):
    r = []
    usaveis = [q for q in cues if permitida(q, pt_bilingue)]
    # Em legendas pontuadas, uma pausa ou maiúscula no meio da fala não encerra a frase.
    # O corte por maiúscula continua disponível nas transcrições sem pontuação.
    pontuadas = any(re.search(r"[.?!](?:\s|$)", q[3]) for q in usaveis)
    sentencas = [(off, s) for off, trecho in corridas(cues, pt_bilingue) for s in frases(trecho, comuns)]
    for off, (ini, fim, txt, linhas, pontuada) in sentencas:
        linhas = [i + off for i in linhas]          # índices de volta ao vídeo inteiro
        if (pontuadas and not pontuada) or txt.endswith("..."):
            continue
        # Uma lacuna do exercício não é uma resposta que o aluno possa ouvir.
        if "__" in txt or any("__" in q[3] or (len(q) > 4 and "__" in (q[4] or "")) for q in (cues[i] for i in linhas)):
            continue
        ws, dur = palavras(txt), fim - ini
        if not (MIN_PAL <= len(ws) <= MAX_PAL and MIN_DUR <= dur <= MAX_DUR):
            continue
        ritmo = len(txt) / dur
        if not 6 <= ritmo <= 22 or re.search(r"[\d\[\]♪#(){}/:;=+*…\"“”«»-]", txt):
            continue
        if FORA.search(txt):
            continue
        prim = palavras(txt)[0]
        if not (prim[0].isupper()) or (len(prim) > 2 and prim.isupper()) or ws[-1].lower() in FIM_RUIM or any(len(w) == 1 and w.lower() not in "aeoilcdsmtvèéò" for w in ws):
            continue
        txt = txt.strip(" ,")
        if txt[-1] not in ".?!":
            txt += "."
        pt = ""
        if len(linhas) == 1 and len(cues[linhas[0]]) > 4 and len(txt) >= 0.85 * len(cues[linhas[0]][3]):
            pt = cues[linhas[0]][4].strip()
        elif len(linhas) == 2 and len(txt) >= 0.88 * sum(len(cues[i][3]) for i in linhas) and all(len(cues[i]) > 4 for i in linhas):
            pt = " ".join(cues[i][4].strip() for i in linhas)
        a, b = cues[linhas[0]], cues[linhas[-1]]
        de, ate = (a[5][0] if len(a) > 5 else a[1]), (b[5][1] if len(b) > 5 else b[2])
        if ini - de > SOBRA or ate - fim > SOBRA:
            continue
        if (not pt or not pontuada) and (ini - de > TOL or ate - fim > TOL):
            continue              # pedaço sem tradução própria e com outra fala junto: em geral é meia frase
        # A margem de reprodução pode ocupar silêncio, mas não a explicação em outro idioma.
        inicio, final = max(0.0, de - MARGEM), ate + MARGEM_FIM
        anterior, seguinte = linhas[0] - 1, linhas[-1] + 1
        if anterior >= 0 and not permitida(cues[anterior], pt_bilingue):
            inicio = max(inicio, min(de, cues[anterior][2]))
        if seguinte < len(cues) and not permitida(cues[seguinte], pt_bilingue):
            final = min(final, max(ate, cues[seguinte][1]))
        r.append({"ini": ini, "fim": fim, "de": de, "ate": ate, "recorte": (inicio, final),
                  "folga": ini - de > TOL or ate - fim > TOL, "en": txt, "pt": pt, "ws": {w.lower() for w in ws}})
    return r


def pt_bilingue(aula):
    video = aula.get("video") or {}
    return video.get("lingua") == "pt" and video.get("bilingue") is True


def escolher(aula, cues, comuns):
    vocab = vocabulario(aula)
    cands = candidatas(cues, comuns, pt_bilingue(aula))
    for x in cands:
        x["pontos"] = min(3, len(x["ws"] & vocab)) + (1.5 if x["pt"] else 0) + (0 if x["folga"] else 2.5)
    cands.sort(key=lambda x: (-x["pontos"], x["ini"]))
    sel, textos = [], set()
    for x in cands:
        if len(sel) >= POR_AULA:
            break
        if x["en"].lower() not in textos and all(abs(x["ini"] - y["ini"]) >= AFASTAMENTO for y in sel):
            sel.append(x)
            textos.add(x["en"].lower())
    return sorted(sel, key=lambda x: x["ini"])


def montar():
    curso = json.loads((ROOT / "data" / "curso.json").read_text(encoding="utf-8"))
    leg = {}
    for a in curso["aulas"]:
        arq = ROOT / "data" / "legendas" / f"{a['video']['id']}.json"
        # aulas em português só servem de ditado quando são bilíngues (então só o italiano conta: ver permitida)
        if arq.exists() and (a["video"].get("lingua") != "pt" or pt_bilingue(a)):
            leg[a["id"]] = json.loads(arq.read_text(encoding="utf-8"))
    # as palavras comuns vêm só das aulas em italiano, como antes
    por_id = {a["id"]: a for a in curso["aulas"]}
    comuns = minusculas(v for k, v in leg.items() if not pt_bilingue(por_id[k]))
    out, sem = {}, []
    for a in curso["aulas"]:
        if a["id"] not in leg:
            sem.append(a["num"])
            continue
        itens = []
        for x in escolher(a, leg[a["id"]], comuns):
            inicio, final = x["recorte"]
            itens.append({"id": f"D:{a['id']}:{int(round(x['ini'] * 10))}", "vid": a["video"]["id"], "ini": round(inicio, 2),
                          "fim": round(final, 2), "en": x["en"], "pt": x["pt"], "v": hash32(x["en"]), **({"folga": True} if x["folga"] else {})})
        if itens:
            out[str(a["id"])] = itens
        else:
            sem.append(a["num"])
    return {"v": 1, "aulas": out}, sem


def main(argv):
    dados, sem = montar()
    texto = json.dumps(dados, ensure_ascii=False, separators=(",", ":")) + "\n"
    alvo = ROOT / "data" / "ditados.json"
    if "--verifica" in argv:
        if not alvo.exists() or alvo.read_text(encoding="utf-8") != texto:
            print("data/ditados.json está desatualizado: rode scripts/build_ditados.py")
            return 1
        return 0
    alvo.write_text(texto, encoding="utf-8")
    n = sum(len(v) for v in dados["aulas"].values())
    print(f"ok: {n} trechos em {len(dados['aulas'])} aulas; {sum(bool(t['pt']) for v in dados['aulas'].values() for t in v)} com tradução; aulas sem trecho: {sem}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
