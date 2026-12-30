from test_avaliacoes import abrir_av, importar_ok
from test_palacio_vivo import MANHA, sem_sobra


def test_memoria_externa_somente_por_escolha(pagina):
    pg, p = abrir_av(pagina)
    importar_ok(p)
    pg.abrir('memoria')
    p.click('#fu-gerar')
    assert 'SEGREDO-RESUMO' not in p.input_value('#fu-texto')
    p.check('#fu-avaliacoes')
    assert p.locator('#fu-texto').count() == 0
    p.check('#fu-metricas')
    p.click('#fu-gerar')
    texto = p.input_value('#fu-texto')
    assert 'SEGREDO-RESUMO' in texto and 'diasAtivos' in texto
    p.uncheck('#fu-avaliacoes')
    p.click('#fu-gerar')
    assert 'SEGREDO-RESUMO' not in p.input_value('#fu-texto')


def test_evolucao_meses_em_celular(pagina):
    pg = pagina(mobile=True, relogio=MANHA)
    p = pg.abrir('evolucao')
    p.wait_for_selector('#ev-mes')
    assert p.locator('#ev-mes option').count() == 12
    assert 'Do dia 1 ao dia 6' in p.inner_text('#app')
    p.select_option('#ev-mes', '2026-03')
    assert 'Do dia 1 ao dia 28' in p.inner_text('#app')
    assert sem_sobra(p)
    p.click('#ev-sinais summary')
    assert 'Nenhum sinal repetido' in p.inner_text('#ev-sinais')
    p.click('a[href="#mapa"]')
    p.wait_for_selector('#app h1')
    assert p.url.endswith('#mapa')
