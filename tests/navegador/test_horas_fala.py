"""Variações de escrita geradas pelo reconhecimento de voz: números por extenso ou em algarismos."""
def test_numeros_na_fala(pagina):
    pg = pagina(estado={'aulas': {'1': {'viu': True, 'pratica': True,
        'veredito': 'correta', 'voz': {}}}, 'videos': {}, 'erros': {}},
        init="""window.SpeechRecognition = class {
            start() {
                this.onresult({results: [[{transcript: window.fraseTeste}]]});
                this.onend();
            }
        }""")
    p = pg.abrir('aula-1')
    for numero, ok in [('20', False), ('ventidue', False), ('ventuno', True), ('21', True)]:
        frase = f"L'alfabeto italiano ha {numero} lettere"
        p.evaluate('s => {window.fraseTeste=s}', frase)
        p.click('[data-row="1-0"]')
        assert frase in p.inner_text('#heard-1-0')
        assert (p.inner_text('#score-1-0') == '100%') == ok, numero
        assert (p.locator('#heard-1-0 s').count() == 0) == ok, numero
    assert pg.estado()['aulas']['1']['voz']['0'] == 100
