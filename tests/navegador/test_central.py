"""Central, professor, atalhos e continuar no navegador. Dependem da integração das rotas e do bloco do início no app."""
from test_palacio_vivo import MANHA, estado, sem_sobra


def test_roteiro_persiste_e_nao_muda_a_agenda(pagina):
    pg = pagina(estado=estado((1, 2, 3), erros={'a003-x1': 2}), relogio=MANHA)
    p = pg.abrir('central')
    antes = pg.estado()
    p.select_option('#ct-min', '40')
    p.wait_for_selector('h2:has-text("40 min")')
    p.click('#ct-iniciar')
    p.wait_for_selector('#ct-ir[href="#revisar"]')
    p.click('#ct-ok')
    p.wait_for_selector('#ct-ir[href="#treino"]')
    p.reload()
    p.wait_for_selector('#ct-ir[href="#treino"]')
    assert 'Etapa 2 de' in p.inner_text('#app')
    e = pg.estado()
    assert e['central']['roteiro']['i'] == 1
    assert [x['h'] for x in e['central']['historico']] == ['revisar']
    assert e['fsrs'] == antes['fsrs'] and e['eventos'] == antes['eventos']
    assert [k for k, a in e['aulas'].items() if a['status'] == 'concluido'] == ['1', '2', '3']
    p.once('dialog', lambda d: d.accept())
    p.click('#ct-fim')
    p.wait_for_selector('#ct-iniciar')
    assert pg.estado()['central']['roteiro'] is None


def test_professor_mostra_erros_e_muda_com_o_objetivo(pagina):
    pg = pagina(estado=estado((1, 2, 3), erros={'a003-x1': 3}), relogio=MANHA, mobile=True)
    p = pg.abrir('professor')
    assert 'Aula 3' in p.inner_text('#ct-diagnostico')
    assert p.locator('#ct-dicas a[href="#treino"]').count() == 1
    p.select_option('#ct-objetivo', 'viagem')
    p.wait_for_selector('#ct-dicas a[href="#guia"]')
    assert p.locator('#ct-dicas a[href="#viagem"]').count() == 1
    assert pg.estado()['central']['objetivo'] == 'viagem'
    assert sem_sobra(p)


def test_estudar_agora_abre_pelo_professor(pagina):
    pg = pagina(estado=estado((1, 2, 3)), relogio=MANHA)
    p = pg.abrir('professor')
    p.click('[data-act=es-ir]')
    p.wait_for_function("location.hash === '#revisar'")
    p.evaluate("location.hash = 'continuar'")
    p.wait_for_selector('#ct-retomar a:first-child[href="#revisar"]')
    assert 'sessão' in p.inner_text('#ct-retomar a:first-child')


def test_atalhos_aparecem_no_inicio_na_ordem_escolhida(pagina):
    pg = pagina(estado=estado((1,)), relogio=MANHA, mobile=True)
    p = pg.abrir('atalhos')
    assert p.locator('[data-atalho]').count() == 5 and p.is_disabled('#ct-adicionar')
    p.click('[data-atalho=professor] [data-mover=remover]')
    p.wait_for_selector('[data-atalho=professor]', state='detached')
    p.select_option('#ct-novo', 'verbos')
    p.click('#ct-adicionar')
    p.wait_for_selector('[data-atalho=verbos]')
    p.click('[data-atalho=verbos] [data-mover=subir]')
    p.wait_for_selector('[data-atalho=verbos] + [data-atalho=caderno]')
    ordem = ['falar', 'ouvido', 'dicionario', 'verbos', 'caderno']
    assert pg.estado()['central']['atalhos'] == ordem
    assert sem_sobra(p)
    pg.abrir('palacio')
    p.wait_for_selector('#ct-inicio')
    assert p.eval_on_selector_all('#ct-inicio [data-atalho]', 'xs => xs.map(x => x.dataset.atalho)') == ordem
    assert p.locator('#ct-inicio button').count() == 0
    assert p.get_attribute('#ct-inicio .vj-lista a', 'href') == '#aula-2'
    assert sem_sobra(p)


def test_continuar_leva_a_aula_aberta(pagina):
    e = estado((1,))
    e['aulas']['2'] = {'viu': True, 'pct': 90, 'status': 'pendente', 'voz': {}}
    pg = pagina(estado=e, relogio=MANHA)
    p = pg.abrir('continuar')
    p.click('#ct-retomar a')
    p.wait_for_function("location.hash === '#aula-2'")
    assert 'central' not in pg.estado(), 'só olhar não grava preferência'
