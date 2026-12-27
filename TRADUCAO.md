# Tradução das legendas (PT-BR)

Nas aulas 1 a 20, traduza apenas os exemplos confirmados em italiano. As explicações em português permanecem como estão.

## Procedência e revisão

A primeira linha `# automática`, sem tabulação, identifica um TSV que ainda requer revisão. Preserve essa linha ao acrescentar lotes. Remova-a só depois de revisar o vídeo inteiro, inclusive os exemplos gramaticais, as pausas e a naturalidade em português brasileiro. A cobertura indica que cada frase tem uma tradução preenchida.

O lote de 77 aulas aproveitou traduções já calculadas com `Helsinki-NLP/opus-mt-tc-big-itc-itc`. Codex, Claude e Gemini completaram os trechos pendentes usando texto. Para novas aulas, priorize as legendas originais do canal e o processamento remoto. Confira se a faixa corresponde ao idioma falado antes de publicar.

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

## Entrada de um vídeo novo

1. Confira se a legenda corresponde ao áudio original. Ao editar uma transcrição automática, mantenha o cabeçalho `Source: asr` no VTT se remover os tempos individuais das palavras.
2. Gere as linhas com `python3 scripts/build_curso.py planilha/*.csv`. Para vídeo bilíngue, selecione as falas inteiramente em italiano em `legendas/italiano/<videoId>.txt`, uma por linha, com grafia idêntica à da legenda gerada. Em aulas de base portuguesa, o índice 6 recebe `it` nos exemplos e `pt` no restante. Em aulas de base italiana, as demais linhas recebem `mul`. Se uma linha alterna idiomas, divida a fonte apenas quando conhecer os tempos da mudança. Em caso de dúvida, deixe-a fora da seleção.
3. Crie de duas a quatro perguntas com `scripts/perguntas_video.py`. Confira se a fala que contém a resposta começa após a pausa e termina antes de revelar o resultado.
4. Confira as linhas repetidas. O TSV associa a tradução ao texto da legenda. O botão de tradução só aparece após preencher todas as linhas que exigem tradução.
5. Siga a [sequência de geração](README.md#editar-o-conteúdo) e confira `python3 scripts/cobertura_legendas.py --detalhes`. Os testes com o player simulado não substituem ouvir o trecho.

## Trechos selecionados

Se a fonte só permitir confirmar alguns exemplos, use `Coverage: excerpts` e `Blocks: separate` no cabeçalho do VTT, antes da primeira linha em branco. Cada bloco deve conter uma fala com início e fim conhecidos. Inclua `Source: asr` quando a origem for automática. Confira a seleção em `legendas/italiano` e as chaves exatas da tradução. As perguntas devem ter resposta no trecho seguinte à pausa.

O primeiro marcador preserva o tempo das falas, identifica a legenda como parcial e mantém os controles de legenda do YouTube disponíveis. O segundo impede que o gerador junte blocos consecutivos. Ao substituir os trechos por uma faixa contínua, remova o marcador de cobertura parcial e confira os tempos antes de republicar.
