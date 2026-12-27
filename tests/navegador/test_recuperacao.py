"""Recuperação de progresso danificado e importação por arquivo ou colagem
(docs/revisao-aprendizagem.md, seção 2)."""
import json

import pytest

from test_auditoria2 import EV, CARTAO, LINHA, _v2

LOCAL = {'aulas': {'1': {'status': 'concluido', 'data': '2026-11-20', 'voz': {}}}, 'videos': {}, 'erros': {}}


def bom():
    return _v2(aulas={str(i): {'status': 'concluido', 'data': '2026-11-20', 'voz': {}} for i in (1, 2, 3)},
               erros={'a001-x1': 2}, eventos=[EV(1, sessao='s1')],
               fsrs={'cartoes': {'1': {'cartao': CARTAO, 'atualizadoEm': '2026-12-01T10:00:00.000Z'}}, 'revlog': [LINHA()]})


def cartao_danificado():
    e = json.loads(json.dumps(bom()))          # o cartão e o `depois` do fixture são o mesmo objeto
    e['fsrs']['cartoes']['1']['cartao']['dueAt'] = 'amanhã'
    return e


def orfao():
    e = bom(); e['eventos'] = []
    return e


def enviar(p, texto, via):
    if via == 'colar':
        p.fill('#importbox', texto, timeout=60_000)
    else:
        p.set_input_files('#importarquivo', {'name': 'copia.json', 'mimeType': 'application/json', 'buffer': texto.encode()})
    p.wait_for_function("document.querySelector('#importprevia').textContent.trim().length > 0")


def importar(p, botao='import'):
    p.evaluate("document.querySelector('#toast').textContent = ''")
    p.click(f'[data-act={botao}]')
    p.wait_for_function("document.querySelector('#toast').textContent.length > 0")
    return p.inner_text('#toast')


@pytest.mark.parametrize('via', ['colar', 'arquivo'])
def test_exportar_e_restaurar_em_perfil_vazio(pagina, via):
    p = (a := pagina(estado=bom(), chave='palacio-italiano-v1')).abrir('revisao')
    exportado = a.estado()
    q = (b := pagina()).abrir('revisao')
    enviar(q, json.dumps(exportado), via)
    previa = q.inner_text('#importprevia')
    assert '3 aulas concluídas' in previa and '01/12/2026' in previa
    assert not (b.estado() or {}).get('aulas'), 'a prévia não grava nada'
    assert 'importado' in importar(q)
    novo = b.estado()
    for k in ('aulas', 'erros', 'eventos', 'fsrs'):
        assert novo[k] == exportado[k], k
    assert not q.inner_text('#importprevia').strip()


@pytest.mark.parametrize('via', ['colar', 'arquivo'])
def test_arquivo_acima_de_120_mil_bytes(pagina, via):
    e = bom()
    e['eventos'] += [EV(i, t='2026-11-30T10:00:00.000Z') for i in range(2, 1500)]
    texto = json.dumps(e)
    assert len(texto.encode()) > 120_000
    p = (pg := pagina(estado=LOCAL)).abrir('revisao')
    enviar(p, texto, via)
    assert 'importado' in importar(p)
    assert len(pg.estado()['eventos']) == 1499


def test_cartao_danificado_e_refeito_e_o_original_fica_guardado(pagina):
    texto = json.dumps(cartao_danificado())
    p = (pg := pagina(estado=LOCAL)).abrir('revisao')
    enviar(p, texto, 'arquivo')
    assert 'Cartão refeito' in p.inner_text('#importprevia')
    assert 'importado' in importar(p)
    assert pg.estado()['fsrs']['cartoes']['1']['cartao'] == CARTAO
    assert texto in pg.copias('corrompido').values()
    assert p.locator('#copias [data-tipo=corrompido]').count() == 1, 'a cópia aparece na tela sem recarregar'


