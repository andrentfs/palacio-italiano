# Revisão do Palácio do Italiano

Base examinada em 27/12/2026 no commit `15fee61`. Este documento registra o diagnóstico anterior à implementação. Os resultados observados descrevem essa versão de referência.

## O que corrigir primeiro

A fala sobe para a primeira prioridade junto com a prática e a recuperação de dados. O problema mais grave reproduzido foi adiar por 80 dias a revisão de uma frase dita com o sentido invertido. As seções abaixo agrupam o trabalho por área. Antes de mudar o formato salvo, testar a leitura de uma cópia da versão anterior.

### 1. Preservar as tentativas e explicar o resultado

Reprodução em Chromium com a primeira lacuna da aula 3, em uma fila reduzida a uma questão. A resposta esperada é *chiavi*. Cada linha começa em um estado novo.

| Ação | Resultado observado | Critério de aceite proposto |
|---|---|---|
| Acertar, recarregar antes de Próximo e acertar de novo | Dois eventos de primeira tentativa e placar “2 de 1” | Retomar o resultado já salvo. Um único evento e um único avanço |
| Errar e acertar quando a questão volta | O contador de erros fica vazio | Concluir a rodada e manter o erro para um treino posterior |
| Começar com um erro pendente, abrir a tradução e acertar | Evento com ajuda, erro apagado e “Perfeito!” | Mostrar “com ajuda” e preservar a dificuldade |
| Errar duas vezes e contestar só a segunda resposta | “Perfeito!” apesar do primeiro erro ainda registrado | Anular apenas o efeito da segunda tentativa. A primeira continua errada |

Uma resposta pode estar certa na primeira tentativa e ter recebido ajuda. Exibir essas duas informações separadamente. Para abater uma dificuldade, exigir acerto independente na primeira tentativa de outra rodada. Uma contestação corrige o resultado declarado daquela tentativa e mantém a indicação de que houve contestação.

