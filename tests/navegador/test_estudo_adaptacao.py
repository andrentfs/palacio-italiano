"""Regressão P2: adaptação conservadora e explicável no Estudar agora."""
from test_estudar import AULAS, SEGUNDA, com_plano, estado, salvo


def _ev(eid, t, ok, **extra):
    return {'id': eid, 't': t, 'k': 'tentativa', 'q': 'a001-x1', 'aula': 1, 'ctx': 'aula', 'n': 1, 'ok': ok, 'assist': False, **extra}


def test_baixo_desempenho_adapta_carga_preserva_nivelamento_metas_e_fsrs(pagina):
    st = estado(n=3, **com_plano(bloco=90, conversa=True))
    st['nivelamento'] = {'v': 1, 't': SEGUNDA, 'comeco': 41}
    st['erros'] = {**{f'a001-x{i}': 1 for i in range(1, 6)}, 'a002-x1': 1}
    st['eventos'] = [_ev(f'e{i}', '2026-12-06T12:00:00.000Z', i <= 3) for i in range(1, 9)]
    st['fsrs']['revlog'] = [
        {'aula': 1, 't': '2026-12-05T12:00:00.000Z', 'nota': 1},
        {'aula': 2, 't': '2026-12-06T12:00:00.000Z', 'nota': 1},
    ]
    cartoes_antes = dict(st['fsrs']['cartoes'])

    p = pagina(estado=st, relogio=SEGUNDA).abrir('palacio')
    p.wait_for_selector('#est-ajuste')
    itens = [x.split('\n')[0] for x in p.locator('.est-plano li').all_inner_texts()]
    assert 'Rever 3 aulas' in itens and 'Refazer 6 erros' in itens
    aulas_na_sessao = [x for x in itens if x.startswith('Aula ')]
    assert aulas_na_sessao == [f'Aula 41: {AULAS[41]["titulo"]}'], f'esperava 1 aula na ordem nivelada, veio {itens}'
    assert itens[-1] == 'Conversar com a IA'
    ajuste = p.inner_text('#est-ajuste')
    assert p.get_attribute('#est-ajuste', 'data-modo') == 'consolidar'
    assert 'Carga reduzida para consolidar' in ajuste and 'FSRS' in ajuste

    # Também aparece de forma consistente no #plano, sem reduzir dias nem meta configurada
    p.evaluate("location.hash = '#plano'")
    p.wait_for_selector('.est-plano-caixa #est-ajuste')
    s = salvo(p)
    assert s['plano']['config']['dias'] == [0, 180, 180, 180, 180, 180, 180]
    assert s['plano']['config']['bloco'] == 90
    assert s['fsrs']['cartoes'] == cartoes_antes


def test_tempo_restante_curto_no_plano_e_escolha_explicita_sao_explicados(pagina):
    st = estado(n=3, **com_plano(ativo=155 * 60, bloco=50))
    p = pagina(estado=st, relogio=SEGUNDA).abrir('palacio')
    p.wait_for_selector('#est-ajuste')
    assert p.locator('[data-act=es-min]').all_inner_texts() == ['10 min', '20 min', '25 min\ndo plano']
    assert p.get_attribute('[data-act=es-min][data-m="25"]', 'aria-pressed') == 'true'
    assert '25 min que faltam hoje' in p.inner_text('#est-ajuste')

    # Escolha explícita de 10 min é respeitada sem alterar o plano
    p.click('[data-act=es-min][data-m="10"]')
    assert p.get_attribute('[data-act=es-min][data-m="10"]', 'aria-pressed') == 'true'
    assert 'Aula' not in p.inner_text('.est-plano')
    assert 'Tempo curto (10 min)' in p.inner_text('#est-ajuste')
    p.click('[data-act=es-ir]')
    p.wait_for_selector('.guia-in')
    s = salvo(p)
    assert s['estudo']['atual']['minutos'] == 10
    assert s['plano']['config']['dias'] == [0, 180, 180, 180, 180, 180, 180]


def test_contestados_nao_reduzem_e_limite_ia_20min_mantido_em_consolidacao(pagina):
    # Erros contestados + acertos independentes -> modo normal (sem aviso de redução)
    st_ok = estado(n=3)
    st_ok['eventos'] = (
        [_ev(f'e{i}', '2026-12-06T12:00:00.000Z', True) for i in range(1, 7)]
        + [_ev(f'e{i}', '2026-12-06T12:05:00.000Z', False, contestada=True) for i in range(7, 15)]
    )
    p1 = pagina(estado=st_ok, relogio=SEGUNDA).abrir('palacio')
    p1.wait_for_selector('.est-plano li:nth-child(4)')
    assert p1.locator('#est-ajuste').count() == 0

    # Em 20 min com objetivo fala e 30 conversas (perfil = 20 min) + consolidação, IA continua limitada a 5 min
    st_cons = estado(n=6, **com_plano(conversa=True, objetivo='fala'))
    st_cons['conversaIa'] = {'v': 1, 'n': 30, 'ultima': '2026-12-01'}
    st_cons['erros'] = {**{f'a001-x{i}': 1 for i in range(1, 6)}, 'a002-x1': 1}
    st_cons['eventos'] = [_ev(f'e{i}', '2026-12-06T12:00:00.000Z', False) for i in range(1, 7)]
    p2 = pagina(estado=st_cons, relogio=SEGUNDA).abrir('palacio')
    p2.wait_for_selector('[data-act=es-min][data-m="20"]')
    p2.click('[data-act=es-min][data-m="20"]')
    p2.wait_for_selector('#est-ajuste')
    txt_plano = p2.inner_text('.est-plano')
    assert 'Conversar com a IA\n5 min' in txt_plano
    assert 'Rever 3 aulas' in txt_plano and 'Refazer 6 erros' in txt_plano


def test_treino_na_sessao_adaptada_e_layout_mobile_sem_estouro(pagina):
    st = estado(n=3, **com_plano(bloco=50))
    st['nivelamento'] = {'v': 1, 't': SEGUNDA, 'comeco': 41}
    st['erros'] = {f'a001-x{i}': 1 for i in range(1, 5)}
    st['eventos'] = [_ev(f'e{i}', '2026-12-06T12:00:00.000Z', i <= 5) for i in range(1, 9)]
    p = pagina(estado=st, relogio=SEGUNDA).abrir('palacio')
    p.set_viewport_size({'width': 360, 'height': 700})
    p.wait_for_selector('#est-ajuste')
    assert p.evaluate('document.documentElement.scrollWidth <= 360')

    p.click('[data-act=es-ir]')
    p.wait_for_selector('.guia-in')
    assert p.evaluate('location.hash') == '#revisar'
    p.click('#guia [data-act=es-prox]')
    p.wait_for_function("location.hash === '#treino'")
    assert 'Refazer 4 erros' in p.inner_text('#guia')
    assert p.evaluate('document.documentElement.scrollWidth <= 360')
    p.click('#guia [data-act=es-prox]')
    p.wait_for_function("location.hash === '#aula-41'")