def test_evento_orfao_recusa_e_so_entra_com_a_escolha_do_aluno(pagina):
    texto = json.dumps(orfao())
    p = (pg := pagina(estado=LOCAL)).abrir('revisao')
    antes = pg.chaves()
    enviar(p, texto, 'colar')
    assert 'problemas' in importar(p)
    assert pg.chaves() == antes, 'a recusa não pode mudar nada'
    assert 'importado' in importar(p, 'import-parcial')
    e = pg.estado()
    assert e['eventos'] == [] and e['fsrs']['revlog'][0]['eventos'] == [] and e['fsrs']['revlog'][0]['nota'] == 3
    assert e['quarentena']['revlogOriginal'][0]['eventos'] == ['e1']
    assert texto in pg.copias('corrompido').values()
    assert p.evaluate('e => Palacio.estado.validarCompleto(e)', e) == []
    p.click('[data-act=restore-prev]')
    p.wait_for_function("document.querySelector('#toast').textContent.includes('restaurada')")
    assert list(pg.estado()['aulas']) == ['1']


def test_copia_antiga_v1_e_arquivo_invalido(pagina):
    p = (pg := pagina(estado=bom(), chave='palacio-italiano-v1')).abrir('revisao')
    antes = pg.chaves()
    enviar(p, '{isto não é json', 'arquivo')
    assert 'não é JSON' in importar(p)
    assert pg.chaves() == antes
    enviar(p, json.dumps({'aulas': {'7': {'status': 'concluido', 'data': '2026-11-02', 'voz': {}}}, 'videos': {}, 'erros': {}}), 'arquivo')
    assert '1 aula concluída' in p.inner_text('#importprevia') and '02/11/2026' in p.inner_text('#importprevia')
    assert 'importado' in importar(p)
    assert list(pg.estado()['aulas']) == ['7']


GRAVAR = """([chave, valor]) => new Promise((ok, no) => { const r = indexedDB.open(Palacio.banco.NOME);
  r.onsuccess = () => { const t = r.result.transaction(Palacio.banco.STORE, 'readwrite');
    t.objectStore(Palacio.banco.STORE).put(valor, chave);
    t.oncomplete = () => { r.result.close(); ok(); }; t.onerror = no; }; r.onerror = no; })"""


def test_abrir_progresso_salvo_com_cartao_danificado(pagina):
    p = (pg := pagina(estado=LOCAL)).abrir('revisao')
    p.evaluate(GRAVAR, ['principal', {'formato': 'palacio/idb1', 'rev': 9, 'autor': 'x', 'gravadoEm': '2026-12-02T10:00:00.000Z', 'estado': cartao_danificado()}])
    p.reload(); p.wait_for_selector('#importbox')
    assert 'Cartão refeito' in p.inner_text('#aviso')
    e = pg.estado()
    assert e['fsrs']['cartoes']['1']['cartao'] == CARTAO
    assert e['quarentena']['cartoes']['1']['cartao']['dueAt'] == 'amanhã'
    assert pg.copias('corrompido')
    enviar(p, json.dumps(e), 'colar')
    assert 'importado' in importar(p), 'o app aceita de volta o que ele mesmo recuperou'


@pytest.mark.parametrize('dano', ['cartao', 'orfao'])
def test_restaurar_copia_anterior_danificada(pagina, dano):
    p = (pg := pagina(estado=LOCAL)).abrir('revisao')
    e = cartao_danificado() if dano == 'cartao' else orfao()
    p.evaluate(GRAVAR, ['backup-anterior', {'salvoEm': '2026-12-02T10:00:00.000Z', 'motivo': 'importar', 'rev': 1, 'estado': e}])
    p.reload(); p.wait_for_selector('[data-act=restore-prev]')
    antes = pg.chaves()
    msg = importar(p, 'restore-prev')
    if dano == 'cartao':
        assert 'restaurada' in msg
        assert pg.estado()['fsrs']['cartoes']['1']['cartao'] == CARTAO
        assert any('amanh' in t for t in pg.copias('corrompido').values())
    else:
        assert 'não foi usada' in msg and pg.chaves() == antes
        p.wait_for_selector('[data-act=import-parcial]')
        assert 'importado' in importar(p, 'import-parcial')
        assert len(pg.estado()['aulas']) == 3


def test_falha_de_gravacao_mantem_o_progresso_e_a_previa(pagina):
    from test_auditoria import falha_gravacao
    p = (pg := pagina(estado=LOCAL)).abrir('revisao')
    enviar(p, json.dumps(cartao_danificado()), 'arquivo')
    p.evaluate(falha_gravacao('QuotaExceededError', '*'))
    antes = pg.chaves()
    assert 'Nada foi trocado' in importar(p)
    assert pg.chaves() == antes
    assert '3 aulas concluídas' in p.inner_text('#importprevia')
