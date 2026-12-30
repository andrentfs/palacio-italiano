import json

from conftest import RAIZ
from test_palacio_vivo import estado

CURSO = json.loads((RAIZ / 'data/curso.json').read_text(encoding='utf-8'))
AMBIENTES = [a['nome'] for a in CURSO['ambientes']]
DIA1 = sorted((a for a in CURSO['aulas'] if a['dia'] == 1), key=lambda a: a['ponto'])
MOVEIS = [a['movel'] for a in DIA1]


def escolher(p, nome):
    p.locator('#pc-banco button').filter(has=p.get_by_text(nome, exact=True)).click()


def test_reconstroi_ambientes_corrige_e_salva(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('percurso')
    p.select_option('#pc-alvo', '0')
    p.click('#pc-comecar')
    assert not p.locator('#pc-pontos').count()
    assert p.locator('#pc-conferir').is_disabled()
    for nome in [AMBIENTES[1], AMBIENTES[0], *AMBIENTES[2:]]:
        escolher(p, nome)
    p.click('#pc-conferir')
    p.wait_for_selector('#pc-aviso:has-text("6 de 8")')
    assert p.locator('#pc-lugares button:disabled').count() == 6
    for nome in AMBIENTES[:2]:
        escolher(p, nome)
    p.click('#pc-conferir')
    p.wait_for_selector('#pc-aviso:has-text("salva")')
    e = pg.estado()
    assert e['percurso']['feitos']['ambientes']['erros'] == 2
    assert e['fsrs'] == {'cartoes': {}, 'revlog': []}


def test_reconstroi_moveis_so_com_o_teclado(pagina):
    pg = pagina()
    p = pg.abrir('percurso')
    p.focus('#pc-comecar')
    p.keyboard.press('Enter')
    for nome in MOVEIS:
        p.locator('#pc-banco button').filter(has=p.get_by_text(nome, exact=True)).focus()
        p.keyboard.press('Enter')
    assert p.evaluate('document.activeElement.id') == 'pc-conferir'
    p.keyboard.press('Enter')
    p.wait_for_selector('#pc-aviso:has-text("salva")')
    assert p.evaluate('document.activeElement.id') == 'pc-titulo'
    assert pg.estado()['percurso']['feitos']['dia-1']['erros'] == 0


def test_associacao_pessoal_e_movel_de_cada_aula(pagina):
    pg = pagina(mobile=True)
    p = pg.abrir('percurso')
    p.click('#pc-corpo summary')
    p.locator('#pc-notas textarea').first.fill('<b>casa da avó</b>')
    p.click('#pc-notas button')
    p.wait_for_selector('#pc-pontos li:has-text("<b>casa da avó</b>")')
    assert pg.estado()['percurso']['associacoes'] == {'1': '<b>casa da avó</b>'}
    p.check('[name=pc-modo][value=aulas]')
    p.click('#pc-comecar')
    assert p.locator('#pc-lugares li:has-text("casa da avó")').count() == 1
    for a in DIA1:
        p.locator('#pc-lugares li').filter(has_text=a['titulo']).first.locator('button').click()
        escolher(p, a['movel'])
    p.click('#pc-conferir')
    p.wait_for_selector('#pc-aviso:has-text("salva")')
    assert pg.estado()['percurso']['feitos']['aulas-1']['erros'] == 0


def test_mapa_leva_da_memoria_fraca_ao_estudo(pagina):
    pg = pagina(estado=estado((1, 2)), relogio='2026-12-29T12:00:00', mobile=True)
    p = pg.abrir('mapa')
    assert p.locator('#pc-fracas a').count() == 2
    assert p.locator('[data-nivel=apagando]').count() == 2
    assert p.locator('a.btn[href="#revisar"]').is_visible()
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    p.click('[data-ambiente="2"]')
    assert p.locator('[data-ambiente="2"]').get_attribute('aria-pressed') == 'true'
    assert not p.locator('#pc-fracas').count()
    p.click('[data-refazer="5"]')
    p.wait_for_selector('#pc-alvo')
    assert p.input_value('#pc-alvo') == '5'


def test_voz_so_local_e_para_ao_sair(pagina):
    pg = pagina(init="""window.faladas=[]; window.paradas=0;
    window.SpeechSynthesisUtterance=class {constructor(t){this.text=t}};
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
      getVoices:()=>[{lang:'pt-BR',localService:false},{lang:'it-IT',localService:true}],
      speak(u){window.faladas.push(u)},cancel(){window.paradas++}
    }});""")
    p = pg.abrir('percurso')
    p.click('#pc-ouvir')
    assert p.evaluate('faladas.map(u=>[u.text,u.lang])') == [[DIA1[0]['exemplos'][0], 'it-IT']]
    p.evaluate('faladas[0].onend()')
    assert p.evaluate('faladas.length') == 2
    antes = p.evaluate('paradas')
    p.evaluate("location.hash='mapa'")
    p.wait_for_selector('#pc-ambientes')
    assert p.evaluate('paradas') > antes
    p.evaluate('faladas[1].onend()')
    assert p.evaluate('faladas.length') == 2
