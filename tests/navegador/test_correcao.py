"""ADR 0022. Sem enviar texto a um serviço externo."""
import json
from urllib.parse import parse_qs, urlparse


def abrir(pagina, **kw):
    pg = pagina(estado={'aulas':{'1':{'viu':True,'pratica':True,'voz':{}}},'videos':{},'erros':{}}, **kw)
    p = pg.abrir('aula-1')
    p.wait_for_selector('#frase')
    return pg,p


def resposta(frase, **kw):
    return json.dumps(dict(dict(aula=1, frase=frase, cumpriu_tarefa=False, gramatica_correta=True,
        natural=True, veredito='incorreta', explicacao='<img src=x onerror=alert(1)>',
        versao_nativa="Mi chiamo Ana, con una enne.", dica_palacio='Porta'), **kw))


def test_local_aponta_portuliano_mas_nao_aprova_sozinho(pagina):
    pg,p = abrir(pagina)
    p.fill('#frase','Me chiamo Ana.')
    p.click('[data-act=eval-local]')
    assert 'mi chiamo' in p.inner_text('#evalout')
    assert p.locator('.steps [data-n="4"]').is_disabled()
    p.fill('#frase','Mi chiamo Ana.')
    assert p.inner_text('#evalout') == '', 'mudar a frase tira a correção velha'
    p.click('[data-act=eval-local]')
    assert 'Não encontrei nenhum erro comum' in p.inner_text('#evalout')
    assert p.locator('.steps [data-n="4"]').is_disabled(), 'sem aviso não é o mesmo que aprovado'
    assert pg.estado()['aulas']['1']['veredito'] != 'correta'


def test_json_e_reescrita_sem_afetar_fsrs(pagina):
    pg,p = abrir(pagina,mobile=True)
    frase='Mi chiamo Ana.'
    p.fill('#frase',frase)
    p.click('#frase-importar summary')
    p.fill('#frase-json',resposta('Mi chiamo Eva.'))
    p.click('[data-act=eval-import]')
    assert 'não corresponde' in p.inner_text('#frase-erro')
    antes=pg.estado()
    p.fill('#frase-json',resposta(frase))
    p.click('[data-act=eval-import]')
    p.wait_for_selector('[data-act=eval-retry]')
    assert 'Gramática correta · Sim' in p.inner_text('#evalout')
    assert 'Cumpriu a tarefa · Não' in p.inner_text('#evalout')
    assert not p.locator('#evalout img').count()
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    p.click('[data-act=eval-retry]')
    assert p.input_value('#frase') == ''
    assert p.inner_text('#evalout') == ''
    p.fill('#frase',"Mi chiamo Ana, con una enne.")
    p.click('[data-act=eval-local]')
    p.click('[data-nav=progresso]:visible')
    p.wait_for_selector('text=Produção de frases')
    assert pg.estado()['fsrs']==antes['fsrs']
    assert pg.estado()['eventos']==antes['eventos']


def test_prompt_compartilhado_so_apos_confirmar(pagina):
    pg,p=abrir(pagina)
    p.evaluate("window.abertas=[]; window.open=(...args)=>window.abertas.push(args); void 0")
    p.fill('#frase',"Mi chiamo Ana.")
    p.once('dialog',lambda d:d.dismiss())
    p.click('[data-servico=claude]')
    assert p.evaluate('abertas')==[]
    for servico, host in [('claude','claude.ai'),('chatgpt','chatgpt.com')]:
        p.once('dialog',lambda d:d.accept())
        p.click(f'[data-servico={servico}]')
        url,alvo,opts=p.evaluate('abertas.at(-1)')
        assert alvo=='_blank' and 'noreferrer' in opts
        assert urlparse(url).hostname==host
        assert "Mi chiamo Ana." in parse_qs(urlparse(url).query)['q'][0]
    assert not p.locator('a[href*="?q="]').count()


