# 0032 — Origem do Palácio do Italiano

**Status** — Aceito em 27/12/2026.

## Contexto

O pedido foi um Palácio do Italiano no modelo do Palácio do Inglês, com uma lista própria de 144 aulas. Já existia uma adaptação do inglês para outra língua latina: o Palácio do Espanhol, que resolveu acentos, id permanente da aula, tradução na tela e avisos sobre a interferência do português.

## Decisão

- **Base técnica:** o código do Palácio do Espanhol (`0447d42`), mais a conversa com IA no plano, que o Palácio do Inglês (`1872658`) ganhou depois. Assim o italiano não repete o trabalho de tirar o inglês do código.
- **Conteúdo:** novo, escrito para esta lista. Nada foi traduzido do espanhol nem do inglês.
- **Ficou de fora:** a trilha Fala conectada do Palácio do Inglês. Ela depende de uma lista própria de vídeos (reduções e ligações da fala), que ainda não existe para o italiano.
- **Dados separados.** O GitHub Pages usa uma só origem para todos os repositórios do usuário. As chaves do navegador são `palacio-italiano*` e `palacio-it-*`, para não misturar o progresso com os outros palácios.
- **"Portuliano"** (`assets/core/portuliano.js`) substitui o portunhol: aponta só o que está sempre errado para quem fala português. Um teste confere que nenhuma frase certa do curso é acusada.

Os ADRs 0001 a 0031 e 0035 a 0047 foram herdados sem mudança: a decisão vale aqui, mas o texto cita o inglês ou o espanhol, e os números medidos lá (aulas, frases, trechos) não são deste curso.

## Consequências

Uma melhoria feita em um palácio precisa ser levada à mão para os outros, porque os repositórios são independentes.
