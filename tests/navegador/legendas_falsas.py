"""Curso, legendas, perguntas e ditados FICTÍCIOS para os testes de navegador.

O vídeo, a legenda, a pausa com pergunta, o ditado e a sombra dependem das legendas do YouTube, que chegam depois do
código. Aqui as linhas saem dos próprios exemplos do curso, no mesmo formato dos arquivos de data/, e o conftest as serve
no lugar dos arquivos reais quando o teste pede `legendas=True`. Assim os testes não mudam quando as legendas entrarem.
"""
import copy
import json
import pathlib
import sys

RAIZ = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / 'scripts'))
from build_ditados import hash32  # noqa: E402

CURSO = json.loads((RAIZ / 'data/curso.json').read_text(encoding='utf-8'))
PASSO, DURA = 6.0, 4.5


def completa(e):
    return e['frase'].replace('___', e['resposta'][0])


def linhas(i):
    """24 linhas ou mais: exemplos da aula e das cinco seguintes, e a frase da primeira lacuna já completa."""
    aulas, pares = CURSO['aulas'], []
    for a in (aulas + aulas[20:26])[i - 1:i + 5]:
        pares += list(zip(a['exemplos'], a['exemplos_pt']))
    x1 = aulas[i - 1]['exercicios'][0]
    pares.insert(4, (completa(x1), x1.get('pt', '')))
    out, vistos = [], set()
    for it, pt in pares:
        if it in vistos:
            continue
        vistos.add(it)
        ini = 8 + PASSO * len(out)
        if aulas[i - 1]['video']['lingua'] == 'pt':
            it, pt = pt or it, ''
        out.append([ini - .3, ini, ini + DURA, it, pt, [ini, ini + DURA]])
    return out


def ultima(frase):
    return frase.rstrip('.!?').split()[-1].strip('«»,')


def montar():
    curso, legendas, ditados = copy.deepcopy(CURSO), {}, {}
    for a in curso['aulas']:
        ls = linhas(a['id'])
        legendas[a['video']['id']] = ls
        a['video'].update(legenda=True, traducao=a['video']['lingua'] == 'it')
        a['paradas'] = []
        for n, k in enumerate((6, 11, 16), 1):
            certa = ultima(ls[k][3])
            outras = [o for o in dict.fromkeys(ultima(x[3]) for x in ls[k + 1:]) if o != certa][:2]
            a['paradas'].append({'t': round(ls[k][1] - .3, 2), 'fim': ls[k][2], 'frase': f'Pergunta {n}: com que palavra a frase termina?', 'opcoes': [outras[0], certa, outras[1]],
                                 'resposta': certa, 'explica': f'«{ls[k][3]}»', 'id': f"a{a['id']:03}-p{n}", 'v': 1, 'h': f'falsa{n}'})
            curso['legado'][f"P:{a['id']}:{n - 1}"] = a['paradas'][-1]['id']      # como o build faz com as pausas de verdade
        if a['video']['lingua'] == 'it':
            ditados[str(a['id'])] = [{'id': f"D:{a['id']}:{int(x[1] * 10)}", 'vid': a['video']['id'], 'ini': x[1] - .25, 'fim': x[2] + .4, 'en': x[3], 'pt': x[4], 'v': hash32(x[3])}
                                     for x in ls[::3][:6] if x[3][0].isupper() and 4 <= len(x[3].split()) <= 12]
    x = ditados['42'][0]
    ditados['42'] = [{**x, 'folga': True}]            # a frase divide a linha com outra: a tela diz que parte escrever
    return curso, legendas, {'v': 1, 'aulas': ditados}


CURSO_L, LEGENDAS, DITADOS = montar()
POR_ID = {a['id']: a for a in CURSO_L['aulas']}


def legenda(i):
    return LEGENDAS[POR_ID[i]['video']['id']]


def resposta_para(caminho):
    """Corpo JSON a servir para um caminho do site, ou None para deixar o arquivo real."""
    if caminho.endswith('/data/curso.json'):
        return CURSO_L
    if caminho.endswith('/data/ditados.json'):
        return DITADOS
    if '/data/legendas/' in caminho:
        return LEGENDAS.get(caminho.rsplit('/', 1)[1].removesuffix('.json'), [])
    return None
