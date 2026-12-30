def test_caderno_privado_e_guia(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('caderno')
    p.fill('#bo-editor textarea', '<b>Le mie note</b>')
    p.click('#bo-editor .honey')
    p.wait_for_selector('#bo-notas article')
    assert not p.locator('#bo-notas b').count()
    p.fill('#bo-busca', 'Roma')
    assert p.locator('#bo-pdf').is_disabled()
    p.fill('#bo-busca', '')
    p.click('[data-editar="0"]')
    p.fill('#bo-editor textarea', 'Il mio segreto')
    p.click('#bo-editor .honey')
    p.wait_for_selector('#bo-notas article:has-text("Il mio segreto")')
    pg.abrir('memoria')
    p.click('#fu-gerar')
    assert 'Il mio segreto' not in p.input_value('#fu-texto')
    pg.abrir('guia')
    p.click('[data-fav="0"]')
    p.wait_for_selector('[data-fav="0"][aria-pressed=true]')
    p.select_option('#bo-situacao', 'Favoritas')
    assert p.locator('#bo-cartoes article').count() == 1
    assert len(pg.estado()['bolso']['favoritos']) == 1
    pg.abrir('caderno')
    p.once('dialog', lambda d: d.accept())
    p.click('[data-apagar="0"]')
    p.wait_for_selector('#bo-notas article', state='detached')
    assert not pg.estado()['bolso']['notas']


def test_ouvido_progressao_e_retentativa(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('ouvido')
    p.select_option('#bo-fonte', 'binario')
    p.click('#bo-avancar')
    p.fill('#bo-pratica textarea', 'erro')
    p.click('#bo-pratica .honey')
    p.wait_for_selector('#bo-aviso:has-text("Salvo")')
    assert pg.estado()['bolso']['erros'] == ['Buongiorno Nina, sono Carlo.']
    p.fill('#bo-pratica textarea', 'Buongiorno')
    p.click('#bo-pratica .honey')
    p.click('#bo-avancar')
    p.fill('#bo-pratica textarea', 'Buongiorno Nina, sono Carlo.')
    p.click('#bo-pratica .honey')
    p.wait_for_selector('#bo-avancar:visible')
    assert not pg.estado()['bolso']['erros']


def test_escuta_incompleta_nao_conta_como_concluida(pagina):
    pg = pagina(init="""window.SpeechSynthesisUtterance=class {};
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
      getVoices:()=>[{lang:'it-IT',localService:true}],
      speak(u){window.ultima=u; u.onstart()},cancel(){}
    }});""")
    p = pg.abrir('simulados-bici')
    p.click('#fu-ouvir')
    for nome in ['leitura', 'leitura1', 'escuta', 'escuta1']:
        p.locator(f'input[name="{nome}"]').first.check()
    p.click('#fu-prova .honey')
    p.wait_for_selector('#fu-resultado:has-text("até o fim")')
    assert 'bici' not in (pg.estado() or {}).get('fluencia', {}).get('simulados', {})
    p.evaluate('window.ultima.onend()')
    p.click('#fu-prova .honey')
    p.wait_for_selector('#fu-aviso:has-text("Salvo")')
    assert not pg.estado()['fluencia']['simulados']['bici']['apoio']
