"""Treino livre das frases próprias na área Falar: separado das aprovadas, sem IA e sem mexer em FSRS, cartões ou notas."""
import json

import pytest
from playwright.sync_api import expect

from test_falar import CURSO, MIC, SEM_MIC, dizer, falar  # noqa: F401  (falar é fixture)

IDS = [a['id'] for a in CURSO['aulas'][:4]]
NUMS = [a['num'] for a in CURSO['aulas'][:4]]
OK = {'t': '2026-12-01T12:00:00.000Z', 'origem': 'local', 'motivo': 'ok', 'assistida': False}
LIVRE, APROVADA, ERRADA, SEM_NOTA = 'Io abito a Recife con mia sorella.', 'Ho un amico a Roma.', 'Io è stanco oggi.', 'Oggi lavoro da casa.'


def aula(frase, veredito, correcoes=None):
    a = {'status': 'pendente', 'viu': True, 'pratica': True, 'fila': None, 'pos': 0, 'erradas': [], 'frase': frase, 'veredito': veredito, 'ai': None, 'voz': {}}
    return {**a, 'correcoes': correcoes} if correcoes else a


def estado():
    return {'v': 2, 'videos': {}, 'erros': {}, 'aulas': {
        str(IDS[0]): aula(LIVRE, 'inconclusiva'), str(IDS[1]): aula(APROVADA, 'correta', [OK]),
        str(IDS[2]): aula(ERRADA, 'incorreta', [{**OK, 'motivo': 'rever'}]), str(IDS[3]): aula(SEM_NOTA, 'nao_avaliada')}}


def salvo(p):
    p.evaluate('Palacio.ocioso()')
    return p.evaluate('Palacio.depuracao.salvo()')


def protegido(e):
    """Tudo o que o treino livre não pode tocar. Qualquer gravação do app cria o registro vazio das outras aulas: elas têm de seguir intocadas."""
    f = e.get('fala') or {}
    semeadas = {k: v for k, v in e['aulas'].items() if int(k) in IDS}
    for k, v in e['aulas'].items():
        assert k in semeadas or (v['status'] == 'pendente' and not v['pratica'] and not v['frase'] and not v['veredito']), k
    return json.dumps({**{k: e.get(k) for k in ('fsrs', 'eventos', 'erros', 'revisaoAtual', 'avaliacoes')}, 'aulas': semeadas, 'cartoes': f.get('cartoes') or {}, 'minutos': f.get('minutos') or [], 'conversas': f.get('conversas') or {}}, sort_keys=True)


def test_descoberta_e_grupos_separados(falar):
    p = falar('#falar', estado=estado())
    assert '3 frases' in p.inner_text('#fl-minhas')
    p.click('#fl-minhas a')
    p.wait_for_selector('#fl-minhas-livre')
    assert p.locator('#fl-minhas-livre a b').all_inner_texts() == [SEM_NOTA, LIVRE]
    assert p.locator('#fl-minhas-aprovada a b').all_inner_texts() == [APROVADA]
    assert p.get_attribute('#fl-minhas-revisar a', 'href') == f'#aula-{NUMS[2]}'
    p.click('text=Treinar as 2')
    p.wait_for_selector('#fl-minha')
    assert '1 de 2' in p.inner_text('.fl-cab') and 'não foi aprovada' in p.inner_text('.fl-frase')
    p.go_back()
    p.wait_for_selector('#fl-minhas-aprovada')


@pytest.mark.parametrize('qual', [0, 1], ids=['livre', 'aprovada'])
def test_treino_nao_altera_fsrs_cartoes_nem_nota(falar, qual):
    p = falar(f'#falar-minhas-{NUMS[qual]}', estado=estado())
    p.wait_for_selector('#fl-minha')
    antes, frase = protegido(salvo(p)), [LIVRE, APROVADA][qual]
    dizer(p, 'qualunque cosa', '#fl-res.no')
    dizer(p, frase, '#fl-res.ok')
    p.click('[data-act=fl-lv-ocultar]')
    assert frase not in p.inner_text('.fl-frase')
    dizer(p, frase, '#fl-res.ok')
    assert 'de memória' in p.inner_text('#fl-res')
    p.click('[data-act=fl-lv-segue]')
    p.wait_for_selector('.fl-fim')
    e = salvo(p)
    assert protegido(e) == antes
    assert [(d['n'], d.get('f')) for d in e['fala']['dias'].values()] == [(3, None)]      # conta fala, não conclui "Frases de memória"
    assert p.evaluate('e => Palacio.estado.validarCompleto(e)', e) == []


def test_negacao_invertida_e_avisada(falar):
    p = falar(f'#falar-minhas-{NUMS[1]}', estado=estado())
    dizer(p, 'non ho un amico a Roma', '#fl-res.no')
    assert 'non' in p.inner_text('#fl-res b')


def test_escuta_em_curso_nao_cai_na_frase_seguinte(falar):
    p = falar('#falar-minhas-livres', estado=estado())
    p.click('#fl-mic')                                    # nada a ouvir ainda: o microfone fica aberto
    p.wait_for_selector('#fl-mic.on')
    p.evaluate("""() => { const s = SpeechRecognition.prototype; s.start = function () { window.__rec = this; }; }""")
    p.click('#fl-mic')
    p.click('#fl-mic')
    p.wait_for_function('window.__rec')
    p.click('[data-act=fl-lv-segue]')
    p.evaluate("""t => { __rec.onresult({ results: [[{ transcript: t }]] }); __rec.onend(); }""", SEM_NOTA)
    assert p.inner_text('#fl-minha') == LIVRE
    assert p.locator('#fl-res').count() == 0


def test_sem_microfone_escreve_e_frase_e_texto_puro(falar):
    e = estado()
    e['aulas'][str(IDS[0])]['frase'] = 'Ciao <img src=x onerror="window.__xss=1"> "amico"'
    p = falar(f'#falar-minhas-{NUMS[0]}', init=SEM_MIC, estado=e)
    p.fill('#fl-texto', 'ciao')
    p.press('#fl-texto', 'Enter')
    p.wait_for_selector('#fl-res')
    assert p.locator('#app img').count() == 0 and p.evaluate('window.__xss') is None


def test_vazio_e_enderecos_sem_treino(falar):
    p = falar('#falar')
    expect(p.locator(f'#fl-minhas a[href="#aula-{NUMS[0]}"]')).to_have_count(1)
    p.evaluate("location.hash = 'falar-minhas-livres'")
    p.wait_for_selector('h1:has-text("Minhas frases")')
    q = falar(f'#falar-minhas-{NUMS[2]}', estado=estado())        # incorreta: mostra a lista, não o treino
    q.wait_for_selector('#fl-minhas-revisar')
    assert q.locator('#fl-minha').count() == 0


def test_cabe_no_celular(falar):
    e = estado()
    e['aulas'][str(IDS[0])]['frase'] = 'Precipitevolissimevolmente' * 3 + ' ' + LIVRE * 3
    p = falar('#falar', estado=e)
    p.set_viewport_size({'width': 320, 'height': 700})
    for h, s in [('falar', '#fl-minhas'), ('falar-minhas', '#fl-minhas-livre'), (f'falar-minhas-{NUMS[0]}', '#fl-minha')]:
        p.evaluate('h => { location.hash = h; }', h)
        p.wait_for_selector(s)
        assert p.evaluate('document.documentElement.scrollWidth') <= 320, h
