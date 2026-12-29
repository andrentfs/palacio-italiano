import json

from test_palacio_vivo import estado, MANHA


def test_missao_e_acervo_persistem_sem_alterar_agenda(pagina):
    pg = pagina(estado=estado((3,)))
    p = pg.abrir('viagem')
    antes = pg.estado()['fsrs']
    p.click('[data-missao=roma]')
    p.click('#escolhas button:first-child')
    p.get_by_text('Venti euro.', exact=True).click()
    assert 'tente outra vez' in p.inner_text('#cena')
    p.get_by_text('Trenta euro.', exact=True).click()
    p.click('#escolhas button:last-child')
    assert 'A che ora' in p.inner_text('#cena')
    p.get_by_text('Alle nove e un quarto.', exact=True).click()
    assert pg.estado()['acervo']['concluidas'] == ['roma']
    p.click('#voltar-missoes')
    p.click('#app a[href="#acervo"]')
    p.fill('#buscar-acervo', 'FIRENZE')
    p.fill('[aria-label="Nome da lista"]', 'Meu roteiro')
    p.click('#roteiro form button')
    p.click('[data-item=firenze] button')
    p.select_option('[data-item=firenze] select', '0')
    assert pg.estado()['acervo']['favoritos'] == ['firenze']
    p.reload()
    p.select_option('#filtro-acervo', '0')
    assert 'Firenze' in p.inner_text('#resultados')
    assert pg.estado()['fsrs'] == antes


def test_reconstruir_nao_duplica_tentativa(pagina):
    pg = pagina(estado=estado((3,), erros={'a003-x1': 1}), relogio=MANHA)
    p = pg.abrir('treino')
    p.fill('#ans', 'chiavi')
    p.click('[data-act=tr-check]')
    assert '1/3' in p.inner_text('#tr-dias')
    p.click('[data-act=tr-frase]')
    p.fill('#tr-livre input', 'Dove sono le chiavi?')
    p.click('#tr-livre button')
    assert 'Frase correta' in p.inner_text('#tr-livre')
    assert len([x for x in pg.estado()['eventos'] if x.get('ctx') == 'treino']) == 1


def test_comparar_arquivos_nao_importa(pagina):
    pg = pagina(estado=estado((3,)))
    p = pg.abrir('revisao')
    antes = pg.estado()
    p.get_by_text('Comparar cópias do progresso').click()
    p.set_input_files('#comparar-copias', [
        {'name': 'copia.json', 'mimeType': 'application/json', 'buffer': json.dumps(estado((1, 2))).encode()},
        {'name': 'invalido.json', 'mimeType': 'application/json', 'buffer': b'{'}])
    p.wait_for_selector('#comparacao li')
    assert '2 aulas' in p.inner_text('#comparacao')
    assert 'Não foi possível comparar' in p.inner_text('#comparacao')
    assert pg.estado() == antes
