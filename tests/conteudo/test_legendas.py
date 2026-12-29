"""Confere a origem, os tempos e a cobertura da legenda exibida pelo aluno."""
import json
from pathlib import Path
import sys

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts"))
import baixar_legendas as baixar  # noqa: E402

AULAS = json.loads((RAIZ / 'data/curso.json').read_text(encoding='utf-8'))['aulas']


def test_faixa_automatica_nao_aceita_traducao_do_youtube(monkeypatch, tmp_path):
    monkeypatch.setattr(baixar, 'PASTA', tmp_path)
    chamadas = []

    def executar(cmd, **kwargs):
        idiomas = cmd[cmd.index('--sub-langs') + 1].split(',')
        chamadas.append(idiomas)
        if '--write-auto-subs' in cmd and 'it' in idiomas:
            (tmp_path / 'video.it.vtt').write_text('tradução automática de outra língua')
        return baixar.subprocess.CompletedProcess(cmd, 0, '', '')

    monkeypatch.setattr(baixar.subprocess, 'run', executar)
    assert baixar.baixar(['yt-dlp'], 'video', 'it', None) == 'sem legenda'
    assert 'it' in chamadas[0] and chamadas[1] == ['it-orig']
    assert not (tmp_path / 'video.vtt').exists()


def test_legendas_publicadas_tem_fonte_tempos_e_traducao_coerentes():
    videos = {a['video']['id']: a['video'] for a in AULAS if a['video'].get('legenda')}
    assert set(videos) == {p.stem for p in (RAIZ / 'data/legendas').glob('*.json')}
    for vid, v in videos.items():
        fontes = [f for f in (RAIZ / 'legendas').glob(f'{vid}.*') if f.suffix in ('.srt', '.vtt')]
        assert len(fontes) == 1, vid
        ls = json.loads((RAIZ / f'data/legendas/{vid}.json').read_text(encoding='utf-8'))
        assert ls and all(0 <= x[0] < x[2] and 0 <= x[1] < x[2] and x[3].strip() for x in ls), vid
        assert all(a[0] <= b[0] and a[1] <= b[1] for a, b in zip(ls, ls[1:])), vid
        alvo = ls
        if v["lingua"] == "pt":
            alvo = [x for x in ls if x[6] == "it"]
            assert all(x[6] == "it" or (x[6] == "pt" and not x[4]) for x in ls)
            assert bool(alvo) == bool(v.get("bilingue"))
        traduzida = bool(alvo) and all(len(x) >= 5 and isinstance(x[4], str) and x[4].strip() for x in alvo)
        assert bool(v.get('traducao')) == traduzida, vid
        fonte_pt = RAIZ / f'legendas/pt/{vid}.tsv'
        automatica = traduzida and fonte_pt.read_text(encoding='utf-8').startswith('# automática\n')
        assert bool(v.get('traducaoAutomatica')) == automatica, vid


def test_trechos_selecionados_preservam_os_tempos_e_o_aviso():
    import build_legendas
    for aula in AULAS:
        video = aula['video']
        fonte = RAIZ / 'legendas' / (video['id'] + '.vtt')
        if not fonte.exists():
            continue
        texto = fonte.read_text(encoding='utf-8')
        parcial = 'Coverage: excerpts' in texto.split('\n\n', 1)[0].splitlines()
        assert parcial == bool(video.get('legendaParcial')), video['id']
        if parcial:
            assert video.get('bilingue') and video.get('traducao')
            linhas = json.loads((RAIZ / 'data/legendas' / (video['id'] + '.json')).read_text())
            assert [(x[1], x[2]) for x in linhas] == [
                (round(i, 2), round(f, 2)) for i, f, _ in build_legendas.cues(texto)
            ], video['id']


def test_exemplos_em_outros_idiomas_na_aula_de_falsos_amigos():
    aula = next(a for a in AULAS if a['video']['id'] == 'Vkam7SH2JVw')
    assert aula['video']['bilingue']
    ls = json.loads((RAIZ / 'data/legendas/Vkam7SH2JVw.json').read_text(encoding='utf-8'))
    por_frase = {x[3]: x for x in ls}
    pt = 'Ele me falou que é bravo.'
    assert por_frase[pt][4] == pt
    assert por_frase[pt][6] == 'mul'
    assert por_frase["eh uno. I'm currently studying Italian."][6] == 'mul'
    assert len(por_frase['Io pretendo che questo lavoro venga fatto bene.']) < 7


def test_trecho_longo_preserva_traducao_e_rejeita_corte_interno(tmp_path):
    import build_legendas
    import pytest

    fonte = tmp_path / 'exemplo.vtt'
    frase = 'Come stai oggi? Io sto bene e domani torno a casa con Marco.'
    fonte.write_text(f'WEBVTT\n\n00:00:05.000 --> 00:00:12.000\n{frase}\n', encoding='utf-8')
    opcoes = dict(separar_blocos=True, manter_tempos=True)
    linhas = build_legendas.convert(fonte, **opcoes)
    assert [linha[1:4] for linha in linhas] == [[5, 12, frase]]
    with pytest.raises(ValueError, match='pausa da pergunta'):
        build_legendas.convert(fonte, cuts=[8], **opcoes)


def test_aula_19_separa_exemplos_de_horas_da_explicacao_em_portugues():
    linhas = json.loads((RAIZ / 'data/legendas/bvbdz48YWuQ.json').read_text(encoding='utf-8'))
    assert [x[6] for x in linhas[:3]] == ['it', 'it', 'pt']
    assert not linhas[2][4]
    for frase, minimo in [('Mi scusi, che ore sono?', 6),
                          ("È l'una meno quindici.", 1),
                          ("È l'una meno un quarto.", 1)]:
        exemplos = [x for x in linhas if x[3] == frase]
        assert len(exemplos) >= minimo
        assert all(x[6] == 'it' and x[4].strip() for x in exemplos)


def test_aula_16_separa_pergunta_em_italiano_da_traducao_falada():
    linhas = json.loads((RAIZ / 'data/legendas/ZYao8P3rhgg.json').read_text(encoding='utf-8'))
    i = next(i for i, x in enumerate(linhas) if x[3] == 'Vós, onde ides?')
    assert linhas[i][6] == 'pt' and not linhas[i][4]
    assert [x[3] for x in linhas[i-2:i]] == ['Voi dove andate?'] * 2
    assert all(x[6] == 'it' and x[2] <= linhas[i][1] for x in linhas[i-2:i])


def test_aula_17_recupera_numeros_sem_ensinar_as_formas_incorretas():
    linhas = json.loads((RAIZ / 'data/legendas/iKtYcFCEf0Q.json').read_text(encoding='utf-8'))
    assert all('[Trecho pouco claro]' not in x[3] for x in linhas)
    assert all(x[0] >= x[1] for x in linhas), 'A legenda antecipou a resposta do desafio'
    italiano = {x[3] for x in linhas if x[6] == 'it' and x[4]}
    assert {'Quanti anni hai?', 'Sedici.', 'Ventuno.', 'Ho settantasette anni.',
            'Centootto.', 'Duemilatré.', 'Ci vediamo!'} <= italiano
    assert not any(erro in frase.lower() for frase in italiano for erro in ('diciasei', 'ventiuno'))
