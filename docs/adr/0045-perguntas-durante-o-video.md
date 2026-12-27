# 0045 — Perguntas durante o vídeo

**Status** — O piloto de italiano tem três perguntas na aula 21. Em 24/12/2026 vieram do Palácio do Inglês o jeito de pausar e a ferramenta.

## Decisão

- A pausa cai antes do começo **certo** da fala que responde. A legenda da resposta só aparece depois da pausa.
- As pausas podem ser desligadas na própria aula, e dar play continua o vídeo sem precisar responder ([ADR 0041](0041-player-dentro-das-regras.md)).
- `scripts/perguntas_video.py` mostra os trechos de cada legenda e grava a linha `Q:` com os tempos. Pausa marcada com `~` não recorta a legenda.
- O asterisco marca a resposta certa no conteúdo. O app muda a ordem das opções ao carregar.

## Consequências

As aulas sem legenda local ficam sem perguntas sincronizadas. O conteúdo foi escrito com IA a partir das legendas e não foi revisado por um professor de italiano.
