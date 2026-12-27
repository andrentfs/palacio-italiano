#!/usr/bin/env python3
"""Mostra a cobertura publicada por aula e aponta vídeos que ainda exigem revisão."""
import argparse
import json
from pathlib import Path

DADOS = Path(__file__).resolve().parents[1] / 'data'


def ler(nome):
    return json.loads((DADOS / nome).read_text(encoding='utf-8'))


def intervalos(numeros):
    grupos = []
    for n in sorted(numeros):
        if grupos and grupos[-1][-1] == n - 1:
            grupos[-1].append(n)
        else:
            grupos.append([n])
    return ', '.join(str(g[0]) if len(g) == 1 else f'{g[0]}–{g[-1]}' for g in grupos) or 'nenhuma'


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--detalhes', action='store_true', help='inclui a tabela por aula em TSV')
    args = ap.parse_args()
    ditados = ler('ditados.json')['aulas']
    curso = ler('curso.json')['aulas']
    parciais = [a['num'] for a in curso if a['video'].get('legendaParcial')]
    sem = [a['num'] for a in curso if not a['video'].get('legenda')]
    sem_pt = [a['num'] for a in curso if a['video'].get('legenda') and not a['video'].get('traducao')]
    aulas = [a for a in curso if a['video']['lingua'] == 'it']
    fontes, traduzidas, com_audio, pendentes = [], [], [], []
    linhas = traduzidas_pt = perguntas = trechos = 0
    if args.detalhes:
        print('Aula\tVídeo\tFonte\tLinhas\tPT\tPerguntas\tDitados')
    for aula in aulas:
        video, n = aula['video'], aula['num']
        vid = video['id']
        lista = ler(f'legendas/{vid}.json') if video.get('legenda') else []
        pt = sum(bool(len(x) > 4 and x[4]) for x in lista)
        qs, ds = len(aula.get('paradas', [])), len(ditados.get(str(aula['id']), []))
        linhas += len(lista)
        traduzidas_pt += pt
        perguntas += qs
        trechos += ds
        fonte = 'pendente'
        if lista:
            fontes.append(n)
            fonte = 'automática' if video.get('legendaAutomatica') else 'canal'
            if video.get('legendaParcial'):
                fonte = 'trechos'
            if video.get('traducao'):
                traduzidas.append(n)
        else:
            pendentes.append(n)
        if ds:
            com_audio.append(n)
        if args.detalhes:
            print(n, vid, fonte, len(lista), pt, qs, ds, sep='\t')
    print(f'{len(fontes)} de {len(aulas)} aulas da trilha em italiano com legenda local ({linhas} linhas).')
    print(f'{traduzidas_pt} linhas em português. Tradução das linhas disponíveis nas aulas {intervalos(traduzidas)}.')
    print(f'{perguntas} perguntas sincronizadas. {trechos} ditados em {len(com_audio)} aulas.')
    print(f'Sem legenda local ({len(pendentes)}) — {intervalos(pendentes)}.')
    iniciais = [a for a in curso if a['video']['lingua'] == 'pt']
    bil = [a for a in iniciais if a['video'].get('bilingue')]
    falas = [x for a in bil for x in ler(f"legendas/{a['video']['id']}.json") if x[6] == 'it']
    faltam = [a['num'] for a in iniciais if not a['video'].get('legenda')]
    print(f'{len(bil)} de {len(iniciais)} aulas introdutórias com italiano selecionado — {intervalos([a["num"] for a in bil])}.')
    print(f'{len(falas)} linhas em italiano, {sum(bool(x[4]) for x in falas)} com tradução. '
          f'{sum(len(ditados.get(str(a["id"]), [])) for a in bil)} ditados nessas aulas.')
    print(f'Introdutórias sem legenda local ({len(faltam)}) — {intervalos(faltam)}.')
    print(f'{len(curso)-len(parciais)-len(sem)} aulas com faixa ao longo do vídeo, {len(parciais)} com trechos selecionados e {len(sem)} sem legenda.')
    print(f'Só trechos — {intervalos(parciais)}.')
    print(f'Tradução pendente ({len(sem_pt)}) — {intervalos(sem_pt)}.')


if __name__ == '__main__':
    main()