No [treino](../assets/app.js#L2558), contestar hoje desconta dois erros. No [painel](../assets/core/aprendizagem.js#L114), a contestação pode aparecer como acerto independente. A proposta é desfazer somente o acréscimo da tentativa contestada e exibi-la em categoria própria. Preservar a marca de contestação nos dados antigos, sem tentar adivinhar contadores históricos.

Persistir o resultado e a posição da fila na mesma gravação. Identificar a rodada, a posição e a questão, pois a mesma questão pode voltar. Antes de avançar ou contestar, verificar que a tela ainda representa a tentativa salva. Testar recarga, duas abas, troca de progresso e refazer exercícios. Limitar o placar ao total apenas esconderia os eventos duplicados.

Referências em [prática](../assets/app.js#L1202), [contestação](../assets/app.js#L2864) e [regra do treino](adr/0037-treino-dos-erros-e-sequencia.md).

### 2. Tornar a cópia restaurável

No teste de recuperação, um cartão válido recebeu uma data de vencimento inválida. O saneamento isolou o cartão, mas a validação recusou o resultado porque faltava o cartão da última revisão. Esse caso exige dados previamente danificados.

- Guardar o original e validar os vínculos entre eventos, sessões, histórico e cartões antes de substituir o progresso.
- Se a última revisão for íntegra e inequívoca, recuperar o cartão a partir do resultado salvo em `depois`. Recalcular tudo com outra versão do agendador pode mudar datas.
- Quando faltarem evidências, preservar os dados para diagnóstico e indicar o que ficou de fora. Não inventar respostas nem sobrescrever a última cópia válida.
- Oferecer seleção de arquivo e colagem com a mesma validação. Mostrar data e quantidade de aulas antes da substituição. Incluir no teste um arquivo válido acima de 120 mil bytes. Esse limite pertence às avaliações de IA e não deve ser herdado pelo importador de progresso.

**Aceite.** Exportar, restaurar em um perfil vazio e comparar aulas, erros e datas de revisão. Repetir com evento órfão, cartão danificado e cópia antiga. Uma importação recusada mantém o progresso local intacto.

Referências em [validação de vínculos](../assets/core/estado.js#L290), [saneamento](../assets/core/estado.js#L379) e [restauração](../assets/app.js#L314).

### 3. Manter o percurso e o tempo da sessão

| Cenário reproduzido no Chromium | Resultado observado | Resultado esperado |
|---|---|---|
| Nivelamento na aula 41, bloco de 90 minutos, nenhuma aula concluída | Aula 41 por 61 min, aula 1 por 25 min e conversa por 4 min | Seguir da 41 para a 42, considerando aulas já feitas |
| Sessão de 20 min, objetivo de fala, 30 conversas anteriores | A grade reserva 5 min para IA. A tela oferece 20 min e credita 1.200 segundos | Usar os 5 min reservados no pedido, na tela e no registro de 300 segundos |

Usar o mesmo percurso no plano e na sessão. Ao concluir uma aula da sessão ativa, oferecer a próxima etapa ou o resumo. Hoje a rota do plano permite retomar, mas perde-se a continuidade. Manter a navegação normal para quem abriu uma aula avulsa.

Fixar a duração da conversa ao criar a etapa. Vincular essa duração ao identificador da conversa para que o pedido em cache e uma avaliação importada após o fim da sessão usem o mesmo valor. Para uma nova conversa avulsa, usar a estimativa do perfil. Conferir as duas ordens possíveis de “Terminei” e importação da avaliação, com um único crédito por dia.

Referências em [próximas aulas](../assets/app.js#L2428), [conclusão](../assets/app.js#L2966), [reserva da conversa](../assets/core/estudo.js#L35), [pedido à IA](../assets/app.js#L737) e [registro](../assets/core/conversaIa.js#L28).

### 4. Proteger a revisão de fala e o sentido das respostas

**Teste combinado no Chromium.** Usei o reconhecimento simulado dos testes do projeto, sem áudio real. Na etapa Falar da aula 9, ativei o modo de memória e enviei seis vezes seguidas a mesma transcrição negativa. O cartão começou sem histórico, passou pelas seis caixas e terminou com zero erros. Os intervalos foram 1, 3, 7, 16, 35 e 80 dias, todos na mesma sessão. Esse baralho de frases é separado do FSRS das aulas.

Proposta para [o agendamento das frases](../assets/core/fala.js#L80). Permitir repetir livremente. Só promover o cartão quando ele for novo ou estiver vencido e houver recuperação independente. Se o aluno contestar um erro do microfone, desfazer a penalidade sem promover o cartão nem contar duas respostas. Cobrir também [a repetição dentro da aula](../assets/app.js#L499) e [a conversa](../assets/falar.js#L241).

Na aula 9, *Non ho un amico a Roma* recebeu 100% para o alvo *Ho un amico a Roma*. A comparação mede quantas palavras esperadas apareceram em ordem. Uma palavra extra pode inverter o sentido.

Testei também entradas artificiais com os 576 exemplos do curso. Nos 519 sem a palavra *non*, acrescentá-la no início manteve todos acima ou no limite de 80%. Nos 57 restantes, retirar a primeira ocorrência manteve 46 acima ou no limite. Esses números medem a sensibilidade do algoritmo a uma alteração de texto. Não estimam quantos alunos erram nem quantas frases alteradas são naturais.

- Na [conversa 20](../assets/core/fala.js#L27), o exercício pede seis algarismos de telefone. O avaliador aceitou *un caffè, una brioche, un tavolo, una sedia, un libro, una penna*. Exigir uma sequência de dígitos ou numerais falados e testar os dois formatos.
- Na repetição guiada, sinalizar a divergência e oferecer nova escuta. Na recuperação de memória, impedir avanço automático do cartão quando houver inversão de sentido. Testar também *Io ho un amico a Roma*, que preserva o sentido.
- Na escrita, normalizar em NFC antes da comparação. A mesma grafia com acento decomposto foi rejeitada em 36 dos 144 ditados testados. Manter a distinção entre *e* e *è*.
- Em “Sua frase”, tratar regras ambíguas como avisos. *Mi domandavo se sarebbe venuto* dispara a regra de condição, embora seja uma pergunta indireta. Se houver revisão manual, separar frases escolhidas pelo aluno das aprovadas por avaliação.

Referências em [comparação de voz](../assets/core/sombra.js#L43), [cartões de fala](../assets/falar.js#L304), [normalização escrita](../assets/core/pratica.js) e [Portuliano](../assets/core/portuliano.js#L75).

### 5. Mostrar apenas atividades disponíveis

Na revisão inicial, o catálogo de ditados com áudio original estava vazio. Manter os ditados com voz sintetizada e o vocabulário dos exemplos. Exibir o atalho do professor quando houver trecho elegível em uma aula estudada. Em acesso direto, explicar a disponibilidade e oferecer uma atividade possível.

Pilotar legendas a partir da aula 21, onde começam os vídeos em italiano. Medir aulas com legenda, trechos utilizáveis e perguntas sincronizadas. Um teste que percorre zero trechos pode passar sem validar áudio algum.

## Decisões do debate

| Proposta discutida | Recomendação e motivo |
|---|---|
| Subir a nota mínima da fala | A inversão recebeu 100%. Conferir negação e objetivo da tarefa, preservando acréscimos naturais como *per favore*. Se houver dúvida, pedir nova tentativa sem penalidade |
| Recalcular o histórico inteiro ao reparar um cartão | Preferir o último resultado válido guardado. Sem base confiável, sinalizar a aula para revisão sem criar nota fictícia |
| Perguntar a duração a cada conversa | Usar o tempo já escolhido na sessão. Uma confirmação editável pode ser útil para conversas avulsas |
| Permitir que o aluno aprove a própria frase | Oferecer treino livre separado. A autoavaliação não deve alterar os cartões e o histórico FSRS |

## Como verificar a entrega

- Transformar os cenários acima em testes de regressão antes de cada correção. Os testes exploratórios usaram estados controlados. A suíte de regressão agora inclui [integridade da prática](../tests/navegador/test_integridade_pratica.py) e [recuperação do progresso](../tests/navegador/test_recuperacao.py).
- Rodar a suíte nos três navegadores configurados e testar a restauração em um contexto novo.
- Acrescentar a verificação dos arquivos gerados e executar a integração contínua também nos envios à branch principal.
- Extrair a lógica de tentativas para um módulo testável junto com a primeira correção. Adiar uma reorganização ampla até estabilizar os fluxos.

Na revisão inicial passaram 300 testes unitários, 10 de conteúdo e 29 de navegador em Chromium referentes ao plano e às sessões. Os casos exploratórios acima são verificações adicionais. A revisão não abrangeu a suíte completa de navegadores nem a validação linguística de todas as aulas.


## Implementação de P2 e P3

- A aula 21 tem 75 linhas traduzidas, três pausas com perguntas e quatro ditados com áudio do vídeo. Os testes conferem texto, tradução, vídeo, tempo e versão dos trechos. O player é simulado no navegador.
- Em **Falar → Minhas frases**, o aluno pode repetir frases próprias, inclusive as que ainda não foram aprovadas. A tela indica a origem e o treino livre não dá nota nem agenda revisões.
- **Estudar agora** considera o histórico recente e as revisões pendentes. Em caso de dificuldade, reserva mais tempo para consolidar o que já foi estudado. A sessão explica o ajuste e mantém a ordem das aulas e a agenda de revisão.
- O módulo [pratica.js](../assets/core/pratica.js) reúne a validação da tentativa, a comparação de respostas e a ordem das alternativas. A [conferência de arquivos gerados](../scripts/conferir_gerados.py) roda no teste local e no GitHub Actions.
