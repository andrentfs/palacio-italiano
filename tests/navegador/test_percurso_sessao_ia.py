"""Regressão P1: percurso nivelado, continuidade ao concluir aula na sessão e duração da IA."""
import json
import pathlib
import re

from test_estudar import AULAS, SEGUNDA, avaliacao, com_plano, estado, salvo

RAIZ = pathlib.Path(__file__).resolve().parents[2]
CURSO = json.loads((RAIZ / 'data/curso.json').read_text(encoding='utf-8'))


def aula_pronta():
    return {'viu': True, 'pratica': True, 'veredito': 'correta', 'status': 'pendente', 'data': '', 'voz': {}}


def test_percurso_nivelado_na_sessao_segue_41_para_42_e_pula_feitas(pagina):
    st = estado(n=0, **com_plano(bloco=90))
    st['nivelamento'] = {'v': 1, 't': SEGUNDA, 'comeco': 41}
    p = pagina(estado=st, relogio=SEGUNDA).abrir('palacio')
    p.wait_for_selector('.est-plano li')
    itens = [x.split('\n')[0] for x in p.locator('.est-plano li').all_inner_texts()]
    assert itens[:2] == [f'Aula 41: {AULAS[41]["titulo"]}', f'Aula 42: {AULAS[42]["titulo"]}'], itens
    assert all(f'Aula 1:' not in x for x in itens)

    # Se a 42 já estiver concluída, segue da 41 para a 43
    st2 = estado(n=0, **com_plano(bloco=90))
    st2['nivelamento'] = {'v': 1, 't': SEGUNDA, 'comeco': 41}
    st2['aulas']['42'] = {'viu': True, 'pratica': True, 'veredito': 'correta', 'status': 'concluido', 'data': '2026-12-01', 'voz': {}}
    p2 = pagina(estado=st2, relogio=SEGUNDA).abrir('palacio')
    p2.wait_for_selector('.est-plano li')
    itens2 = [x.split('\n')[0] for x in p2.locator('.est-plano li').all_inner_texts()]
    assert itens2[:2] == [f'Aula 41: {AULAS[41]["titulo"]}', f'Aula 43: {AULAS[43]["titulo"]}'], itens2
    p2.click('[data-act=es-ir]')
    p2.wait_for_function("location.hash === '#aula-41'")


def test_concluir_aula_na_sessao_com_plano_mantem_continuidade_e_chega_ao_resumo(pagina):
    # Sessão com 2 etapas: aula 41 e aula 42 (nível 41, bloco 90 com aula 41..42 feitas? Limitamos via meta de 50 min e aula 41+42 prontas)
    st = estado(n=0, **com_plano(bloco=50, conversa=True))
    st['nivelamento'] = {'v': 1, 't': SEGUNDA, 'comeco': 41}
    st['aulas']['41'] = aula_pronta()
    pg = pagina(estado=st, relogio=SEGUNDA)
    p = pg.abrir('palacio')
    p.wait_for_selector('.est-plano li')
    p.click('[data-act=es-ir]')
    p.wait_for_function("location.hash === '#aula-41'")
    p.click('[data-act=step][data-n="4"]')
    p.click('[data-act=done]')
    # Não redireciona para #plano nem perde a barra da sessão
    p.wait_for_function("/Feito/.test(document.querySelector('#guia').innerText)")
    assert p.evaluate('location.hash') == '#aula-41'
    assert p.locator('#guia').is_visible() and 'Próxima' in p.inner_text('#guia')
    p.click('#guia [data-act=es-prox]')
    p.wait_for_function("location.hash !== '#aula-41'")
    assert p.evaluate('location.hash') in ('#aula-42', '#conversar-ia')


def _sessao_duas_aulas():
    return {
        'v': 1,
        'minutos': 20,
        'atual': {
            'inicio': SEGUNDA,
            'dia': '2026-12-07',
            'minutos': 20,
            'i': 0,
            'etapas': [
                {'tipo': 'aula', 'min': 10, 'seg': 0, 'aula': 1},
                {'tipo': 'aula', 'min': 10, 'seg': 0, 'aula': 2},
            ],
            'base': {'revisar': 0, 'palavras': 0, 'frases': 0, 'conversa': 0, 'ia': 0},
            'antes': {'aulas': 0, 'falas': 0},
        },
        'dias': {},
    }


