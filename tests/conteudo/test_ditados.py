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


def test_piloto_tem_legenda_traduzida_perguntas_e_ditados_com_audio_do_video():
    curso = json.loads((RAIZ / "data/curso.json").read_text())
    aula = next(a for a in curso["aulas"] if a["id"] == 21)
    vid = aula["video"]["id"]
    linhas = json.loads((RAIZ / f"data/legendas/{vid}.json").read_text())
    assert linhas and all(x[4].strip() for x in linhas)
    assert len(aula["paradas"]) >= 2
    trechos = json.loads((RAIZ / "data/ditados.json").read_text())["aulas"]["21"]
    assert len(trechos) >= 4
    for t in trechos:
        assert t["vid"] == vid and t["pt"] and t["v"] == bd.hash32(t["en"])
        assert any(x[3:5] == [t["en"], t["pt"]] and t["ini"] <= x[1] < x[2] <= t["fim"] for x in linhas)


def test_nao_extrai_fragmento_sem_pontuacao_quando_sobra_fala():
    assert not textos([[10, 12, 15, "In particolare non raddoppiano", "Em particular, não se duplica", [10, 15]]])


def test_pausa_no_meio_da_frase_nao_inventa_ponto_final():
    linhas = [cue(0, 3, "Oggi devo preparare la cena."), cue(5, 8, "Ho molti amici ma oggi non ne ho invitato"),
              cue(10, 11, "nessuno.")]
    assert textos(linhas) == ["Oggi devo preparare la cena."]


def cue_tag(ini, fim, es, tag, pt="Traduzido"):
    return [ini - 0.05, ini, fim, es, pt, [ini - 0.05, fim + 0.05], tag]


def test_aula_pt_bilingue_so_usa_linhas_em_italiano():
    linhas = [cue_tag(10, 13, "Lavoro in una banca grande.", "it"), cue_tag(14, 17, "Oggi parliamo del lavoro.", "pt"),
              cue_tag(18, 21, "Mia sorella lavora in una banca.", "it")]
    assert [x["en"] for x in bd.candidatas(linhas, set(), True)] == ["Lavoro in una banca grande.", "Mia sorella lavora in una banca."]


def test_linha_em_portugues_corta_a_frase_em_vez_de_entrar_nela():
    linhas = [cue_tag(10, 11, "Mio fratello lavora", "it"), cue_tag(11.5, 12.5, "ma questo non", "pt"),
              cue_tag(13, 14, "in un ospedale.", "it")]
    assert bd.candidatas(linhas, set(), True) == []


def test_aula_it_tira_linhas_mul_pt_e_en():
    linhas = [cue_tag(10, 13, "Lavoro in una banca grande.", "pt"), cue_tag(14, 17, "Oggi parliamo del lavoro.", "en"),
              cue_tag(18, 21, "Oggi parliamo del lavoro in banca.", "mul"), cue_tag(22, 25, "Mia sorella lavora in una banca.", "it")]
    assert [x["en"] for x in bd.candidatas(linhas, set())] == ["Mia sorella lavora in una banca."]


def test_escolher_inclui_aula_pt_bilingue_so_com_italiano():
    aula = {"id": 900, "regra": [], "exemplos": [], "video": {"id": "x", "lingua": "pt", "bilingue": True}}
    linhas = [cue_tag(10 + 6 * k, 13 + 6 * k, f"Lavoro a {n} tutti i giorni.", "it") for k, n in enumerate("casa Milano Torino Napoli".split())]
    assert bd.pt_bilingue(aula) and not bd.pt_bilingue({"video": {"lingua": "pt"}})
    assert {x["en"] for x in bd.escolher(aula, linhas, set())} <= {x[3] for x in linhas}


def test_lacuna_na_fala_ou_na_traducao_nao_vira_ditado():
    assert not textos([cue(1, 5, "Il professore mi ha detto ___ fare i compiti.")])
    assert not textos([cue(1, 5, "Il professore mi ha detto m fare i compiti.", "O professor ___ fazer a tarefa.")])
    assert not textos([cue(1, 3, "Il professore mi ha detto", "O professor ___"),
                       cue(3, 5, "di fare i compiti.", "fazer a tarefa.")])


def test_margem_do_ditado_para_antes_da_explicacao_em_outro_idioma():
    linhas = [cue_tag(7, 9.9, "Repita comigo.", "pt"),
              cue_tag(10, 13, "Lavoro in una banca grande.", "it"),
              cue_tag(13.2, 15, "Agora é sua vez.", "pt")]
    frase, = bd.candidatas(linhas, set(), True)
    assert frase["recorte"] == (9.9, 13.2)
