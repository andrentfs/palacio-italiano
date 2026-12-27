# 0034 — Tradução na tela: ligada até o fim do A1

**Status** — Aceito em 27/12/2026.

## Contexto

Quem começa do zero não acompanha um vídeo só em italiano. Com a tradução sempre na tela, porém, o aluno lê em português e não treina o ouvido. No Palácio do Espanhol, todos os vídeos são na língua estudada e o corte ficou na aula 20. Aqui as 20 primeiras são em português, então na aula 21 o aluno ainda não ouviu quase nada de italiano.

## Decisão

- A opção **Tradução em português** existe em toda aula com vídeo em italiano e legenda traduzida.
- Aulas 21 a 48 (fim do A1): vem ligada, e a escolha do aluno fica guardada no aparelho.
- Da 49 em diante: começa desligada em cada aula. O aluno pode ligar, e a escolha vale só para aquela aula.
- No primeiro play depois da aula 48, um recado convida a tentar sem a tradução, uma única vez.
- **Não entendi** pausa o vídeo e traduz só aquela frase, em qualquer aula.
- O corte é `ULTIMA_COM_APOIO`, em `assets/app.js`.

## Consequências

A preferência fica no `localStorage`, como o tema: não entra no progresso nem no backup. Enquanto uma aula não tem legenda própria, vale a legenda do YouTube, sem tradução.
