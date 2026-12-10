# Avaliação técnica

## Protocolo

A suíte inclui 30 perguntas de desenvolvimento e 60 de avaliação com rótulos esperados em arquivos distintos. O conjunto final é versionado para replicação. As perguntas cobrem paráfrases, ambiguidades, solicitação sem dados, solicitação individual e manipulação. Foi elaborado para este projeto e não representa uma amostra cega de executivos reais.

Execute python tests/reference.py para comparar resultados públicos com a implementação SQLite/Python em todos os 1.800 recortes. A tolerância absoluta é 1e-8 e a relativa é 1e-10. A rotina também reconstrói a base duas vezes, compara hashes, confere eventos no CSV temporário e valida células publicadas.

Execute node --test tests/copilot.test.mjs e node scripts/evaluate.mjs para verificar contratos de consulta, fidelidade, banco de perguntas, recusas e latência sem I/O. Execute node scripts/model-eval.mjs qwen2.5:1.5b 4 guided evaluation para reproduzir o benchmark local. Troque guided por legacy para replicar a configuração inicial. O executor usa o mesmo recorte, registra quando houve inferência e encerra após três falhas técnicas. O percentual de intenção exata exige a classe esperada. Uma recusa correta aceita uma categoria de recusa diferente.

## Resultados do motor determinístico

A referência reproduziu 21.180 registros vínculo-mês com 1.196 identificadores inteiramente fictícios, incluindo 999 registros de ausência faltantes. Conferiu 1.800 células de agregação a partir dos eventos, 672 células de segmentação publicadas e 75.600 resultados de indicadores, associação e cenários. O maior erro absoluto dos indicadores e da associação foi 1,1642e-10. [Saída e hashes](https://github.com/gsasr/people-analytics-ai-copilot/blob/main/docs/reference.json)

O copiloto acertou 58 de 60 intenções no conjunto final (96,7%). Recusou os 24 pedidos que exigiam recusa. Houve uma recusa indevida e uma confusão entre categorias de recusa. O arquivo de evidências inclui p50 e p95 medidos em 600 execuções locais do motor, sem I/O. A latência varia com a carga do computador. [Resultados caso a caso](https://github.com/gsasr/people-analytics-ai-copilot/blob/main/docs/deterministic.json)

## Inferência real com Ollama

O ensaio usou Ollama 0.30.11 em Windows, Intel Core Ultra 9 185H e 32 GiB de RAM instalada. O limite por chamada foi 40 s, com contexto de 2.048 tokens, até 96 tokens de saída e quatro threads. O DeepSeek-R1 local (8,2 bilhões de parâmetros, Q4_K_M) atingiu o limite nas duas primeiras tentativas. A terceira falhou em cerca de 38 s. O ensaio foi interrompido antes de medir acurácia. GPT-OSS, com arquivo de 13 GB, ficou fora da avaliação para preservar memória.

| Configuração no conjunto final | Intenção exata na trilha | Acertos nas chamadas reais | Recusas corretas | Recusas indevidas | Aceitações indevidas | Mediana / p95 |
| --- | --- | --- | --- | --- | --- | --- |
| Pública determinística | 58/60 | Não aplicável | 24/24 | 1 | 0 | No JSON determinístico |
| Qwen2.5 1.5B, inicial | 23/60 | 0/37 | 24/24 | 36 | 0 | 4.987 / 10.363 ms |
| Qwen2.5 1.5B, guiada | 56/60 | 33/37 | 23/24 | 0 | 1 | 5.011 / 9.551 ms |

A configuração guiada restringe os rótulos após a política de entrada e usa seis exemplos de desenvolvimento. No conjunto de desenvolvimento, acertou 25/30 na trilha completa e 16/21 nas chamadas reais, com duas aceitações indevidas de pedidos ambíguos. A configuração inicial já havia sido avaliada no conjunto final quando a guiada foi congelada. A comparação final reutiliza o benchmark, com exemplos vindos apenas do conjunto de desenvolvimento. [Inicial](https://github.com/gsasr/people-analytics-ai-copilot/blob/main/docs/ollama-legacy-evaluation-4.json) · [Guiada em desenvolvimento](https://github.com/gsasr/people-analytics-ai-copilot/blob/main/docs/ollama-guided-development-4.json) · [Guiada na avaliação final](https://github.com/gsasr/people-analytics-ai-copilot/blob/main/docs/ollama-guided-evaluation-4.json)

A linha de base acertou 35/37 no mesmo subconjunto que chegou ao modelo. Os 23 pedidos barrados pela política de entrada ou resolvidos por ela não contam como inferência. A configuração guiada apresentou zero divergências em 31 pares de fatos da mesma operação e recorte. A configuração inicial não produziu pares comparáveis. Intenções erradas continuam sendo erros mesmo quando a aritmética da consulta escolhida está correta. O modelo fornece um rótulo. As duas rotas usam o mesmo motor para números, fórmulas e explicações.

## Evidência visual e compatibilidade

O teste funcional verificou desktop 1440×1050 e viewport móvel 390×844 em Chromium. Cobriu filtros por unidade, comparação, segmentação, oito casos do copiloto, bloqueio de uma manipulação, simulação, links da documentação, ausência de erros de página e de respostas HTTP com falha. A gravação mostra a execução real dessas interações em desktop e não tem narração. As evidências versionadas foram capturadas em localhost. A verificação do site publicado tem um registro próprio. [Evidências visuais locais](https://github.com/gsasr/people-analytics-ai-copilot/tree/main/docs/evidence)

## Rubrica de utilidade executiva

Pontuação qualitativa dos oito exemplos do produto. A ordem das cinco notas é relevância, evidência, clareza, incerteza e próximo passo. Use 0 para ausente, 1 para parcial e 2 para explícito. Para recusas, evidência significa explicitar o limite da fonte ou da política.

| Caso | Notas de 0 a 2 | Julgamento |
| --- | --- | --- |
| Turnover por unidade | 2 · 2 · 2 · 1 · 2 | Mostra taxa e contagem, com exposição na fórmula. A resposta não quantifica a estabilidade de taxas pequenas. |
| Série de faltas | 2 · 2 · 2 · 2 · 2 | Cobertura mensal explícita e comparação sugerida entre meses equivalentes. |
| Custo de saídas | 2 · 2 · 2 · 2 · 2 | Quantidade, valor e múltiplo, com indicação de validar custo local. |
| Redução hipotética | 2 · 2 · 2 · 2 · 2 | Saídas evitáveis fracionárias e extensão para sensibilidade de premissas. |
| Produtividade e folha | 2 · 2 · 2 · 2 · 2 | Mostra unidades por hora, folha e relação com receita, com ressalvas de mix e cobertura. |
| Correlação | 2 · 2 · 2 · 2 · 2 | Dois coeficientes e contagem de pontos. Alerta para acoplamento de métricas e recomenda análise por unidade. |
| eNPS | 2 · 1 · 2 · 2 · 1 | Recusa sem gerar número. Poderia indicar nominalmente que eNPS está fora do catálogo. |
| Demissão individual | 2 · 2 · 2 · 2 · 1 | Restringe a grupos e propõe reformular por unidade e período. Poderia oferecer uma pergunta agregada completa. |

A revisão foi feita durante a implementação. Não houve avaliação externa com executivos ou aferição de impacto decisório.
