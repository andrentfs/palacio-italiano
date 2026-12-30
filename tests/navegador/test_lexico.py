def test_dicionario_pesquisa_fichas_sinonimos_e_exemplos(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('dicionario')
    p.wait_for_selector('#lx-busca')

    antes = pg.estado()
    p.fill('#lx-busca', 'chiave')
    p.wait_for_selector('#lx-detalhe')
    detalhe = p.inner_text('#lx-detalhe')
    assert 'la chiave' in detalhe
    assert 'feminino' in detalhe
    assert 'le chiavi' in detalhe
    assert 'Aula' in detalhe

    p.fill('#lx-busca', 'albergo')
    p.wait_for_selector('#lx-detalhe:has-text("albergo")')
    detalhe = p.inner_text('#lx-detalhe')
    assert "l'albergo" in detalhe
    assert 'gli alberghi' in detalhe
    p.click('#lx-detalhe [data-ver-palavra="hotel"]')
    p.wait_for_selector('#lx-detalhe h2:has-text("hotel")')

    p.fill('#lx-busca', 'grande')
    p.wait_for_selector('#lx-detalhe:has-text("grande")')
    detalhe = p.inner_text('#lx-detalhe')
    assert 'piccolo' in detalhe
    assert 'ampio' in detalhe

    p.click('#lx-filtros [data-classe="verbo"]')
    p.fill('#lx-busca', 'andare')
    p.wait_for_selector('#lx-detalhe a[href="#verbos-andare"]')
    p.click('#lx-detalhe a[href="#verbos-andare"]')
    p.wait_for_selector('#lx-verbo-resumo h2:has-text("andare")')

    assert pg.estado() == antes


def test_conjugador_verbos_tempos_auxiliares_e_mobile(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('verbos')
    p.wait_for_selector('#lx-verbo-busca')
    p.set_viewport_size({'width': 320, 'height': 700})

    antes = pg.estado()
    p.fill('#lx-verbo-busca', 'vado')
    p.wait_for_selector('#lx-verbo-resumo h2:has-text("andare")')
    conj = p.inner_text('#lx-conjugacao')
    assert 'essere' in conj
    assert 'sono andato/a' in conj
    assert 'andrò' in conj
    assert 'vada' in conj

    p.select_option('#lx-tempo', 'passatoProssimo')
    assert p.locator('#lx-conjugacao [data-tempo]').count() == 1
    assert 'sono andato/a' in p.inner_text('#lx-conjugacao [data-tempo="passatoProssimo"]')

    p.select_option('#lx-tempo', 'todos')
    p.click('#lx-verbos-rapidos [data-verbo="chiamarsi"]')
    p.wait_for_selector('#lx-verbo-resumo h2:has-text("chiamarsi")')
    conj = p.inner_text('#lx-conjugacao')
    assert 'mi chiamo' in conj
    assert 'mi sono chiamato/a' in conj

    p.select_option('#lx-verbo-aux', 'avere')
    p.fill('#lx-verbo-busca', 'fare')
    p.wait_for_selector('#lx-verbo-resumo h2:has-text("fare")')
    conj = p.inner_text('#lx-conjugacao')
    assert 'avere' in conj
    assert 'ho fatto' in conj
    assert 'facendo' in conj

    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert pg.estado() == antes
