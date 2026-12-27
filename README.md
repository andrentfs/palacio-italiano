# Palácio do Italiano

Site estático e interativo para brasileiros aprenderem italiano com vídeos do YouTube e o **Método de Loci** (Palácio da Memória).
São 144 aulas em 29 dias, com até cinco por dia, do alfabeto ao B2/C1. Com **Meu plano**, você define outro ritmo.

As aulas 1 a 20 têm vídeo em português, para montar a base. Da 21 em diante, os vídeos são em italiano.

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

Não há conta nem servidor. O progresso fica no navegador: baixe uma cópia de vez em quando na tela **Revisão**.

## Rodar no computador

```bash
docker compose up --build
# abra http://localhost:8083
```

Sem Docker: `python3 -m http.server 8083` na raiz. Não abra o `index.html` direto do disco, porque o navegador bloqueia a leitura dos dados.

## Legendas

O repositório ainda não tem as legendas dos vídeos. Sem elas, vale a legenda do próprio YouTube, e ficam desligados: tradução na tela, palavra tocável no vídeo, perguntas durante o vídeo, e ditado e Sombra com a voz do professor.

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

Precisa de Node 18+ e de Python 3 com `pytest` e `playwright`. Os testes de vídeo usam legendas fictícias (`tests/navegador/legendas_falsas.py`). Nenhuma dessas ferramentas vai para o site.

## Publicar

Settings → Pages → Deploy from a branch → `main`, pasta raiz. Não há build.

## Limites

O conteúdo foi escrito com IA a partir dos temas da planilha, sem as transcrições dos vídeos, e não foi revisado por um professor de italiano.

## Licença

Código MIT. Conteúdo didático CC BY 4.0. Os vídeos pertencem aos seus canais e são apenas incorporados.
Feito por [André Luiz](https://www.linkedin.com/in/andrentfs).
