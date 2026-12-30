# Palácio do Italiano

Site estático e interativo para brasileiros aprenderem italiano com vídeos do YouTube e o **Método de Loci** (Palácio da Memória).
São 144 aulas em 29 dias, com até cinco por dia, do alfabeto ao B2/C1. Com **Meu plano**, você define outro ritmo.

As aulas 1 a 20 trazem explicações em português e exemplos em italiano. Da aula 21 em diante, há aulas em italiano e aulas que alternam italiano com outros idiomas, como inglês.

| Ambiente | Aulas | O que você aprende |
|---|---|---|
| 1. Casa Tua | 1–20 | alfabeto, sons, saudações, artigos, *essere* e *avere* |
| 2. Il Quartiere | 21–40 | consoantes duplas, *c'è* e *ci sono*, presente, *piacere*, reflexivos |
| 3. Bar e Trattoria | 41–60 | pedir e dar direções, perguntas, *passato prossimo*, *imperfetto*, futuro |
| 4. Clinica e Palestra | 61–80 | condicional, pronomes, imperativo, comparações, *trapassato* |
| 5. Ufficio a Milano | 81–95 | *ci* e *ne*, pronomes combinados, relativos |
| 6. Aeroporto, Stazione e Hotel | 96–110 | *si* impessoal, preposições a fundo, *congiuntivo* |
| 7. Auditorium e Stampa | 111–130 | hipóteses, voz passiva, discurso indireto, conectivos |
| 8. La Piazza | 131–144 | registro formal, conversas reais, viagem, cultura |

Cada aula fica em um móvel do cômodo, com uma cena para lembrar da regra, e tem 4 etapas: **Assistir**, **Praticar**, **Sua frase** e **Falar**.

## O que o site faz

