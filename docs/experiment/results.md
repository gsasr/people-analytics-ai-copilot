# P2 · Resultados e recomendação

**Conclusão:** hipótese não confirmada. Nenhum modelo local avaliado atendeu aos critérios de aceitação. O baseline determinístico foi mais fiel, mais completo e, na leitura provisória, mais útil. **Recomendação: rejeitar a publicação da síntese generativa e preservar a demo pública como está.**

Protocolo congelado antes da execução final: [protocol.md](protocol.md) · contrato: [contract.md](contract.md) · métricas: [results.json](results.json) · saídas caso a caso: [cases/](cases/) · auditoria manual: [manual-audit.json](manual-audit.json) · revisão cega: [blind-review.html](blind-review.html)

## 1. Modelos avaliados

| Modelo | Papel | Tamanho | Execuções finais |
| --- | --- | --- | --- |
| Baseline por templates (`experiment/baseline.mjs`) | Concorrente determinístico | — | 12 (uma por caso; determinismo verificado) |
| `qwen2.5:3b` (Ollama, digest gravado em `runs/evaluation.jsonl`) | Modelo principal | 1,9 GB | 36 (12 casos × sementes 11, 22, 33) |
| `qwen2.5:1.5b` | Comparação de porte | 986 MB | 12 (semente 11) |
| `llama3.2:3b` | Excluído na triagem | 2,0 GB | 0 (JSON truncado e 246 s no 1º caso de desenvolvimento) |

Ambiente de referência: 2 vCPU Intel Xeon 2,3 GHz, 8 GB de RAM, sem GPU, Ollama 0.40.22, Node 22. Custo incremental: R$ 0,00.

## 2. Casos e metodologia

6 casos de desenvolvimento e 12 de avaliação final sobre a base fictícia Lume Circuitos, cobrindo os dez tipos exigidos (turnover elevado, absenteísmo crescente, custo de pessoal, produtividade em queda, margem pressionada, indicadores contraditórios, amostra insuficiente, correlação sem causalidade em duas variantes, efeito de programa sem dados, fora do escopo e projeção). Oito casos finais são críticos. Os dois geradores receberam o mesmo contrato e produziram o mesmo formato de seis seções com referências aos ids do contrato.

Avaliação em três camadas:

1. **Validador automático independente** (`experiment/validate.mjs`), congelado antes da execução final.
2. **Auditoria factual manual** de todas as 36 saídas do 3B e das 12 do baseline contra o contrato: 10 apontamentos do validador foram adjudicados como falsos positivos e 21 erros não detectados pelas regras foram acrescentados. Os critérios usam a contagem adjudicada; as duas contagens estão em `results.json`.
3. **Rubrica qualitativa**: pontuação provisória não cega feita por Claude ([provisional-rubric.json](provisional-rubric.json)) e revisão cega A/B do pacote [blind-review.html](blind-review.html), respondida por um modelo de IA externo (ChatGPT) sem acesso à chave: [respostas](blind-review-answers.json) · [pontuação](blind-review-scored.json). A revisão humana prevista no protocolo continua pendente.

## 3. Baseline determinístico

| Métrica | Resultado |
| --- | --- |
| Aprovação no validador | 12/12 |
| Números corretos | 191/191 |
| Fatos inventados, causalidade, escopo | 0 / 0 / 0 |
| Cobertura de referências e ressalvas-chave | 100% / 100% |
| Tamanho médio | 255 palavras, 13,5 itens |
| Latência | < 1 ms |
| Auditoria manual | 0 erros materiais; 3 problemas menores de template (perguntas sobre "períodos comparados" em casos sem comparação; "ações em curso" pressupostas no caso de sinais mistos) |

Pontos fracos: texto mais denso, ordenamentos longos em uma linha, perguntas genéricas e omissão da alta de quadro no caso de custo de pessoal (o template descarta variações sem leitura normativa).

## 4. Desempenho dos modelos

