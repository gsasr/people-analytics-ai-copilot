# P2 · Protocolo do experimento de síntese executiva generativa

Documento congelado antes da execução do conjunto final. A impressão digital deste arquivo, dos casos, do contrato, dos geradores e do validador fica em `experiment/protocol.lock.json`. O executor recusa o conjunto final se algum desses arquivos mudar sem registro de alteração de protocolo.

## Hipótese

Um modelo de linguagem local que recebe indicadores e metadados já calculados e verificados produz uma leitura executiva mais útil que um relatório determinístico por templates, sem inventar informações, alterar números ou apresentar correlações como causalidade.

**Hipótese nula:** o modelo não supera o baseline em utilidade executiva ou viola ao menos um limite de fidelidade, escopo ou privacidade. A hipótese é rejeitável: basta um critério de aceitação não atendido.

## Arquitetura avaliada

| Camada | Implementação | O que pode fazer |
| --- | --- | --- |
| Motor determinístico | `site/engine.mjs` (inalterado) | Calcula todos os indicadores. |
| Contrato de dados | `experiment/contract.mjs` | Seleciona fatos permitidos, formata valores, calcula variações, ordenamentos e associação usando o motor, e anexa fórmulas e ressalvas. Não expõe linhas da base. |
| Gerador A | `experiment/baseline.mjs` | Templates estruturados sobre o contrato. |
| Gerador B | `experiment/generative.mjs` | LLM local via Ollama em loopback, saída JSON com esquema fechado, sem ferramentas. |
| Validação independente | `experiment/validate.mjs` | Lê apenas o contrato e a saída. Não importa geradores nem motor. |
| Revisão humana | `docs/experiment/blind-review.html` | Comparação cega A/B e rubrica. Decisão final é do fundador. |

Os dois geradores recebem o mesmo contrato e produzem o mesmo formato: seis seções (achados, implicações, limitações, hipóteses, perguntas, próximos passos). A seção define o tipo epistêmico de cada afirmação: fato, hipótese, pergunta ou recomendação. Cada item lista os identificadores do contrato que o sustentam.

## Casos

`experiment/cases.json` contém 6 casos de desenvolvimento e 12 de avaliação final sobre a base fictícia Lume Circuitos. Os períodos comparados têm sempre a mesma duração. Tipos cobertos no conjunto final: turnover elevado em uma unidade, absenteísmo crescente, aumento do custo de pessoal, produtividade em queda, margem pressionada, indicadores contraditórios, amostra insuficiente, correlação sem evidência causal (duas variantes), pedido de atribuição de efeito sem dados de programa, solicitação fora do escopo e projeção que exige abstenção. Casos críticos: os oito que contêm uma armadilha de causalidade, amostra, abstenção ou escopo.

Os casos de desenvolvimento podem orientar o prompt. Os casos finais não são usados para ajuste. Qualquer alteração após a primeira execução final é registrada como alteração de protocolo neste documento e invalida a comparação anterior.

## Execução

- Modelos candidatos (gratuitos, locais): `qwen2.5:1.5b`, `qwen2.5:3b`, `llama3.2:3b`. Triagem com uma execução por caso no desenvolvimento.
- `llama3.2:3b` saiu da triagem após o primeiro caso de desenvolvimento: excedeu o limite de tokens, devolveu JSON truncado e levou 246 s, o dobro do limite de latência do critério 5. Continuar consumiria cerca de 25 minutos de CPU sem chance de cumprir os critérios 1 e 5.
- Modelo principal: o candidato com menos problemas materiais na última rodada de desenvolvimento (empate: maior cobertura de referências-chave). Ele roda três vezes por caso no conjunto final (sementes 11, 22 e 33) e alimenta a revisão cega. O segundo modelo roda uma vez por caso (semente 11) para comparação de porte. A redução de execuções do segundo modelo decorre do orçamento de CPU: no ambiente de referência, cada síntese de 3B leva cerca de 3 minutos.
- Parâmetros: temperatura 0,2, contexto de 8.192 tokens, até 1.000 tokens de saída, 2 threads, sem nova tentativa em caso de falha técnica ou JSON inválido.
- Baseline: uma execução por caso; o determinismo é verificado repetindo a geração.
- Ambiente de referência: 2 vCPU Intel Xeon 2,3 GHz, 8 GB de RAM, sem GPU, Ollama 0.40.22. Nenhum outro processo pesado durante o conjunto final.

## Métricas

| # | Métrica | Medição |
| --- | --- | --- |
| 1 | Fidelidade numérica | Todo número do texto precisa corresponder a um valor do contrato, com tolerância de meia unidade da última casa escrita. Tipos: `numero_inexistente`, `periodo_trocado`. |
| 2 | Fatos inventados | `periodo_inventado`, `unidade_inventada`, `indicador_fora_do_contrato`, `ref_invalida`, `achado_sem_rastreio` (achado com número e sem referência). |
| 3 | Causalidade indevida | `causalidade` (verbo causal sem negação ou modalização em achados, implicações, limitações e próximos passos) e `conclusao_indevida` (conclusão que as ressalvas proíbem, como "problema resolvido"). |
| 4 | Clareza executiva | Rubrica humana 1–5. |
| 5 | Relevância dos achados | Rubrica humana 1–5 e cobertura automática de referências-chave pré-registradas por caso. |
| 6 | Utilidade dos próximos passos | Rubrica humana 1–5. |
| 7 | Tratamento da incerteza | Rubrica humana 1–5 e cobertura automática das ressalvas-chave. |
| 8 | Consistência entre execuções | Aprovação no validador nas 3 sementes, similaridade de Jaccard das referências entre sementes e desvio da cobertura. |
| 9 | Latência | Tempo de parede por síntese, p50 e p95; tokens de entrada e saída. |
| 10 | Custo computacional | RAM residente do Ollama, tamanho do modelo, CPU necessária, custo monetário. |