- **Estudar agora:** você escolhe o tempo e o site conduz a sessão: rever, aula nova, falar e, se quiser, conversar com uma IA ([ADR 0044](docs/adr/0044-estudar-agora.md), [ADR 0048](docs/adr/0048-conversa-com-ia-no-plano.md)).
- **Revisão espaçada:** a aula concluída volta na data certa, calculada pelo [FSRS](https://github.com/open-spaced-repetition/ts-fsrs) no próprio navegador.
- **Falar:** 30 conversas do dia a dia e 10 de italiano para TI, frases de memória, 14 sons difíceis para brasileiros e um minuto falando ([ADR 0035](docs/adr/0035-area-falar.md)).
- **Portuliano:** avisa sobre os erros mais comuns de quem fala português (*me piace*, *ho andato*, *in lunedì*). Não achar erro não quer dizer que a frase está certa.
- **Palavras, Sombra, Passeio, Treino dos erros e Por onde começar:** ver os [registros de decisão](docs/adr/README.md).
- **Prompts e avaliações:** gera o pedido para o ChatGPT ou o Claude a partir do seu progresso e importa o resultado. Nada é enviado sem o seu clique.

O progresso fica neste navegador. Em **Revisão**, use **Baixar arquivo** para guardar uma cópia. Para recuperar o progresso, escolha o arquivo JSON ou cole o conteúdo, confira o resumo e toque em **Importar**. A versão anterior fica guardada. Se houver dados danificados, confira quais itens ficariam de fora antes de aceitar uma importação parcial.

Na prática, você pode recarregar a página depois de responder e retomar pelo resultado. Acertar com tradução ou logo após ver a solução mantém a questão no treino de erros. Um acerto de primeira, sem ajuda, em outra rodada reduz a pendência.

Em **Falar**, repita quantas vezes quiser. Repetir a mesma frase antes do vencimento mantém a data prevista. Se o microfone errar, você pode contestar a transcrição e rever a frase no dia seguinte.

## Treino e viagem

Em **Revisão**, abra o treino de erros. Uma questão do curso volta em outros dias até você acertar de primeira e sem ajuda em três dias distintos. Um erro válido reinicia essa contagem. Depois de completar uma lacuna, você pode reconstruir a frase inteira sem alterar o resultado ou a agenda de revisão.

Em **Revisão → Vivere in Italia**, escolha entre 100 missões. Busque uma cidade ou situação e marque **Só por fazer** para ocultar as concluídas. As escolhas mudam o diálogo. Abra **Acervo** para buscar aulas, missões, histórias, personagens, leituras e simulados, criar listas e guardar favoritos.

Em **Estudar offline**, baixe o material com conexão e aguarde a confirmação. Repita o download para atualizar a cópia. Os vídeos do YouTube continuam exigindo internet. O navegador pode remover os dados locais se faltar espaço.

Para guardar seu progresso fora do navegador, use **Revisão → Seu progresso → Baixar arquivo**. A opção **Comparar cópias do progresso** mostra até dois arquivos ao lado do progresso atual. A importação é separada e substitui o progresso inteiro.

## Estudo personalizado

Em **Mais → Central de estudos**, escolha seu objetivo e monte um roteiro de 10, 20 ou 40 minutos. A etapa atual fica salva até você avançar ou encerrar o roteiro. O **Professor adaptativo** sugere o que rever com base nas suas pendências. A página inicial permite retomar o estudo e escolher até cinco atalhos.

- **Laboratório auditivo** usa episódios e trechos em italiano das aulas. Ajuste a velocidade e as repetições, complete a lacuna e escreva a frase. Até cem trechos com erros ficam disponíveis para repetir. O ditado correto retira o trecho dessa lista.
- **Italiano de viagem** oferece 24 frases em seis situações. Marque favoritas e atualize o pacote em **Estudar offline** antes de viajar. Sem voz italiana instalada, use os textos.
- **Dicionário** permite buscar em italiano e português e consultar exemplos das aulas. Fichas selecionadas incluem artigos, gênero, plural, sinônimos e antônimos. Abra **Conjugador** para consultar sete tempos e modos de verbos frequentes, com auxiliares e formas reflexivas.
- **Caderno** guarda até 500 frases, regras ou anotações neste navegador. Use a busca e o filtro de tipo antes de imprimir ou salvar em PDF. O backup inclui todo o caderno, mesmo com filtros ativos. Guarde o arquivo em local privado.

## Minha fluência

Abra **Mais → Minha fluência** para definir uma meta semanal e comparar períodos de 7 ou 30 dias. O painel separa dias de prática e acertos sem ajuda.

- O diário oferece 365 propostas de escrita. O backup inclui os textos e as notas de conversa. Revise a prévia editável antes de copiar qualquer conteúdo para uma IA externa. Os 25 personagens e as histórias funcionam sem conta ou serviço de IA.
- O laboratório tem 14 exercícios de pronúncia. Compare até duas gravações de 20 segundos cada. Ao sair do exercício, o navegador descarta os áudios. O backup guarda apenas a autoavaliação da pronúncia.
- A biblioteca reúne 40 histórias com dois caminhos e 60 leituras acompanhadas de 60 episódios de A1 a C1. Filtre por nível e título. Para ouvir os episódios, use uma voz sintética italiana local ou acompanhe a transcrição. O desafio mensal percorre 60 atividades em cinco anos a partir de 2027 e guarda a primeira tentativa, indicando se você abriu a transcrição. As duas questões de compreensão servem para praticar e não certificam nível.

Em **Minha fluência → Simulados**, escolha uma das 30 práticas, seis por nível de A1 a C1. Cada uma traz duas questões de leitura e duas de escuta, um rascunho de escrita e uma proposta de fala. Confira as respostas e use os critérios para avaliar sua própria produção. O painel compara as primeiras pontuações por período e separa as tentativas com transcrição. O aplicativo não salva o rascunho nem grava a fala do simulado.

## Memória e evolução

Em **Mais → Percurso mental**, reconstrua a ordem dos ambientes, dos móveis de um dia ou a ligação entre móveis e aulas. As associações pessoais entram no backup. O **Mapa da memória** mostra o que precisa de revisão.

Em **Evolução mensal**, compare os mesmos dias de dois meses e veja sugestões locais de portuliano. Em **Memória da IA**, escolha se quer incluir os resumos das últimas cinco avaliações importadas, erros recorrentes, métricas de dois períodos de 30 dias e palavras guardadas. Revise antes de copiar.

**Desafios semanais** acompanha seis metas nos últimos sete dias. **Conquistas** permite baixar um cartão PNG. Após concluir todas as aulas, abra **Desafios semanais** para imprimir seu certificado pessoal, sem validade oficial.

## Rodar no computador

```bash
docker compose up --build
# abra http://localhost:8083
```

Sem Docker: `python3 -m http.server 8083` na raiz. Não abra o `index.html` direto do disco, porque o navegador bloqueia a leitura dos dados.

## Legendas

As 144 aulas têm uma faixa de legendas ou anotações ao longo do vídeo. A cobertura ainda requer revisão de áudio e sincronização. Em “Só trechos em italiano”, o vídeo salta entre os exemplos selecionados. Os tempos e as transcrições automáticas podem conter erros.

Para consultar as listas de aulas com cobertura parcial e traduções pendentes, use `python3 scripts/cobertura_legendas.py --detalhes`. O relatório conta apenas as linhas disponíveis. Uma tradução de todos os exemplos não significa que o vídeo inteiro foi transcrito.

As fontes são os canais indicados na [planilha](planilha/plano_estudos_italiano_144_aulas.csv). A [aula 21](https://www.youtube.com/watch?v=9qurTgAjiHk) foi o piloto. O site identifica as transcrições automáticas. A aula 26 termina com um exercício escrito sem fala. Nas aulas bilíngues, só as frases selecionadas em [legendas/italiano](legendas/italiano) entram na consulta ao dicionário e nos treinos de áudio.

Depois de estudar uma aula com trechos disponíveis, o atalho do ditado aparece na revisão. O áudio é reproduzido pelo YouTube. Onde faltam trechos, a voz do navegador lê os exemplos na Sombra.

O YouTube bloqueia servidores, então a coleta roda no seu computador:

```bash
pip install yt-dlp
python3 scripts/baixar_legendas.py
```

Dá para parar e continuar depois. Se o YouTube pedir login, use `--cookies chrome`. No fim sai o `legendas-italiano.zip`. Os passos seguintes (traduzir, criar as perguntas e gerar os ditados) estão em [TRADUCAO.md](TRADUCAO.md).

## Editar o conteúdo

Cada aula fica em `conteudo/semana-01..08.txt` (o topo de `scripts/build_curso.py` explica cada letra):

```
# 11
C: cena do Palácio da Memória
A: âncora ; âncora ; âncora
R: chave = valor ; chave = valor ; chave = valor
P: palavra = pronúncia ; palavra = pronúncia ; palavra = pronúncia
X: exemplo 1 | exemplo 2 (vira "montar a frase") | exemplo 3 | exemplo 4 (vira "ditado")
Y: tradução 1 | tradução 2 | tradução 3 | tradução 4
L: frase com ___ [dica] = resposta / alternativa | explicação | tradução
M: pergunta {opção/opção certa*/opção} | explicação
E: frase errada => correção / alternativa | explicação | tradução
T: frase em português => tradução / alternativa | explicação
F: tarefa da frase própria
```

Depois de editar, gere os arquivos. Cada script para com uma mensagem clara se algo estiver mal formado:

```bash
python3 scripts/build_curso.py planilha/plano_estudos_italiano_144_aulas.csv
python3 scripts/build_simbolos.py      # símbolos das cenas
python3 scripts/build_dicionario.py    # dicionário
node scripts/build_fala.js             # conversas, sons e temas
python3 scripts/build_ditados.py       # trechos com a voz do professor
node scripts/versionar.js              # sempre por último
```

Os arquivos de `data/` são gerados: não edite à mão. O id da aula fica preso ao vídeo e nunca muda ([ADR 0033](docs/adr/0033-lista-de-144-aulas-e-lingua-do-video.md)).

## Testes

```bash
./scripts/testar.sh
```

Precisa de Node 18+ e de Python 3 com `pytest` e `playwright`. Os testes de vídeo usam tanto o catálogo da aula 21 como legendas fictícias (`tests/navegador/legendas_falsas.py`), com o player simulado. O comando `python3 scripts/conferir_gerados.py` reconstrói os dados em uma pasta temporária e aponta arquivos divergentes. Essa verificação também roda em pull requests e envios à branch `main`. Nenhuma dessas ferramentas vai para o site.

## Publicar

Settings → Pages → Deploy from a branch → `main`, pasta raiz. Não há build.

## Limites

O conteúdo inicial foi escrito com IA a partir dos temas da planilha. As novas perguntas usam as legendas. O conjunto ainda não passou por revisão de um professor de italiano.

## Licença

Código MIT. Conteúdo didático próprio CC BY 4.0. Vídeos e legendas de terceiros mantêm os direitos dos respectivos titulares. Os vídeos são apenas incorporados.
Feito por [André Luiz](https://www.linkedin.com/in/andrentfs).
