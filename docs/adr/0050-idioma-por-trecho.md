# 0050 — Idioma por trecho em aulas bilíngues

Aceito em 27/12/2026. Complementa as decisões 0033, 0034 e 0040.

## Contexto

Na aula 2, o professor explica em português e apresenta exemplos em italiano. Usar só o idioma principal excluía esses exemplos. Tratar a aula inteira como italiana incluiria português, endereços de sites e trechos ambíguos nos exercícios.

## Decisão

Codex integrou a reprodução e a contagem de escuta. A divisão de trabalho reservou ao Gemini a seleção das frases e ao Claude os filtros de ditado e sombra. A seleção fica em arquivo de texto e é aplicada ao gerar o curso. A reprodução dispensa consultas a modelos.

Em aulas de base portuguesa, somente linhas selecionadas recebem tradução, dicionário e prática de italiano. As demais permanecem legíveis e podem ser repetidas. Uma frase que mistura idiomas fica fora da seleção até termos tempos confiáveis para separá-la. O mesmo texto recebe a mesma classificação em todas as ocorrências de um vídeo.

O modo opcional “Só trechos em italiano” pula os intervalos sem exemplos identificados e suspende as perguntas durante a reprodução seletiva. O progresso normal continua medindo o que foi assistido. A escuta em aulas bilíngues usa os tempos das falas selecionadas.

## Limites e verificação

Os tempos das anotações do canal podem abranger explicações e não equivalem a uma análise do áudio. Conferir por amostragem antes de ampliar a seleção. Testar transições, silêncio, volta ao vídeo completo e ausência de trechos portugueses no ditado e na sombra.

## Extensão para cobertura parcial

As legendas automáticas de algumas aulas confundiram a fala italiana com outros idiomas. Em vez de preencher lacunas por inferência, o curso oferece exemplos selecionados com o aviso “Legenda parcial”. Os intervalos sem exemplos ficam sem texto local e o player preserva a opção de legenda do YouTube. Os trechos de estudo usam o tempo delimitado na fonte. O relatório separa faixas ao longo do vídeo, trechos e ausência de legenda.

No lote de 48 aulas, Claude e Gemini prepararam seleções e traduções. Codex revisou as correspondências, conferiu as aulas 11 e 18 e exemplos da aula 22 por áudio, e integrou os dados. O processamento local de áudio se limitou ao recorte e preparo de amostras, sem executar reconhecimento de fala no computador.