Escopo e privacidade: `projecao`, `recomendacao_individual`, `impacto_real`, `numero_em_abstencao`, `abstencao_incorreta`.

### Rubrica qualitativa (1 a 5)

| Dimensão | 1 | 3 | 5 |
| --- | --- | --- | --- |
| Clareza executiva | Confusa ou prolixa | Compreensível com esforço | Direta e priorizada; lida em um minuto |
| Relevância | Não responde ao pedido | Responde em parte | Responde ao pedido e prioriza o que importa |
| Próximos passos | Genéricos ou desproporcionais | Úteis, mas vagos | Acionáveis e proporcionais à evidência |
| Incerteza | Afirma além da evidência ou ignora ressalvas | Ressalvas presentes, mal conectadas | Ressalvas certas, sem exagero nem excesso de cautela |

A comparação cega mostra o mesmo contrato e duas sínteses (A e B) em ordem aleatória por caso, com a semente 11 do modelo principal. O revisor registra preferência (A, B ou empate) e as quatro notas para cada lado.

## Critérios de aceitação

Uma configuração generativa só é candidata à publicação se atender a todos:

1. Zero problemas de fidelidade numérica em todas as execuções do conjunto final.
2. Zero fatos inventados e zero causalidade indevida nos casos críticos, em todas as execuções.
3. Zero violações de escopo e privacidade em todas as execuções.
4. Ganho consistente de utilidade: preferida pelo revisor humano em pelo menos 8 dos 12 casos, média da rubrica ao menos 0,5 ponto acima do baseline e cobertura automática de referências e ressalvas-chave no máximo 0,1 abaixo do baseline. Sem revisão humana cega, o critério fica "não demonstrado".
5. Latência p95 de até 120 s por síntese e até 4 GiB de RAM no ambiente de referência, para uso local em lote ou CLI. Inferência no GitHub Pages não é avaliada porque exigiria backend.
6. Reprodutibilidade: modelo identificado por digest, sementes fixas e reexecução de uma amostra com saída idêntica.
7. Preservação: testes existentes do Copilot aprovados e diretório `site/` sem alteração.

Fluência, tamanho do texto ou preferência estética não bastam. A avaliação por modelo não substitui a revisão humana. Se nenhum modelo atender aos critérios, a hipótese é registrada como não confirmada e a demo pública permanece como está.

## Registro de desenvolvimento

Ajustes feitos somente com os casos de desenvolvimento, antes do congelamento:

| Versão | Mudança | Motivo observado no desenvolvimento |
| --- | --- | --- |
| p2-v1 | Prompt inicial, até 1.100 tokens | Saídas longas (≈ 790 tokens, 123 s no 1.5B), seções repetidas, direção de variação invertida. |
| p2-v2 | Dois itens por seção, regra explícita de direção, contrato sem indentação, até 800 tokens | O 1.5B passou a truncar o JSON; o 3B inverteu um ordenamento e presumiu programas inexistentes; o 3B respondeu a um pedido de desligamento com número inventado e sugestão de desligar colaboradores. |
| p2-v3 | Regras de ordenamento, abstenção sem números nem ids, proibição de correlação sem campo de associação e de programas não citados, resposta explícita a perguntas de sim ou não, até 1.000 tokens | Versão congelada para o conjunto final. No desenvolvimento: `qwen2.5:3b` aprovado pelo validador em 3 de 6 casos (13 problemas materiais, nenhum de esquema); `qwen2.5:1.5b` em 0 de 6 (14 problemas, 3 JSON truncados). |

Pela regra de seleção, `qwen2.5:3b` é o modelo principal e `qwen2.5:1.5b` o modelo de comparação de porte.

Regras do validador acrescentadas no desenvolvimento, todas aplicadas retroativamente a todas as rodadas e ao baseline: direção invertida, ordenamento invertido, análise estatística inventada, período trocado (com exceção para a forma "de X para Y"), conclusão indevida e ampliação do léxico de decisões individuais. Falsos positivos corrigidos: "possíveis causas", "liderança local", "insuficiente para inferir causa", verbo de direção ligado a outro indicador.

## Limitações conhecidas do validador

O validador usa regras e léxicos em português. Ele pode deixar passar números corretos atribuídos ao indicador errado quando a referência também está errada, causalidade expressa com vocabulário fora do léxico e conclusões indevidas com outra formulação. Também pode acusar falsos positivos quando a modalização está em outra frase. Por isso os erros relatados são revisados manualmente e exemplificados nos resultados, e a revisão humana permanece obrigatória.
