# 0051 — Quais novidades do Espanhol adaptar ao Italiano

## Status

Proposta de 29/12/2026. Comparação por leitura entre o Palácio do Espanhol em `5674dff` e o Italiano em `ec7779c`. O primeiro lote implementa o treino em três dias, três missões com alternativas de texto, o acervo, a comparação de cópias e o download offline opcional. A sessão de dez minutos abaixo é um roteiro de uso sugerido.

## Segundo lote e limites do piloto

Adotamos a preparação manual de conversas em seis modos. A prévia geral não lê o diário. O aluno pode abrir uma prévia específica para corrigir a entrada escolhida. Notas e diário integram o backup, por isso a exportação avisa quando há textos pessoais. A comparação de pronúncia usa gravações temporárias e preserva só a autoavaliação.

Ampliamos as missões para seis cidades. O piloto de P3 oferece oito personagens, três histórias ramificadas e cinco atividades de leitura e escuta. A síntese depende de uma voz italiana local. Registramos o uso da transcrição para distinguir leitura apoiada de escuta. O desafio mensal guarda a primeira tentativa e alterna entre as cinco atividades. A fala e a escrita livres não recebem nota automática.

## Terceiro lote de P3

Ampliamos a biblioteca para 12 leituras com episódios, cinco histórias e 13 personagens. O calendário mantém os desafios anteriores a janeiro de 2027 e passa a percorrer as 12 atividades em um ano. Os cinco simulados autorais cobrem A1 a C1. Os níveis orientam a escolha do material e não equivalem a um resultado de proficiência.

Cada simulado registra apenas a data, o uso da transcrição e os acertos de leitura e escuta na primeira correção. Repetições mostram a correção atual sem substituir o resultado inicial. Os períodos de 7 e 30 dias separam os resultados com e sem transcrição. A fala é livre e a escrita usa um rascunho temporário. O aluno avalia ambas com critérios específicos da tarefa. A coleção de resultados é opcional para preservar backups anteriores.

## Gratuidade e hospedagem

O curso deve continuar gratuito para os alunos e sem custo adicional para quem o mantém. Todas as etapas abaixo devem funcionar no site estático do GitHub Pages, sem exigir servidor próprio, assinatura, chave de API ou conta de IA.

- Calcular recomendações e progresso no navegador. Manter o histórico no dispositivo e permitir a transferência por arquivo de backup.
- Publicar missões e diálogos com caminhos já escritos. Os seis modos de IA são modelos de texto para copiar por escolha do aluno. A prática deve poder ser concluída sem essa conversa.
- Oferecer leitura quando não houver voz local. No modo offline, disponibilizar os textos e exercícios já baixados e indicar que os vídeos do YouTube exigem conexão.
- Usar GitHub Actions dentro da franquia gratuita. Se ela se esgotar, interromper a execução e informar a pendência, sem contratar capacidade extra ou transferir o processamento pesado para o Mac.

Antes de aprovar cada módulo, verificar se o aluno consegue concluir a atividade sem pagar, sem conectar uma IA e sem fornecer credenciais. Se uma proposta depender de serviço pago, redesenhá-la ou adiá-la.

## O que já existe

O Italiano já escolhe [etapas de estudo](../../assets/core/estudo.js) para 10, 20 ou 40 minutos, oferece [treino de erros](../../assets/core/treino.js), [conversa com IA](../../assets/core/conversaIa.js) e [sinais de interferência do português](../../assets/core/portuliano.js). O Espanhol acrescenta uma central com roteiros de 15, 30 ou 40 minutos, um acervo pesquisável e um histórico de recuperação por questão.

## Debate

| Participante | Argumento | Consequência proposta |
| --- | --- | --- |
| Gemini 4 Hydrogen | Um bloco curto de reforço pode ajudar a começar, mas exigir que o aluno zere os erros antes de conversar tira oportunidades de praticar. | Sugerir até cinco minutos de treino quando houver evidência recente. Permitir pular e abrir a missão diretamente. |
| Claude Opus 5.6 | O treino atual já registra tentativas. Uma segunda fila e um novo histórico podem divergir do diagnóstico. O modo offline é independente e pode vir antes das missões se a conexão for a principal dificuldade. | Derivar a recuperação do histórico existente. Preservar os mecanismos de saneamento, restauração e agendamento. |
| Codex GPT-6.3 Astra | A central espanhola conta dias com acerto, mas seu registro de treino não distingue ajuda. O Italiano distingue tentativas assistidas, repetições e contestações. | Aproveitar essa distinção. Priorizar um piloto que combine treino e uso real da língua. Avaliar o offline separadamente. |

No Espanhol, consultar `assets/core/central.js` (rodada e plano), `assets/central.js` (alvos e precisão), `assets/oficina.js` (reforço e cópias), `assets/fluencia.js` (memória, diário e voz) e `assets/core/viagem.js` (missões). O núcleo de prática do Italiano tem responsabilidades próprias. Preservar as regras dos [ADRs 0049](0049-debate-e-evolucao-do-curso.md) e [0050](0050-idioma-por-trecho.md).

## Ordem sugerida

| Etapa | Entrega | Como avaliar |
| --- | --- | --- |
| P0 | Mostrar recuperação em três dias distintos no treino e em Estudar agora. Depois de acertar a lacuna, propor a frase inteira. | Contar no máximo um acerto independente por dia local, na primeira tentativa. Repetição imediata ou ajuda não avança. Erro válido reinicia a sequência. Contestação remove a penalidade sem conceder acerto. Verificar recarga, mudança de dia e restauração sem alterar os cartões FSRS. |
| P1 | Pilotar três missões de *Vivere in Italia* e um acervo com busca, recentes, favoritos e listas. | Usar o material das aulas 16 a 19. Cada escolha deve mudar a resposta seguinte. Permitir texto sem microfone e manter as explicações em português fora da avaliação de italiano. |
| P1 | Comparar até duas cópias com o progresso atual antes de restaurar e oferecer estudo offline opcional. | Separar as duas entregas. Prévia sem gravação. Abrir uma aula após reiniciar sem rede. Isolar o cache do Italiano e excluir progresso, gravações e vídeos externos. |
| P2 | Diário com sugestões de portuliano, comparação de duas gravações e retomada com IA por prévia editável. | Descartar gravações ao sair. Incluir texto pessoal só por escolha explícita. Oferecer os seis modos por instruções curtas, sem chamar uma API automaticamente. |
| P3 | Expandir histórias, leituras, episódios, personagens, desafio mensal e simulados autorais para italiano. | Identificar voz sintética. Comparar períodos equivalentes. Separar frequência de prática de desempenho e evitar atribuir certificação a um simulado. |

## Piloto de uma sessão de 10 minutos

1. **Três minutos** para recuperar *Vado a Roma* e reconstruir a frase sem pista.
2. **Quatro minutos** para escolher entre dois trens a Roma. A opção muda a hora de saída e o preço. Perguntar *A che ora parte il treno?* e *Quanto costa il biglietto?*
3. **Três minutos** para dizer ou escrever o plano de viagem e identificar a próxima dificuldade. A conversa externa é opcional.

Se não houver erros anteriores, oferecer a missão com um exemplo inicial. Para avaliar a utilidade, acompanhar a primeira resposta sem ajuda em outro dia e a conclusão da missão. Evitar interpretar repetição no mesmo dia como retenção. As verificações de implementação ficam para o GitHub Actions em branch autorizada.
