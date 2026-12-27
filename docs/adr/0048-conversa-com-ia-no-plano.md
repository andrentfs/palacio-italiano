# 0048 — A conversa com IA dentro do plano

**Status** — Aceito em 27/12/2026. Trazido do Palácio do Inglês, onde é o ADR 0045. Junta os prompts ([ADR 0011](0011-gerador-adaptativo-de-prompts.md)), as avaliações ([ADR 0012](0012-avaliacoes-externas-de-ia.md)) e o plano no Estudar agora ([ADR 0047](0047-plano-no-estudar-agora.md)).

## Contexto

O Meu plano já reservava tempo para conversar com uma IA externa, mas o Estudar agora não levava até lá e a conversa não somava no dia.

## Decisão

- **Um interruptor só:** a opção de conversa com IA do Meu plano. Desmarcada, ou sem plano, a conversa não aparece na sessão e não conta.
- **Tempo estimado, não medido.** São 5 minutos, 10 depois de 10 conversas e 15 depois de 30, com 5 a mais para quem escolheu Conversação. Se as três últimas avaliações tiverem mais erros do que acertos, desce um degrau. São valores de partida, sem estudo por trás.
- A conversa é a última etapa da sessão, a partir de 20 minutos. Nas sessões curtas, toma o lugar das outras falas.
- A tela `#conversar-ia` tem o pedido pronto, para abrir ou copiar, e o botão Terminei. A avaliação colada vai para o importador de sempre.
- Conta quando a pessoa toca em Terminei **ou** importa a avaliação da conversa, uma vez por dia.

## Consequências

Coleção opcional `conversaIa` (`n` e `ultima`) no progresso. Uma segunda conversa no mesmo dia não soma, e "Terminei" vale pela palavra da pessoa.
