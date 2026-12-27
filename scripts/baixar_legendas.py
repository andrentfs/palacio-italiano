#!/usr/bin/env python3
"""Baixa as legendas dos vídeos do curso para legendas/<vídeo>.vtt. Rode no seu computador (o YouTube bloqueia servidores).

  pip install yt-dlp                                   (ou: brew install yt-dlp)
  python3 scripts/baixar_legendas.py                   baixa o que falta
  python3 scripts/baixar_legendas.py --cookies chrome  usa a sessão do seu navegador, se o YouTube pedir login
  python3 scripts/baixar_legendas.py --aulas 21-48     só estas aulas

Aulas 1 a 20: legenda em português. Da 21 em diante: em italiano. A legenda feita por gente vem antes da automática.
Pode parar (Ctrl+C) e rodar de novo: o que já foi baixado é pulado. No fim, sai legendas-italiano.zip na raiz do projeto.
"""
import argparse, json, pathlib, shutil, subprocess, sys, time, zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
PASTA = ROOT / "legendas"
# Uma faixa automática "it" pode ser tradução de áudio inglês. Só aceitamos ASR original.
LINGUAS = {"it": ("it,it-IT", "it-orig"), "pt": ("pt-BR,pt,pt-PT", "pt-orig,pt-BR-orig,pt-PT-orig")}
ESPERA, MAX_429 = 4, 5


def ytdlp():
    exe = shutil.which("yt-dlp")
    if exe: return [exe]
    try:
        import yt_dlp  # noqa: F401
        return [sys.executable, "-m", "yt_dlp"]
    except ImportError:
        sys.exit("Falta o yt-dlp. Instale com: pip install yt-dlp")


def baixar(cmd, vid, lingua, cookies):
    """Devolve 'manual', 'automática', 'sem legenda' ou 'bloqueado'."""
    for tipo, op, langs in (("manual", "--write-subs", LINGUAS[lingua][0]), ("automática", "--write-auto-subs", LINGUAS[lingua][1])):
        for antigo in PASTA.glob(f"{vid}.*.vtt"): antigo.unlink()
        r = subprocess.run([*cmd, "--ignore-config", "--no-playlist", "--skip-download", op, "--sub-langs", langs, "--sub-format", "vtt", "--no-warnings", "--sleep-requests", "1",
                            *(["--cookies-from-browser", cookies] if cookies else []), "-o", str(PASTA / "%(id)s.%(ext)s"), f"https://www.youtube.com/watch?v={vid}"],
                           capture_output=True, text=True, encoding="utf-8", errors="replace")
        achados = {f.name[len(vid) + 1:-4]: f for f in PASTA.glob(f"{vid}.*.vtt")}
        for l in langs.split(","):
            if l in achados:
                achados.pop(l).replace(PASTA / f"{vid}.vtt")
                for f in achados.values(): f.unlink()
                return tipo
        saida = r.stdout + r.stderr
        if "429" in saida or "not a bot" in saida: return "bloqueado"
        if r.returncode: print("    " + (saida.strip().splitlines() or ["erro sem mensagem"])[-1][:160])
    return "sem legenda"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--cookies", help="navegador com sessão no YouTube: chrome, edge, firefox, safari")
    ap.add_argument("--aulas", help="uma aula (30) ou um intervalo (21-48)")
    a = ap.parse_args()
    de, ate = 1, 9999
    if a.aulas: de, ate = [int(x) for x in (a.aulas.split("-") * 2)[:2]]
    aulas = [x for x in json.loads((ROOT / "data/curso.json").read_text(encoding="utf-8"))["aulas"] if de <= x["num"] <= ate]
    PASTA.mkdir(exist_ok=True)
    cmd, sem, bloqueios = ytdlp(), [], 0
    for x in aulas:
        vid = x["video"]["id"]
        if (PASTA / f"{vid}.vtt").exists(): continue
        while True:
            r = baixar(cmd, vid, x["video"]["lingua"], a.cookies)
            if r != "bloqueado": break
            bloqueios += 1
            if bloqueios > MAX_429: sys.exit("O YouTube está limitando os pedidos. Espere uma hora e rode de novo, de preferência com --cookies chrome.")
            print(f"  o YouTube pediu calma: esperando {30 * bloqueios} s"); time.sleep(30 * bloqueios)
        print(f"aula {x['num']:>3} {vid}: {r}", flush=True)
        if r == "sem legenda": sem.append(x["num"])
        time.sleep(ESPERA)
    prontos = sorted(PASTA.glob("*.vtt"))
    with zipfile.ZipFile(ROOT / "legendas-italiano.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for f in prontos: z.write(f, f"legendas/{f.name}")
    print(f"\n{len(prontos)} legendas em legendas-italiano.zip." + (f" Sem legenda: aulas {sem}." if sem else ""))


if __name__ == "__main__":
    main()
