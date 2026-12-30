# 0052 — Estudo personalizado, escuta e consulta offline

## Decisão

Em 29/12/2026, adotamos as etapas P4 e P5 sobre a revisão fd5bf02 do Italiano. A referência foi o Espanhol em fd4e2e8. O site continua estático e gratuito. O aluno pode usar os novos recursos sem conta, microfone ou serviço de IA.

## Contribuições e escolhas

- Claude implementou a central, a retomada e as sugestões por objetivo. Mantivemos 10, 20 e 40 minutos para coincidir com Estudar agora. O roteiro organiza o tempo. Só as atividades originais avaliam o aluno e atualizam as revisões.
- Gemini ficou responsável pelas consultas de vocabulário e conjugação, com dados locais e exemplos do curso. A cobertura das fichas depende do conteúdo cadastrado.
- Codex integrou os módulos ao curso e ao backup, implementou o laboratório auditivo, o guia e o caderno e revisou a regra de conclusão do áudio. A seleção de trechos segue a ADR 0050. O laboratório reutiliza as frases de Sombra e os roteiros da biblioteca, com síntese italiana local opcional.

## Alternativas e consequências

Criar uma segunda agenda de revisão poderia gerar recomendações conflitantes. O professor consulta pendências existentes e o roteiro guarda sua própria posição. Os erros de ditado do laboratório compõem uma lista independente de até cem frases. O acerto do ditado retira a frase da lista. Essa prática pode ser feita de memória e não gera acerto de escuta no painel.

Na biblioteca e nos simulados, iniciar a reprodução não basta para registrar escuta sem transcrição. É preciso concluir o áudio. Abrir a transcrição mantém a marca de apoio mesmo depois de fechá-la. O evento de conclusão indica que a síntese terminou, sem garantir atenção ou compreensão.

As coleções opcionais central e bolso permitem restaurar backups antigos. O caderno guarda até 500 textos com até 1.500 caracteres cada. O backup inclui todos eles. A impressão usa apenas o filtro atual e as prévias de IA ficam separadas do caderno. A consulta do guia funciona sem rede após atualizar o pacote. A disponibilidade de voz depende do aparelho.

## Validação

No GitHub Actions, conferir a geração dos arquivos, a compatibilidade de backups, a retomada do roteiro, os limites dos atalhos e o uso em Chromium, Firefox e WebKit. Incluir áudio interrompido, nova tentativa de ditado, favoritos e privacidade do caderno.
