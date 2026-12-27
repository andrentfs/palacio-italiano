# 0049 — Como decidir a evolução do curso a partir de evidências

## Status

Aceito em 27/12/2026. Primeira rodada com Claude Opus 5.6, Gemini 4 Hydrogen e Codex GPT-6.3 Astra. A [revisão de aprendizagem](../revisao-aprendizagem.md) registra os casos reproduzidos na base `15fee61`. Este registro resume o debate e as decisões adotadas. As posições individuais são propostas, e os critérios de aceite são as decisões do projeto.

## Contexto

Uma aula podia exibir “2 de 1” depois de uma recarga. Uma frase com “non” omitido podia chegar a 80 dias sem revisão. Uma cópia saneada podia ser recusada na restauração. Esses casos mudaram a ordem do trabalho. A equipe priorizou a integridade dos dados e das avaliações antes de usar os resultados para adaptar sessões.

## Debate e alternativas

| Quem levantou o ponto | Proposta ou objeção | Como a decisão foi resolvida |
| --- | --- | --- |
| Claude | Contestar uma correção deve desfazer a penalidade daquela tentativa. Contar a contestação como prova de memória apaga erros anteriores. | Separar contestação, ajuda e acerto independente. Preservar a marca histórica sem reconstruir contadores antigos. |
| Gemini | Uma cópia pode passar pelo saneamento e falhar na importação. Recalcular todo o histórico também pode mudar vencimentos. | Validar a restauração e recuperar o último estado confiável do cartão. Em caso de dúvida, preservar o original e sinalizar a pendência. |
| Codex | Limitar o placar ao total esconderia tentativas duplicadas. Aumentar a nota mínima de fala deixaria passar uma inversão que recebeu 100%. | Retomar a tentativa gravada e tratar divergências de negação antes de promover um cartão. |
| Gemini e Codex | A sessão podia voltar da aula 41 para a 1, e uma conversa planejada para cinco minutos aparecia com vinte. | Usar o percurso nivelado e a duração da etapa ativa. Uma sessão adaptada continua respeitando essas escolhas. |
| Claude e Gemini | Dar ao aluno liberdade para praticar a própria frase sem contaminar a agenda de revisão. | Separar treino livre de aprovação. Frases marcadas como incorretas voltam à aula para correção. |

## Decisão

| Prioridade | Regra para a próxima alteração | Como verificar |
| --- | --- | --- |
| P0 | Cada tentativa produz um único resultado. A recuperação preserva a cópia original. A fala com sentido invertido não promove o cartão. | [Recarga e contestação](../../tests/navegador/test_integridade_pratica.py), [restauração](../../tests/navegador/test_recuperacao.py) e [fala](../../tests/unit/fala.test.js). |
| P1 | O percurso, o tempo escolhido e as evidências de ajuda acompanham a sessão. | [Percurso e conversa](../../tests/navegador/test_percurso_sessao_ia.py). |
| P2 | Adaptar a carga sem mudar o FSRS. A taxa de acertos só pesa a partir de seis tentativas em 14 dias. O treino livre não altera notas. | [Adaptação](../../tests/unit/estudo-adaptacao.test.js) e [frases próprias](../../tests/navegador/test_frases_proprias.py). |
| P3 | Extrair regras compartilhadas com testes de regressão e reconstruir os dados em pasta temporária antes da integração. | [Prática](../../tests/unit/pratica.test.js) e [verificação dos gerados](../../scripts/conferir_gerados.py). |

### Segunda rodada — legendas e áudio

O piloto da aula 21 mostrou que uma linha traduzida pode conter apenas parte de uma frase. O Codex excluiu do ditado um fragmento com fala adicional e sem pontuação de encerramento. O Gemini verificou que a aula 22 não oferecia faixa acessível e que a 23 tinha faixa original em inglês. Uma faixa traduzida para italiano pode divergir do áudio mesmo que o código do idioma seja `it`.

- Preservar os vídeos e os identificadores das aulas. Preferir legendas do canal e conferir o idioma falado. Se a origem ou o alinhamento forem duvidosos, deixar a aula pendente.
- Habilitar a tradução em português quando houver correspondência com as linhas em italiano. A legenda original pode ser usada sozinha. Não inventar texto para preencher lacunas.
- Incluir de duas a quatro perguntas por vídeo legendado. A pausa antecede a resposta e a legenda não pode revelá-la antes. Conferir [perguntas](../../tests/conteudo/test_perguntas_video.py) e [ditados](../../tests/conteudo/test_ditados.py).
- Oferecer o ditado quando o aluno tiver estudado uma aula com trecho elegível. Identificar a voz sintética quando ela substituir o áudio do vídeo.

### Aplicação da decisão no primeiro lote

- **Gemini** verificou as fontes das aulas 22 e 23 e preparou as traduções e perguntas de 32 e 33. A aula 23 fica pendente de revisão da faixa inglesa e dos exemplos de pronúncia.
- **Claude** comparou a transcrição automática com o áudio processado e quadros dos vídeos de 24, 26 e 27. A ausência de fala depois de 2min02s na aula 26 corresponde ao exercício escrito. Nas aulas 24 e 27, as explicações misturam idiomas.
- **Codex** integrou o lote e constatou que a Sombra selecionava frases em inglês na aula 27 mesmo quando o ditado as ignorava. A decisão foi preservar a legenda bilíngue e restringir a prática a trechos explicitamente selecionados. O [teste da Sombra](../../tests/unit/sombra.test.js) protege esse limite.

A primeira expansão chegou a 86 aulas com legenda local, 185 perguntas e 289 ditados. O [relatório de cobertura](../../scripts/cobertura_legendas.py) separa a trilha em italiano das 20 aulas introdutórias em português. A próxima rodada deve priorizar os vídeos sem faixa original acessível e as traduções pendentes.

## Consequências e revisão futura

A fila de erros pode crescer porque uma segunda tentativa assistida não apaga a primeira dificuldade. O número de aulas com legenda, tradução e ditado será diferente. Medir os três separadamente. Testes com player simulado verificam tempos e eventos. A qualidade de transcrição e a correspondência com a fala exigem escuta.

Na próxima rodada, registrar a data, o caso reproduzível, as propostas atribuídas a seus autores, a objeção mais forte, a escolha adotada e o teste que pode refutá-la. Se a equipe mudar uma regra, criar uma ADR sucessora e ligar as duas pelo índice. Revisitar os limites da adaptação quando houver evidência de sessões repetidamente curtas ou de revisão acumulada.

## 27/12/2026 — Custo e carga no computador

O usuário relatou aquecimento durante o processamento das aulas e pediu prioridade para execução remota e modelos econômicos. A causa térmica exata não foi medida. Codex, Gemini e Claude dividiram 908 trechos distintos que faltavam no lote de 77 aulas. A equipe reaproveitou o texto já disponível sem reiniciar o processamento local de áudio.

Usar scripts leves para deduplicação e conferência, modelos remotos menores para traduções rotineiras e modelos maiores para ambiguidades que exigem contexto. Enviar somente os trechos necessários. O custo por token e a quantidade de tokens são medidas diferentes.

A cobertura pode ocultar erros de sentido. Identificar as traduções automáticas até a revisão e excluir faixas com repetições espúrias. Conferir alinhamento, exemplos gramaticais e respostas antecipadas antes de retirar o aviso. Se a revisão revelar erros recorrentes, reavaliar o modelo com os mesmos trechos e comparar custo e correções necessárias.
