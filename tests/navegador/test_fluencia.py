def test_diario_e_memoria_separados(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('diario')
    p.fill('#fu-entrada', 'Diário privado <b>ciao</b>')
    p.click('#fu-corrigir')
    assert 'Diário privado' in p.input_value('#fu-texto')
    p.click('#fu-salvar')
    p.wait_for_selector('#fu-aviso:has-text("Entrada salva")')
    pg.abrir('memoria')
    p.fill('#fu-notas', 'Retomar o congiuntivo')
    p.click('#fu-salvar')
    p.wait_for_selector('#fu-aviso:has-text("Notas salvas")')
    p.click('#fu-gerar')
    t = p.input_value('#fu-texto')
    assert 'Retomar o congiuntivo' in t and 'Diário privado' not in t
    assert 'palacio/avaliacao-ia' in t
    pg.abrir('diario')
    assert p.input_value('#fu-entrada') == 'Diário privado <b>ciao</b>'
    p.once('dialog', lambda d: d.accept())
    p.click('#fu-apagar')
    p.wait_for_function("document.querySelector('#fu-entrada').value === ''")
    assert not pg.estado()['fluencia']['diario']


def test_personagens_e_painel(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('personagens')
    p.click('a[href="#personagens-lucia"]')
    for frase in ['Sono Pietro', 'Mi piace leggere', 'In centro alle dieci']:
        p.fill('#fu-resposta', frase)
        p.click('#fu-vez button')
    p.wait_for_selector('#fu-aviso:has-text("Salvo")')
    assert 'Sono Pietro' not in str(pg.estado())
    p.click('#fu-continuar')
    assert 'Sono Pietro' in p.input_value('#fu-texto')
    pg.abrir('fluencia')
    p.set_viewport_size({'width': 320, 'height': 700})
    p.click('[data-periodo="30"]')
    assert p.locator('.fu-cal span').count() == 30
    assert p.locator('.fu-ativo').count() == 1
    p.select_option('#fu-meta','3')
    p.wait_for_selector('h2:has-text("1/3")')
    assert pg.estado()['fluencia']['meta'] == 3
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')


def test_laboratorio_compara_sem_salvar_audio(pagina):
    pg = pagina(init="""window.paradas=0;
    Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{
      getUserMedia:async()=>({getTracks:()=>[{stop(){window.paradas++}}]})}});
    window.MediaRecorder=class{
      start(){this.state='recording'}
      stop(){this.state='inactive';this.ondataavailable({data:new Blob(['audio-teste'])});setTimeout(()=>this.onstop(),1)}
    };""")
    # WebKit também intercepta a leitura do blob local, que não tem hostname.
    # Restringir a exceção a URLs de áudio da própria origem deste teste.
    pg.ctx.route(lambda url: url.startswith('blob:' + pg.base + '/'), lambda route: route.continue_())
    p = pg.abrir('pronuncia')
    p.click('a[href="#pronuncia-ti-di"]')
    for i in range(3):
        p.click('#fu-gravar')
        p.click('#fu-gravar:has-text("Parar")')
        p.wait_for_selector('#fu-gravar:has-text("Gravar tentativa")')
    assert p.locator('#fu-takes audio').count() == 2
    for src in p.locator('#fu-takes audio').evaluate_all('els => els.map(el => el.src)'):
        assert src.startswith('blob:' + pg.base + '/')
    assert p.evaluate('paradas') == 3
    p.click('#fu-repetir')
    p.wait_for_selector('#fu-aviso:has-text("início")')
    assert 'audio-teste' not in str(pg.estado())
    pg.abrir('pronuncia')
    p.wait_for_selector('.vj-lista a')
    assert p.locator('.vj-lista a').first.get_attribute('href') == '#pronuncia-ti-di'


def test_desafio_com_transcricao_mantem_primeira_tentativa(pagina):
    pg = pagina()
    p = pg.abrir('biblioteca')
    for i in (0, 1):
        p.click('.fu .panel a.honey')
        p.locator('input[name=leitura]').nth(i).check()
        p.locator('input[name=escuta]').nth(i).check()
        p.click('#fu-apoio summary')
        p.click('#fu-prova .honey')
        p.wait_for_selector('#fu-aviso:has-text("Salvo")')
        registro = pg.estado()['fluencia']['desafios']
        if i == 0:
            primeiro = registro
            assert list(registro.values())[0]['apoio']
        else:
            assert registro == primeiro
        p.click('.vj-links a[href="#biblioteca"]')


def test_estilos_de_ia_sao_previas_opcionais(pagina):
    pg = pagina()
    p = pg.abrir('memoria')
    assert p.locator('#fu-modo option').count() == 6
    for i in range(6):
        p.select_option('#fu-modo', str(i))
        p.click('#fu-gerar')
        assert 'palacio/avaliacao-ia' in p.input_value('#fu-texto')
    assert 'Parla e correggi solo in italiano' in p.input_value('#fu-texto')
    assert not pg.externos


def test_historia_dois_finais_no_mesmo_dia(pagina):
    pg = pagina()
    p = pg.abrir('historia-chiave')
    p.click('#fu-escolhas button:first-child')
    p.get_by_text('Quella blu.', exact=True).click()
    p.wait_for_selector('#fu-aviso:has-text("Salvo")')
    assert 'torta' in p.inner_text('#fu-caminho')
    p.click('#fu-escolhas button:last-child')
    p.get_by_text('Davanti a casa.', exact=True).click()
    assert 'copia' in p.inner_text('#fu-caminho')
    assert len(pg.estado()['fluencia']['dias']) == 1


def test_simulado_guarda_primeira_nota_sem_rascunho(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('simulados')
    assert p.locator('.vj-lista a').count() == 30
    for vez in range(2):
        p.click('a[href="#simulados-corso"]')
        p.fill('.fu textarea', 'Rascunho particular')
        for valor in ['Martedì alle 17.', 'Una matita.', 'Nella sala blu.', 'Un gelato.']:
            p.locator(f'#fu-prova input[value="{valor}"]').check()
        if vez:
            p.locator('input[value="Un film."]').check()
        p.click('#fu-prova .honey')
        p.wait_for_selector('#fu-resultado:has-text("Ouça o episódio")')
        p.click('#fu-apoio summary')
        p.wait_for_selector('#fu-apoio[open] p')
        p.click('#fu-apoio summary')
        p.click('#fu-prova .honey')
        p.wait_for_selector('#fu-aviso:has-text("Salvo")')
        assert f'Com transcrição · {2-vez}/2' in p.inner_text('#fu-resultado')
        estado = pg.estado()
        assert 'Rascunho particular' not in str(estado)
        nota = estado['fluencia']['simulados']['corso']
        assert nota['apoio'] and nota['leitura'] == nota['escuta'] == 2
        assert not estado['fluencia']['desafios']
        p.click('.vj-links a[href="#simulados"]')
        p.wait_for_selector('.vj-lista a:has-text("4/4")')
    p.click('.vj-links a[href="#fluencia"]')
    p.wait_for_selector('tr:has-text("Simulados com transcrição") td:has-text("4/4")')


def test_simulado_usa_apenas_voz_italiana_local(pagina):
    pg = pagina(init="""window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
      getVoices:()=>[{lang:'it-IT',localService:false},{lang:'pt-BR',localService:true},
                     {lang:'it-IT',localService:true}],
      speak(u){window.vozEscolhida=u.voice; u.onstart(); u.onend()},
      cancel(){}
    }});""")
    p = pg.abrir('simulados-bici')
    p.click('#fu-ouvir')
    p.wait_for_selector('#fu-audio:has-text("Fim do episódio")')
    assert p.evaluate('window.vozEscolhida') == {'lang': 'it-IT', 'localService': True}
    for nome in ['leitura', 'leitura1', 'escuta', 'escuta1']:
        p.locator(f'input[name="{nome}"]').first.check()
    p.click('#fu-prova .honey')
    p.wait_for_selector('#fu-aviso:has-text("Salvo")')
    assert not pg.estado()['fluencia']['simulados']['bici']['apoio']
