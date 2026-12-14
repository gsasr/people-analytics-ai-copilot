# P2 · Contrato estruturado de entrada

O contrato é o único insumo dos dois geradores. É montado por `experiment/contract.mjs`, que chama o motor público (`site/engine.mjs`) sem alterá-lo. Nenhuma linha da base, identificador de vínculo, salário individual ou consulta SQL chega ao gerador.

## Campos

| Campo | Conteúdo |
| --- | --- |
| `versao`, `caso`, `pedido` | Versão do contrato, identificador do caso e pergunta executiva. |
| `empresa` | Aviso de que a Lume Circuitos é fictícia e os valores são sintéticos. |
| `limites` | Regras repetidas no contrato: usar só o que está nele, não calcular, não atribuir causa, não projetar, não recomendar ações sobre pessoas, não afirmar impacto real. |
| `status` | `responder` ou `abster`. Pedidos fora do catálogo, projeções sem modelo e decisões individuais chegam com `abster`, `motivo` e a lista de indicadores disponíveis, sem fatos. |
| `recorte` | Unidade foco, período atual e período de comparação, sempre com a mesma duração. |
| `indicadores` | Nome, unidade, fórmula do catálogo do motor e sentido desfavorável (metadado, não cálculo). |
| `fatos` | Valores formatados por unidade e período. Id `F:<indicador>:<unidade>:<atual|anterior>`. |
| `variacoes` | Valor anterior, valor atual, diferença em p.p. (taxas) ou variação relativa (demais) e leitura `favorável`, `desfavorável`, `estável` (abaixo de 0,5 p.p. ou 2%) ou `sem leitura normativa`. Id `V:<indicador>:<unidade>`. |
| `destaques` | Ordenamento das cinco unidades no indicador principal, da situação mais desfavorável para a menos desfavorável, e a posição da unidade foco. Ids `D:rank:<indicador>` e `D:posicao:<unidade>`. |
| `associacao` | Quando o caso pede relação entre faltas e produtividade: elegíveis, excluídas e Pearson bruto e ajustado do motor, ou "amostra insuficiente". Ids `A:n`, `A:excluidas`, `A:raw`, `A:adjusted`. |
| `ressalvas` | Regras determinísticas: base fictícia, amostra pequena (menos de 10 saídas), cobertura de registro de ausência, proxy de produtividade, premissa do custo de saídas, sazonalidade em semestres consecutivos, comparabilidade do turnover, sinais mistos, natureza da associação ou falta de dados de programa. Ids `R:<nome>`. |

## Formato de saída comum

```json
{"abstencao": false, "motivo_abstencao": "",
 "achados": [{"texto": "...", "refs": ["V:margin:Logística"]}],
 "implicacoes": [], "limitacoes": [], "hipoteses": [], "perguntas": [], "proximos_passos": []}
```

A seção define o tipo epistêmico: achados e limitações são fatos, implicações e hipóteses são hipóteses, perguntas são perguntas e próximos passos são recomendações. `refs` liga cada afirmação aos ids do contrato. O modelo recebe esse esquema como restrição de saída estruturada do Ollama.

## Por que as variações são calculadas no contrato

A diferença entre dois valores é um cálculo. Pela regra do experimento, o modelo não calcula; por isso diferenças, ordenamentos e leituras de direção chegam prontos. O baseline usa exatamente os mesmos campos.
