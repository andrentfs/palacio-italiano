# 0033 — Lista de 144 aulas e língua do vídeo

**Status** — Aceito em 27/12/2026.

## Contexto

A planilha tem 144 vídeos em 29 dias. As aulas 1 a 20 têm vídeo em português; da 21 em diante, o vídeo é em italiano. A mudança de língua é o momento mais difícil do curso.

## Decisão

- `id` é permanente e ligado ao vídeo em `conteudo/ids-aulas.tsv`; `num` é a posição na planilha. Hoje são iguais. Se a lista mudar, o id fica com o vídeo, um id novo nunca foi usado antes e o de aula removida não volta.
- A língua do vídeo fica em `video.lingua` (`pt` ou `it`) em `data/curso.json`.
- **Vídeo em português:** a legenda é em português, sem tradução nem palavra tocável. Não soma horas de italiano ouvido. O ditado não usa a voz do professor, e a Sombra usa os exemplos da aula.
- **Aula 21:** um aviso explica que os vídeos passam a ser em italiano e o que ajuda a acompanhar.
- **Oito ambientes**, na ordem dos temas: Casa Tua, Il Quartiere, Bar e Trattoria, Clinica e Palestra, Ufficio a Milano, Aeroporto, Stazione e Hotel, Auditorium e Stampa, La Piazza.
- A posição da resposta certa na múltipla escolha é sorteada pelo gerador, sempre igual para o mesmo texto. Antes, ela caía quase sempre em primeiro.

## Consequências

Trocar um vídeo na planilha pede um id novo e o conteúdo da aula de novo.
