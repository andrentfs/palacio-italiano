import functools
import threading

from conftest import _ServidorLocal, _Silencioso, RAIZ


def test_reabre_e_estuda_com_servidor_desligado(navegador):
    handler = functools.partial(_Silencioso, directory=str(RAIZ))
    with _ServidorLocal(('127.0.0.1', 0), handler) as srv, navegador.new_context() as ctx:
        srv.daemon_threads = True
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        p = ctx.new_page()
        base = f'http://127.0.0.1:{srv.server_address[1]}/'
        try:
            p.goto(base + '#offline')
            p.click('#baixar-offline')
            p.wait_for_function("document.querySelector('#estado-offline').textContent.includes('Disponível offline')", timeout=60000)
            p.wait_for_function('!!navigator.serviceWorker.controller')
        finally:
            srv.shutdown()
            srv.server_close()
        p.goto(base + 'index.html#viagem-roma')
        p.click('#escolhas button:first-child')
        p.get_by_text('Trenta euro.', exact=True).click()
        p.wait_for_selector('#cena button:disabled')
        p.evaluate('Palacio.ocioso()')
        p.reload()
        p.wait_for_selector('#escolhas')
        assert p.evaluate("fetch(Palacio.versao.dado('data/ditados.json')).then(r=>r.ok)")
        assert p.evaluate("Palacio.depuracao.salvo()")['acervo']['concluidas'] == ['roma']
        p.evaluate("location.hash='guia'")
        p.wait_for_selector('#bo-cartoes article')
        assert p.locator('#bo-cartoes article').count() == 24
        p.click('[data-fav="0"]')
        p.wait_for_selector('[data-fav="0"][aria-pressed=true]')
        p.reload()
        p.wait_for_selector('[data-fav="0"][aria-pressed=true]')
        p.evaluate("location.hash='ouvido'")
        p.wait_for_selector('#bo-fonte')
        p.select_option('#bo-fonte', '1')
        p.wait_for_selector('#bo-avancar')
        p.click('#bo-avancar')
        p.wait_for_selector('#bo-pratica textarea')