def test_concluir_ultima_aula_da_sessao_oferece_resumo_e_proxima_pulando_etapa_feita_nao_corrompe(pagina):
    # Sessão semeada diretamente com [aula 1, aula 2] conforme estudo.comecar:
    # 1) Concluir aula 1 -> Próxima leva à aula 2 -> concluir aula 2 (última) -> Terminar leva ao resumo.
    # 2) Aula 2 concluída por fora antes de concluir aula 1: proxima() deve terminar sem corromper ss.i.
    st = estado(n=0, **com_plano(bloco=50))
    st['aulas']['1'] = aula_pronta()
    st['aulas']['2'] = aula_pronta()
    st['estudo'] = _sessao_duas_aulas()
    pg = pagina(estado=st, relogio=SEGUNDA)
    p = pg.abrir('aula-1')
    p.wait_for_selector('.guia-in')
    # Conclui a aula 1 dentro da sessão
    p.click('[data-act=step][data-n="4"]')
    p.click('[data-act=done]')
    p.wait_for_function("/Feito/.test(document.querySelector('#guia').innerText)")
    assert p.evaluate('location.hash') == '#aula-1'
    p.click('#guia [data-act=es-prox]')
    p.wait_for_function("location.hash === '#aula-2'")
    # Agora aula 2 é a última etapa da sessão
    p.click('[data-act=step][data-n="4"]')
    p.click('[data-act=done]')
    p.wait_for_function("/Terminar/.test(document.querySelector('#guia').innerText) && /Feito/.test(document.querySelector('#guia').innerText)")
    assert p.evaluate('location.hash') == '#aula-2'
    p.click('#guia [data-act=es-prox]')
    p.wait_for_selector('#es-fim')
    txt = p.inner_text('.est-fim')
    assert 'Sessão completa' in txt and 'Aula 1 concluída' in txt and 'Aula 2 concluída' in txt
    s = salvo(p)
    assert s['estudo']['atual'] is None and s['estudo']['dias'] == {'2026-12-07': {'n': 1, 'min': 0}}

    # Testa explicitamente o salto de etapa já concluída na última posição via proxima() -> terminar()
    st2 = estado(n=0, **com_plano(bloco=50))
    st2['aulas']['1'] = aula_pronta()
    st2['aulas']['2'] = aula_pronta()
    st2['estudo'] = _sessao_duas_aulas()
    pg2 = pagina(estado=st2, relogio=SEGUNDA)
    p2 = pg2.abrir('aula-2')
    p2.wait_for_selector('[data-act=step][data-n="4"]')
    # Simula aula 2 concluída por fora enquanto ainda está na etapa 0 (aula 1)
    p2.click('[data-act=step][data-n="4"]')
    p2.click('[data-act=done]')
    p2.wait_for_selector('#guia [data-act=es-voltar]')
    p2.click('#guia [data-act=es-voltar]')
    p2.wait_for_function("location.hash === '#aula-1'")
    p2.click('[data-act=step][data-n="4"]')
    p2.click('[data-act=done]')
    p2.wait_for_function("/Terminar/.test(document.querySelector('#guia').innerText) && /Feito/.test(document.querySelector('#guia').innerText)")
    p2.click('#guia [data-act=es-prox]')
    p2.wait_for_selector('#es-fim')
    txt2 = p2.inner_text('.est-fim')
    assert 'Sessão completa' in txt2 and 'Aula 1 concluída' in txt2 and 'Aula 2 concluída' in txt2
    s2 = salvo(p2)
    assert s2['estudo']['atual'] is None and s2['estudo']['dias'] == {'2026-12-07': {'n': 1, 'min': 0}}


def test_aula_avulsa_mantem_navegacao_normal(pagina):
    st = estado(n=0, **com_plano(bloco=50))
    st['aulas']['1'] = aula_pronta()
    st['aulas']['10'] = aula_pronta()
    pg = pagina(estado=st, relogio=SEGUNDA)
    p = pg.abrir('palacio')
    p.wait_for_selector('[data-act=es-ir]')
    p.click('[data-act=es-ir]')
    p.wait_for_function("location.hash === '#aula-1'")
    # Abre uma aula avulsa fora da sessão ativa (aula 10) e conclui
    p.evaluate("location.hash = '#aula-10'")
    p.wait_for_selector('[data-act=step][data-n="4"]')
    p.click('[data-act=step][data-n="4"]')
    p.click('[data-act=done]')
    p.wait_for_function("location.hash === '#plano'")


def _estado_ia_20_min():
    st = estado(n=3, **com_plano(conversa=True, objetivo='fala'))
    st['conversaIa'] = {'v': 1, 'n': 30, 'ultima': '2026-12-01'}
    return st


