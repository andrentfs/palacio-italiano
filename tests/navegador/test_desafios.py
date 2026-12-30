"""Desafios semanais locais, conquistas em PNG local e certificado pessoal imprimível."""
from test_palacio_vivo import CURSO, MANHA, estado, sem_sobra


def test_desafios_semanais_usam_dados_existentes_sem_persistir(pagina):
    e = estado((1, 2),
        escuta={'v': 1, 'dias': {'2026-12-06': [900, 0], '2026-11-20': [3600, 0]}},
        fala={'v': 1, 'dias': {'2026-12-05': {'n': 15, 's': 90}}, 'cartoes': {}, 'conversas': {}, 'sons': {}, 'minutos': []})
    e['aulas']['1']['data'] = '2026-12-05'
    e['aulas']['2']['data'] = '2026-11-20'
    e['fluencia'] = {'v': 1, 'diario': {'2026-12-06': 'Ciao!', '2026-12-04': 'Bene.'}, 'notas': '', 'meta': 5, 'dias': [], 'cenas': {}, 'sons': {}, 'desafios': {}}

    pg = pagina(estado=e, relogio=MANHA, mobile=True)
    p = pg.abrir('desafios')
    p.set_viewport_size({'width': 320, 'height': 700})
    antes = pg.estado()

    assert p.locator('#df-metas a').count() == 6
    assert '15/15' in p.inner_text('[data-meta="escuta"]')
    assert '15/15' in p.inner_text('[data-meta="falas"]')
    assert '2/2' in p.inner_text('[data-meta="escrita"]')
    assert '1/3' in p.inner_text('[data-meta="aulas"]')
    assert p.locator('#df-certificado').count() == 0
    assert p.locator('#df-cert-bloqueado').count() == 1
    assert sem_sobra(p)
    assert pg.estado() == antes


def test_conquistas_geram_png_local_sem_rede_nem_estado(pagina):
    e = estado((1, 2), acervo={'v': 1, 'favoritos': [], 'recentes': [], 'listas': [], 'concluidas': ['roma']})
    pg = pagina(estado=e, relogio=MANHA, mobile=True)
    p = pg.abrir('conquistas')
    p.set_viewport_size({'width': 320, 'height': 700})
    antes = pg.estado()

    assert p.evaluate('document.querySelector("canvas").width') == 1200
    assert p.get_attribute('#df-png', 'href').startswith('data:image/png;base64,')
    assert '2 aulas concluídas' in p.get_attribute('canvas', 'aria-label')

    p.select_option('#df-card', '1')
    assert '1 missão cumprida' in p.get_attribute('canvas', 'aria-label')
    assert sem_sobra(p)
    assert pg.estado() == antes
    assert not pg.externos


def test_conquistas_vazias_nao_mostram_canvas(pagina):
    pg = pagina(relogio=MANHA, mobile=True)
    p = pg.abrir('conquistas')
    assert p.locator('#df-raiz canvas').count() == 0
    assert p.locator('#df-png').count() == 0
    assert p.locator('#df-lista a').count() == 8


def test_certificado_so_abre_ao_concluir_curso(pagina):
    e = estado(tuple(CURSO), acervo={'v': 1, 'favoritos': [], 'recentes': [], 'listas': [], 'concluidas': []})
    pg = pagina(estado=e, relogio=MANHA, init='window.__print=0; window.print=()=>window.__print++;')
    p = pg.abrir('desafios')
    antes = pg.estado()

    p.wait_for_selector('#df-certificado')
    texto = p.inner_text('#df-certificado')
    assert str(len(CURSO)) in texto
    assert 'sem validade oficial' in texto.lower()
    p.fill('#df-nome', 'Maria Rossi')
    p.click('#df-imprimir')
    assert p.evaluate('window.__print') == 1
    assert pg.estado() == antes
