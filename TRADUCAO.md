# Tradução das legendas (PT-BR)

Só as aulas 21 a 144 precisam de tradução: as 20 primeiras são em português.

## Ciclo
1. `python3 scripts/trad_lote.py proximo --n 60`
2. Traduza as linhas numeradas e salve um array JSON em `/tmp/lote.json`.
3. `python3 scripts/trad_lote.py grava <video> /tmp/lote.json`
4. A cada ~10 vídeos, gere o curso e faça commit em um ramo:
   `python3 scripts/build_curso.py planilha/plano_estudos_italiano_144_aulas.csv`

## Regras
- Português do Brasil natural, frase de legenda, uma tradução por linha, na mesma ordem.
- Nunca junte nem divida linhas, e não puxe para uma linha o que vem na seguinte: os cortes coincidem com as pausas de pergunta.
- Antes do tempo de uma pausa, a tradução não pode entregar a resposta (veja a lista "PAUSAS").
- Palavra ou estrutura que o professor está ensinando fica em italiano. Se ajudar, ponha o sentido entre parênteses: "magari (quem dera)".
- Legenda automática tem erros: traduza o que o professor quis dizer.
- Música, ruído ou linha vazia: "…".