def test_sessao_20min_usa_5min_reservados_em_tela_prompt_e_registro(pagina):
    pg = pagina(estado=_estado_ia_20_min(), relogio=SEGUNDA)
    p = pg.abrir('palacio')
    p.wait_for_selector('[data-act=es-min][data-m="20"]')
    p.click('[data-act=es-min][data-m="20"]')
    assert 'Conversar com a IA\n5 min' in p.inner_text('.est-plano')
    p.click('[data-act=es-ir]')
    p.wait_for_selector('.guia-in')
    p.evaluate("location.hash = '#conversar-ia'")
    p.wait_for_selector('.ci-passos')
    assert 'Conta 5 minutos no seu plano de hoje.' in p.inner_text('.ci')
    assert 'somar os 5 minutos no seu dia' in p.inner_text('.ci')
    texto = p.input_value('.ci-passos textarea')
    assert 'Duração: 5 minutos' in texto and 'Duração: 20 minutos' not in texto
    p.click('[data-act=ci-fim]')
    p.wait_for_selector('#ci-texto')
    s = salvo(p)
    assert s['plano']['hoje']['conversa'] == 300
    assert 300 <= s['plano']['hoje']['ativo'] < 330
    assert s['estudo']['atual']['etapas'][-1]['seg'] == 300
    # Importar avaliação depois não credita de novo
    sid = re.search(r'"id":"(ia-[a-z0-9]{12})"', texto).group(1)
    p.fill('#ci-texto', avaliacao(sid))
    p.click('[data-act=ci-avaliar]')
    p.wait_for_selector('#ai-confirmar')
    p.click('#ai-confirmar')
    p.wait_for_selector('#ai-msg')
    assert salvo(p)['plano']['hoje']['conversa'] == 300


def test_avaliacao_tardia_apos_fim_da_sessao_e_nova_avulsa_usam_duracao_correta(pagina):
    # 1. Sessão de 20 min reserva 5 min, encerra sem clicar Terminei, recarrega, e importa a avaliação -> credita 300s
    pg = pagina(estado=_estado_ia_20_min(), relogio=SEGUNDA)
    p = pg.abrir('palacio')
    p.wait_for_selector('[data-act=es-min][data-m="20"]')
    p.click('[data-act=es-min][data-m="20"]')
    p.click('[data-act=es-ir]')
    p.wait_for_selector('.guia-in')
    p.evaluate("location.hash = '#conversar-ia'")
    p.wait_for_selector('.ci-passos')
    texto_sessao = p.input_value('.ci-passos textarea')
    sid_sessao = re.search(r'"id":"(ia-[a-z0-9]{12})"', texto_sessao).group(1)
    p.click('#guia [data-act=es-fim]')
    p.wait_for_selector('#es-fim')
    p.reload()
    p.wait_for_function("document.querySelector('#meta') && !/Carregando/.test(document.querySelector('#meta').textContent)")
    # Abre conversa avulsa: deve usar a estimativa do perfil (20 min) e gerar outro id, sem cache velho
    p.evaluate("location.hash = '#conversar-ia'")
    p.wait_for_selector('.ci-passos')
    assert 'Conta 20 minutos no seu plano de hoje.' in p.inner_text('.ci')
    texto_avulsa = p.input_value('.ci-passos textarea')
    sid_avulsa = re.search(r'"id":"(ia-[a-z0-9]{12})"', texto_avulsa).group(1)
    assert sid_avulsa != sid_sessao and 'Duração: 20 minutos' in texto_avulsa
    # Importa a avaliação da sessão encerrada -> ainda usa os 5 min vinculados a sid_sessao
    p.evaluate("location.hash = '#avaliacoes'")
    p.wait_for_selector('#ai-texto')
    p.fill('#ai-texto', avaliacao(sid_sessao))
    p.click('#ai-conferir')
    p.click('#ai-confirmar')
    p.wait_for_selector('#ai-msg')
    assert '5 minutos estimados' in p.inner_text('#ai-msg')
    s = salvo(p)
    assert s['plano']['hoje']['conversa'] == 300 and s['conversaIa']['n'] == 31
    # Ao voltar para conversar-ia, já consta feita e não credita de novo
    p.evaluate("location.hash = '#conversar-ia'")
    p.wait_for_selector('#ci-texto')
    assert p.locator('[data-act=ci-fim]').count() == 0

    # 2. Conversa avulsa concluída com Terminei após sessão encerrada credita os 20 min (1200s) do perfil
    pg2 = pagina(estado=_estado_ia_20_min(), relogio=SEGUNDA)
    p2 = pg2.abrir('palacio')
    p2.wait_for_selector('[data-act=es-min][data-m="20"]')
    p2.click('[data-act=es-min][data-m="20"]')
    p2.click('[data-act=es-ir]')
    p2.wait_for_selector('.guia-in')
    p2.evaluate("location.hash = '#conversar-ia'")
    p2.wait_for_selector('.ci-passos')
    assert 'Conta 5 minutos' in p2.inner_text('.ci')
    p2.click('#guia [data-act=es-fim]')
    p2.wait_for_selector('#es-fim')
    p2.evaluate("location.hash = '#conversar-ia'")
    p2.wait_for_selector('.ci-passos')
    assert 'Conta 20 minutos' in p2.inner_text('.ci')
    p2.click('[data-act=ci-fim]')
    p2.wait_for_selector('#ci-texto')
    assert salvo(p2)['plano']['hoje']['conversa'] == 1200