def test_colar_correcao_positiva_e_persistir_sem_duplicar(pagina):
    pg,p=abrir(pagina)
    frase="Mi chiamo Ana, con due enne."
    p.fill('#frase',frase)
    p.click('#frase-importar summary')
    texto=resposta(frase,cumpriu_tarefa=True,veredito='correta',explicacao='Certo.',versao_nativa=frase)
    p.evaluate("""texto=>Object.defineProperty(navigator, 'clipboard', {
        value:{readText:async()=>texto}, configurable:true
    })""",texto)
    p.click('[data-act=eval-paste]')
    p.wait_for_function("document.querySelector('#frase-json').value.length > 0")
    p.click('[data-act=eval-import]')
    p.wait_for_selector('#evalout .tag')
    assert p.locator('.steps [data-n="4"]').is_enabled()
    assert len(pg.estado()['aulas']['1']['correcoes'])==1
    pg.abrir('aula-1')
    p.click('.steps [data-n="3"]')
    assert 'Certo.' in p.inner_text('#evalout')
    p.fill('#frase','Mi chiamo Eva.')
    assert not p.locator('#evalout .tag').count()
    assert pg.estado()['aulas']['1']['ai'] is None


def test_correcao_atrasada_nao_libera_outra_frase(pagina):
    pg,p=abrir(pagina,init="""window.claude={use:async n=>n==='sample'?
        {json:()=>new Promise(resolve=>{window.responder=resolve})}:null}""")
    frase="Mi chiamo Ana, con una enne."
    p.fill('#frase',frase)
    p.click('[data-act=eval]')
    p.wait_for_function("typeof responder==='function'")
    p.fill('#frase','Mi chiamo Eva.')
    p.evaluate('r=>window.responder(r)',json.loads(resposta(frase,cumpriu_tarefa=True,veredito='correta')))
    p.wait_for_selector('[data-act=eval]:enabled')
    assert not pg.estado()['aulas']['1']['veredito']
    assert p.locator('.steps [data-n="4"]').is_disabled()


def test_ajuda_da_ia_e_recuperacao_contam_separado(pagina):
    pg,p=abrir(pagina)
    assert not p.locator('[data-act=verdict]').count()
    def colar(frase, **kw):
        p.fill('#frase', frase)
        if not p.locator('#frase-json').is_visible(): p.click('#frase-importar summary')
        p.fill('#frase-json', resposta(frase, explicacao='x', **kw))
        p.click('[data-act=eval-import]')
        p.wait_for_selector('#evalout .tag')
    colar('Io chiamo Ana.', gramatica_correta=False)
    assert p.locator('.steps [data-n="4"]').is_disabled()
    p.click('[data-act=eval-retry]')
    colar('Mi chiamo Ana.', cumpriu_tarefa=True, veredito='correta')
    assert p.locator('.steps [data-n="4"]').is_enabled()
    ultimas = pg.estado()['aulas']['1']['correcoes']
    assert len(ultimas) == 2 and ultimas[-1]['assistida'] is True, 'depois de ver o exemplo da IA, o acerto é com ajuda'
    p.click('[data-nav=progresso]:visible')
    p.wait_for_selector('text=Produção de frases')
    assert '0 sem ajuda · 1 com ajuda' in p.inner_text('.ap')


def test_frase_desconhecida_nao_conta_acerto(pagina):
    pg,p=abrir(pagina)
    p.fill('#frase',"Mi chiamo Ana e abito vicino al mare.")
    p.click('[data-act=eval-local]')
    assert p.locator('.steps [data-n="4"]').is_disabled()
    p.click('[data-act=eval-skip]')
    p.wait_for_selector('.steps [data-n="4"].on')
    estado=pg.estado()['aulas']['1']
    assert estado['veredito']=='nao_avaliada'
    assert estado['correcoes'][0]['motivo']=='sem_avaliacao'
    p.click('[data-nav=progresso]:visible')
    p.wait_for_selector('text=Não avaliada')
    assert '0 sem ajuda · 0 com ajuda' in p.inner_text('.ap')
