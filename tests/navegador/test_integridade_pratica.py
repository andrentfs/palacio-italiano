"""Tentativas, contestações e repetições na mesma sessão."""
from test_caracterizacao import aula
from test_falar import MIC

Q = 'a003-x1'


def pratica(pagina, erros=0):
    pg = pagina(estado={'aulas': {'3': aula(viu=True, fila=[Q], erradas=[])},
                        'videos': {}, 'erros': {Q: erros} if erros else {}})
    pg.abrir('aula-3')
    return pg


def responder(pg, resposta):
    pg.page.fill('#ans', resposta)
    pg.page.click('[data-act=check]')
    pg.page.wait_for_selector('#nextbtn')
    return pg.estado()


def test_recarga_preserva_feedback_sem_nova_tentativa(pagina):
    pg = pratica(pagina, 2)
    responder(pg, 'chiavi')
    p = pg.page
    p.reload()
    p.wait_for_selector('#nextbtn')
    assert p.is_disabled('#ans')
    p.click('#nextbtn')
    assert '1 de 1' in p.inner_text('.lead')
    s = pg.estado()
    assert s['erros'][Q] == 1
    assert len([e for e in s['eventos'] if e.get('q') == Q]) == 1


def test_contestar_repeticao_preserva_erro_anterior(pagina):
    pg = pratica(pagina)
    p = pg.page
    responder(pg, 'errata')
    p.click('#nextbtn')
    responder(pg, 'altra')
    p.click('[data-act=mine-ok]')
    p.click('#nextbtn')
    s = pg.estado()
    assert '0 de 1' in p.inner_text('.lead')
    assert s['erros'][Q] == 1
    assert [e.get('contestada', False) for e in s['eventos'] if e.get('q') == Q] == [False, True]


def test_acerto_na_volta_ou_com_ajuda_preserva_dificuldade(pagina):
    pg = pratica(pagina)
    responder(pg, 'errata')
    pg.page.click('#nextbtn')
    assert responder(pg, 'chiavi')['erros'][Q] == 1
    pg = pratica(pagina, 1)
    pg.page.click('[data-act=extr]')
    s = responder(pg, 'chiavi')
    assert s['erros'][Q] == 1 and s['aulas']['3']['primeira'] == 0


def test_negacao_e_repeticao_na_aula(pagina):
    pg = pagina(estado={'aulas': {'9': aula(viu=True, pratica=True, frase='Ciao.', veredito='correta')},
                        'videos': {}, 'erros': {}}, init=MIC)
    p = pg.abrir('aula-9')
    p.click('[data-act=step][data-n="4"]')
    p.click('[data-act=fala-memoria]')
    for i, texto in enumerate(['Non ho un amico a Roma.', 'Ho un amico a Roma.', 'Ho un amico a Roma.']):
        p.evaluate('t => __dizer.push(t)', texto)
        p.click('[data-act=rec]')
        p.wait_for_selector('.say .heard .score')
        cartoes = pg.estado()['fala']['cartoes']
        if i == 0:
            assert 'E:9:0' not in cartoes
        else:
            assert cartoes['E:9:0']['caixa'] == 1


def test_fim_atrasado_do_microfone_nao_afeta_a_proxima_frase(pagina):
    mic = """
    window.gravacoes = [];
    window.SpeechRecognition = class {
      start() { gravacoes.push(this); }
      abort() {}
      stop() {}
      entregar(texto) { this.onresult({results: [[{transcript: texto}]]}); this.onend(); }
    };
    """
    pg = pagina(estado={'aulas': {'9': aula(viu=True, pratica=True, frase='Ciao.', veredito='correta')},
                        'videos': {}, 'erros': {}}, init=mic)
    p = pg.abrir('aula-9')
    p.click('[data-act=step][data-n="4"]')
    p.locator('[data-act=rec]').nth(0).click()
    p.locator('[data-act=rec]').nth(1).click()
    p.evaluate("gravacoes[0].entregar('antiga')")
    p.evaluate("gravacoes[1].entregar('nuova')")
    assert 'nuova' in p.locator('.say .heard').nth(1).inner_text()
    assert pg.estado()['fala']['dias'].popitem()[1]['n'] == 1


def test_contestar_no_treino_desfaz_apenas_o_erro_atual(pagina):
    pg = pratica(pagina, 2)
    p = pg.page
    p.goto(pg.base + '/#treino')
    p.fill('#ans', 'outra')
    p.click('[data-act=tr-check]')
    p.click('[data-act=tr-contest]')
    assert 'Resposta contestada' in p.inner_text('#tr-fb')
    assert pg.estado()['erros'][Q] == 2
    p.click('#nextbtn')
    assert '0 de 1' in p.inner_text('#treino')


def test_ditado_com_acento_decomposto_e_aceito(pagina):
    import unicodedata
    pg = pagina(estado={'aulas': {'2': aula(viu=True, fila=['a002-x6'], erradas=[])},
                        'videos': {}, 'erros': {}}, init=MIC)
    pg.abrir('aula-2')
    s = responder(pg, unicodedata.normalize('NFD', 'Il pane è sul tavolo.'))
    assert s['aulas']['2']['primeira'] == 1


def test_contestar_microfone_preserva_caixa_conquistada(pagina):
    from test_falar import dizer
    st = {'v': 2, 'aulas': {'1': {'status': 'concluido', 'data': '2026-12-01'}}, 'videos': {}, 'erros': {},
          'fala': {'v': 1, 'dias': {}, 'conversas': {}, 'sons': {}, 'minutos': [], 'cartoes': {
              'E:1:0': {'caixa': 5, 'n': 8, 'erros': 2, 'vence': '2026-12-02T06:00:00.000Z'}}}}
    pg = pagina(estado=st, init=MIC, relogio='2026-12-07T13:00:00Z')
    p = pg.abrir('falar-frases')
    dizer(p, 'qualunque cosa', '.fl-res.no')
    p.click('[data-act=fl-fr-certo]')
    assert pg.estado()['fala']['cartoes']['E:1:0'] == {
        'caixa': 5, 'n': 9, 'erros': 2, 'vence': '2026-12-08T06:00:00.000Z'}