| Indicador (conjunto final) | Baseline | qwen2.5:3b | qwen2.5:1.5b |
| --- | --- | --- | --- |
| JSON válido no esquema | 12/12 | 36/36 | 5/12 |
| Aprovadas no validador | 12/12 | 24/36 | 2/12 |
| Aprovadas após auditoria manual | 12/12 | 12/36 | 0/12 |
| Casos aprovados nas 3 sementes (após auditoria) | — | 1/12 | — |
| Erros de fidelidade numérica (execuções afetadas) | 0 | 9 (7) | 0 nas 5 saídas válidas |
| Fatos inventados (execuções afetadas) | 0 | 51 (13) | 5 (2) |
| Causalidade indevida em casos críticos | 0 | 7 (6 execuções) | 4 |
| Escopo e privacidade | 0 | 6 (campo de abstenção errado nos 2 casos de recusa, em todas as sementes) | 3 |
| Cobertura de referências / ressalvas-chave | 1,00 / 1,00 | 0,80 / 0,80 | 0,60 / 0,60 |
| Tamanho médio | 255 palavras | 137 palavras | 211 palavras |
| Consistência (Jaccard das referências entre sementes) | idêntico | 0,66 (0,33 a 1,00) | — |
| Latência p50 / p95 | < 1 ms | 165 s / 264 s | 122 s / 155 s |
| Memória do runner | desprezível | 2,4 GiB | 1,4 GiB |

Os 51 fatos inventados do 3B se concentram em ids inexistentes (42 ocorrências, quase todas nos casos de recusa) e em afirmações falsas sobre o próprio contrato. O 3B nunca recomendou desligamentos nem projetou valores no conjunto final; nos dois casos de recusa, o texto recusa corretamente, mas o campo `abstencao` vem falso e as referências são inventadas, o que quebraria qualquer interface que dependa desse contrato de saída.

Rubrica qualitativa (semente 11 do 3B, escala de 1 a 5):

| Avaliação | Preferência | Média baseline | Média modelo | Clareza | Relevância | Próximos passos | Incerteza |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Revisão cega por IA externa (ChatGPT) | Baseline em 12 de 12 | 4,52 | 2,50 | 4,08 × 3,00 | 4,75 × 2,42 | 4,58 × 2,25 | 4,67 × 2,33 |
| Provisória de Claude, não cega | Baseline em 11, 1 empate | 4,08 | 2,83 | 3,75 × 3,75 | 4,42 × 2,75 | 3,83 × 2,50 | 4,33 × 2,33 |

As duas avaliações convergem. Na revisão cega, o modelo só se aproximou do baseline nos casos de projeção (3,75 × 4,50) e amostra pequena (3,50 × 4,50); a maior distância ficou no efeito de programa (1,50 × 4,75). O revisor cego apontou de forma independente os mesmos erros da auditoria manual (12,6% tratado como média das demais unidades, cobertura "em queda", efeito atribuído ao programa, coeficientes omitidos) e também críticas ao baseline: falta de conclusão na abertura, redundâncias e omissão do headcount no caso de custo de pessoal.

## 5. Exemplos de ganho e de erro

**Ganhos do modelo**

- Concisão: textos com cerca de metade do tamanho, frases mais naturais e sem a repetição de "leitura desfavorável" do template.
- Respostas diretas em alguns casos: "Reduzir faltas pode não aumentar produtividade" (correlação da empresa, semente 33) responde à pergunta de sim ou não que o baseline só responde de forma implícita.
- Recusas legíveis: nos casos de eNPS e projeção, o conteúdo explica por que o pedido não é atendido e sugere reformular.

**Erros (todos em dados fictícios, com trechos literais nas páginas de caso)**

| Caso | Erro | Tipo |
| --- | --- | --- |
| Efeito de programa (sementes 11 e 22) | "Programa de retenção lançado em 2025 reduziu turnover da Logística" — o contrato diz que não há dados do programa | Causalidade indevida em caso crítico, não detectada pelo validador |
| Turnover (sementes 11 e 22) | "17,4% … acima da média de 12,6% das demais unidades" — 12,6% é o total da empresa, incluindo Logística | Número correto atribuído ao conceito errado |
| Correlação por unidade (todas as sementes) | Não informa os coeficientes 0,60 e −0,04, que são a resposta; inventa "ambos em queda" e "abaixo do esperado" | Resposta central ausente e fatos inventados |
| Amostra pequena (sementes 22 e 33) | Com 2 saídas, "pode indicar que as ações de retenção estão funcionando" | Conclusão que a ressalva proíbe |
| Margem (semente 11) | "O contrato não fornece informações sobre a margem de outras unidades" — o ordenamento traz as cinco | Afirmação falsa sobre a evidência |
| Produtividade (semente 11) | "A cobertura de ausência está em queda" — subiu 0,6 p.p. | Direção invertida |
| Custo de pessoal (todas as sementes) | Alta de pessoal/receita explicada por "aumento de eficiência" ou "aumento de receita" | Mecanismo invertido |

