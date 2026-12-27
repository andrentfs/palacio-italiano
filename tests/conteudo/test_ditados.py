"""Ditado e sombra com trechos do vídeo (ADR 0030 e 0035): o gerador é determinístico e só deixa passar frase inteira."""
import json
import pathlib
import subprocess
import sys

RAIZ = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts"))
import build_ditados as bd  # noqa: E402

AULA = {"id": 1, "regra": [["lavoro", "verbo"]], "exemplos": ["Lavoro in una banca."]}


def cue(ini, fim, es, pt=""):
    return [ini - 0.05, ini, fim, es, pt]


def textos(cues):
    return [x["en"] for x in bd.candidatas(cues, set())]


def test_hash32_igual_ao_do_javascript():
    for txt in ["Dov’è?", "Così è, perché sì!", "It's “quoted” — and 🙂 here."]:
        js = subprocess.run(["node", "-e", f"console.log(require('./assets/core/frases.js').hash32({json.dumps(txt)}))"],
                            cwd=RAIZ, capture_output=True, text=True, check=True).stdout.strip()
        assert bd.hash32(txt) == int(js), txt


def test_so_passa_frase_inteira_do_tamanho_certo():
    assert textos([cue(10, 13, "Lavoro in una banca grande.")]) == ["Lavoro in una banca grande."]
    assert textos([cue(10, 13, "lavoro in una banca grande.")]) == []      # começa no meio da frase
    assert textos([cue(10, 13, "Lavoro in una banca di")]) == []           # termina no meio
    assert textos([cue(10, 13, "Oggi sì.")]) == []                          # curta
    assert textos([cue(10, 30, "Lavoro in una banca grande.")]) == []      # lenta demais
    assert textos([cue(10, 13, "[Musica] Lavoro in una banca.")]) == []


def test_remonta_a_frase_partida_em_duas_legendas():
    assert textos([cue(10, 11.5, "Mio fratello lavora"), cue(11.5, 13, "in un ospedale.")]) == ["Mio fratello lavora in un ospedale."]


def test_escolhe_ate_o_limite_e_afasta_no_tempo():
    cues = [cue(10 + 6 * k, 13 + 6 * k, f"Lavoro a {n} tutti i giorni.") for k, n in enumerate("casa Milano Torino Napoli Bari Pisa Roma Genova Verona Lecce Palermo Trieste Parma Modena".split())]
    r = bd.escolher(AULA, cues, set())
    assert 1 < len(r) <= bd.POR_AULA
    assert all(b["ini"] - a["ini"] >= bd.AFASTAMENTO for a, b in zip(r, r[1:]))


def test_arquivos_gerados_estao_em_dia():
    for script in ("build_ditados.py",):
        r = subprocess.run([sys.executable, f"scripts/{script}", "--verifica"], cwd=RAIZ, capture_output=True, text=True)
        assert r.returncode == 0, r.stdout + r.stderr
