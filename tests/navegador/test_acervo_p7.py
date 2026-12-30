from test_palacio_vivo import sem_sobra


def test_busca_e_nivel_persistem_ao_voltar_da_historia(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('biblioteca')
    p.select_option('#fu-nivel', 'C1')
    assert p.locator('.vj-lista a:visible').count() == 20
    p.fill('#fu-busca', 'futuro del museo')
    p.click('a[href="#historia-futuri"]')
    p.click('#fu-escolhas button:first-child')
    p.click('#fu-caminho button:first-child')
    p.click('a:has-text("Voltar à biblioteca")')
    p.wait_for_selector('#fu-nivel')
    assert p.input_value('#fu-nivel') == 'C1'
    assert p.locator('.vj-lista a:visible').count() == 1
    p.click('.p7-filtros button')
    assert p.locator('.vj-lista a:visible').count() == 100
    assert sem_sobra(p)


def test_novos_favoritos_e_filtros_de_viagem(pagina):
    pg = pagina()
    p = pg.abrir('acervo')
    p.select_option('#tipo-acervo', 'simulados')
    assert p.locator('[data-item]').count() == 30
    p.click('[data-item="simulados-mercato"] button')
    p.reload()
    p.select_option('#filtro-acervo', 'favoritos')
    p.click('[data-item="simulados-mercato"] a')
    p.wait_for_selector('#fu-prova')
    pg.abrir('viagem')
    p.fill('#vj-buscar', 'Ivrea')
    assert p.locator('[data-missao]:visible').count() == 1
    p.click('[data-missao="ivrea"]')
    p.click('#escolhas button:last-child')
    assert p.locator('#cena button').count() == 2