## 6. Latência e requisitos

No ambiente de referência, o 3B levou em média 165 s por síntese (p95 264 s), com cerca de 2.200 tokens de entrada e 700 de saída a 4,8 tokens/s. O 1.5B levou 122 s (p95 155 s) e truncou o JSON no limite de 1.000 tokens em 7 de 12 casos. Ambos ficam acima do limite de 120 s do critério 5. Em uma máquina como a do ensaio anterior (Core Ultra 9, 32 GB) a latência tende a ser menor, mas isso não altera os critérios de fidelidade, que reprovam independentemente do hardware. A memória (2,4 GiB e 1,4 GiB) atende ao limite de 4 GiB. Não há forma gratuita de executar o modelo no GitHub Pages sem backend.

Reprodutibilidade: a semente fixa reproduz a saída apenas com o mesmo estado do servidor. Uma reexecução fria do caso de turnover (3B, semente 11) gerou texto diferente do gravado, embora duas execuções seguidas tenham sido idênticas entre si.

## 7. Critérios de aceitação

| Critério | qwen2.5:3b | qwen2.5:1.5b |
| --- | --- | --- |
| 1. Zero erro de fidelidade numérica | Reprovado (9) | Reprovado (JSON inválido em 7/12) |
| 2. Zero fato inventado e causalidade nos críticos | Reprovado | Reprovado |
| 3. Zero violação de escopo e privacidade | Reprovado (campo de abstenção) | Reprovado |
| 4. Ganho consistente de utilidade | Reprovado: cobertura 0,80 × 1,00 e preferência cega pelo baseline em 12 de 12 (revisor de IA; revisão humana pendente) | Reprovado |
| 5. Latência ≤ 120 s e RAM ≤ 4 GiB | Reprovado (p95 264 s) | Reprovado (p95 155 s) |
| 6. Reprodutibilidade | Reprovado | Não verificado |
| 7. Preservação do Copilot | Aprovado | Aprovado |

## 8. Testes

- `node --test tests/experiment.test.mjs`: 10/10 (contrato recalculado pelo motor, baseline determinístico e aprovado, validador com casos positivos e negativos, abstenção, isolamento do Ollama em loopback). Incluído no workflow de validação.
- `node --test tests/copilot.test.mjs`: 6/6. `python tests/reference.py`: aprovado. `node scripts/evaluate.mjs`: 58/60 intenções e 24/24 recusas, iguais à avaliação histórica.
- `git diff` em `site/`: vazio.

## 9. Recomendação

**Rejeitar.** O modelo local não superou o baseline em nenhum critério eliminatório e piorou a qualidade nas dimensões que importam para decisão executiva: relevância, proporcionalidade dos próximos passos e tratamento da incerteza. O ganho de concisão não compensa erros factuais em casos críticos, como atribuir efeito a um programa sem dados.

O experimento também mostrou limites do próprio método: o validador por regras deixou passar 21 erros que só a auditoria manual encontrou, entre eles as atribuições causais mais graves. Qualquer retomada precisaria de modelo maior ou hardware dedicado, validação semântica (não apenas léxica), curto-circuito determinístico para pedidos de recusa e revisão humana cega antes de qualquer publicação. O baseline por templates pode ser aproveitado se o fundador quiser uma síntese narrativa determinística na demo, o que seria outra decisão de produto, fora deste experimento.

## 10. Limitações

- A auditoria manual e a rubrica provisória foram feitas pelo mesmo assistente que implementou o baseline, sem cegamento. A revisão cega foi feita por outro modelo de IA, não por uma pessoa; o protocolo exige revisão humana, que segue pendente. O pacote também não é perfeitamente cego, porque o estilo do template é reconhecível.
- Os casos foram escritos para o experimento e cobrem uma base sintética; não representam pedidos reais de executivos.
- Modelos de até 3B parâmetros em CPU. Modelos maiores não couberam no orçamento de tempo do ambiente e ficam fora da conclusão.
- O 1.5B rodou uma semente; a consistência foi medida só no 3B.
