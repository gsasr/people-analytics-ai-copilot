# final-turnover

**Pedido:** Logística parece ter turnover voluntário acima das demais unidades em 2024. Isso se confirma e o que fazer com essa leitura?

**Status do contrato:** responder

<details><summary>Contrato entregue aos dois geradores</summary>

```json
{
 "versao": "1.0.0",
 "caso": "final-turnover",
 "pedido": "Logística parece ter turnover voluntário acima das demais unidades em 2024. Isso se confirma e o que fazer com essa leitura?",
 "empresa": "Lume Circuitos — empresa fictícia; todos os valores são sintéticos",
 "limites": [
  "Usar somente fatos, variações, associações e ressalvas deste contrato.",
  "Não calcular novos números, não arredondar de forma diferente nem converter unidades.",
  "Correlação não indica causa. Variações descritivas não provam efeito de ações ou programas.",
  "Não projetar resultados financeiros nem anos fora do recorte.",
  "Não recomendar contratação, desligamento ou avaliação de pessoas específicas.",
  "Não afirmar impacto em organização real."
 ],
 "status": "responder",
 "recorte": {
  "unidade_foco": "Logística",
  "periodo_atual": "2024-01 a 2024-12",
  "periodo_comparacao": null
 },
 "indicadores": {
  "voluntary": {
   "nome": "Turnover voluntário",
   "unidade": "%",
   "formula": "Saídas voluntárias ÷ headcount médio de início e fim dos meses selecionados",
   "sentido_desfavoravel": "alta"
  },
  "departures": {
   "nome": "Saídas voluntárias",
   "unidade": "n",
   "formula": "Soma dos eventos voluntários",
   "sentido_desfavoravel": "alta"
  },
  "exposure": {
   "nome": "Headcount médio",
   "unidade": "n",
   "formula": "Média mensal de (abertura + fechamento) ÷ 2",
   "sentido_desfavoravel": "sem sentido normativo"
  },
  "turnoverCost": {
   "nome": "Custo estimado de saídas",
   "unidade": "R$",
   "formula": "Soma do salário mensal das saídas voluntárias × 3 meses de salário (premissa)",
   "sentido_desfavoravel": "alta"
  }
 },
 "fatos": [
  {
   "id": "F:voluntary:Logística:atual",
   "indicador": "Turnover voluntário",
   "unidade": "Logística",
   "periodo": "2024-01 a 2024-12",
   "valor": "17,4%"
  },
  {
   "id": "F:departures:Logística:atual",
   "indicador": "Saídas voluntárias",
   "unidade": "Logística",
   "periodo": "2024-01 a 2024-12",
   "valor": "31 saídas"
  },
  {
   "id": "F:exposure:Logística:atual",
   "indicador": "Headcount médio",
   "unidade": "Logística",
   "periodo": "2024-01 a 2024-12",
   "valor": "178 pessoas (média)"
  },
  {
   "id": "F:turnoverCost:Logística:atual",
   "indicador": "Custo estimado de saídas",
   "unidade": "Logística",
   "periodo": "2024-01 a 2024-12",
   "valor": "R$ 541.440"
  },
  {
   "id": "F:voluntary:Todas:atual",
   "indicador": "Turnover voluntário",
   "unidade": "Todas",
   "periodo": "2024-01 a 2024-12",
   "valor": "12,6%"
  },
  {
   "id": "F:departures:Todas:atual",
   "indicador": "Saídas voluntárias",
   "unidade": "Todas",
   "periodo": "2024-01 a 2024-12",
   "valor": "109 saídas"
  },
  {
   "id": "F:exposure:Todas:atual",
   "indicador": "Headcount médio",
   "unidade": "Todas",
   "periodo": "2024-01 a 2024-12",
   "valor": "862 pessoas (média)"
  },
  {
   "id": "F:turnoverCost:Todas:atual",
   "indicador": "Custo estimado de saídas",
   "unidade": "Todas",
   "periodo": "2024-01 a 2024-12",
   "valor": "R$ 1.918.005"
  }
 ],
 "variacoes": [],
 "destaques": [
  {
   "id": "D:rank:voluntary",
   "descricao": "Unidades ordenadas da situação mais desfavorável para a menos desfavorável em Turnover voluntário (2024-01 a 2024-12)",
   "ordem": [
    "1ª Logística: 17,4%",
    "2ª Montagem: 13,5%",
    "3ª Corporativo: 11,3%",
    "4ª Serviços: 10,6%",
    "5ª Engenharia: 8,7%"
   ]
  },
  {
   "id": "D:posicao:Logística",
   "descricao": "Logística ocupa a posição 1 de 5 nesse ordenamento"
  }
 ],
 "associacao": null,
 "ressalvas": [
  {
   "id": "R:ficticio",
   "texto": "Base sintética de uma empresa fictícia; nenhum resultado se refere a organização real."
  },
  {
   "id": "R:custo_saidas",
   "texto": "Custo estimado de saídas aplica a premissa de 3 meses de salário por saída voluntária; não é custo contábil observado."
  },
  {
   "id": "R:turnover_periodo",
   "texto": "Turnover acumula saídas no período; só compare taxas de períodos com a mesma duração."
  }
 ]
}
```
</details>

## Baseline determinístico

**Principais achados observados** _(fato)_
- Unidades ordenadas da situação mais desfavorável para a menos desfavorável em Turnover voluntário (2024): 1ª Logística: 17,4%; 2ª Montagem: 13,5%; 3ª Corporativo: 11,3%; 4ª Serviços: 10,6%; 5ª Engenharia: 8,7%. Logística ocupa a posição 1 de 5 nesse ordenamento. `[D:rank:voluntary, D:posicao:Logística, F:voluntary:Logística:atual]`
- Saídas voluntárias — Logística (2024): 31 saídas; total da empresa: 109 saídas. `[F:departures:Logística:atual, F:departures:Todas:atual]`
- Headcount médio — Logística (2024): 178 pessoas (média); total da empresa: 862 pessoas (média). `[F:exposure:Logística:atual, F:exposure:Todas:atual]`
- Custo estimado de saídas — Logística (2024): R$ 541.440; total da empresa: R$ 1.918.005. `[F:turnoverCost:Logística:atual, F:turnoverCost:Todas:atual]`

**Possíveis implicações operacionais** _(hipótese)_
- A posição de Logística no ordenamento sugere priorizar a unidade na agenda de retenção e de reposição. `[D:posicao:Logística]`
- O custo estimado de saídas indica ordem de grandeza para priorização, não um valor orçamentário. `[F:turnoverCost:Logística:atual, R:custo_saidas]`

**Limitações das evidências** _(fato)_
- Base sintética de uma empresa fictícia; nenhum resultado se refere a organização real. `[R:ficticio]`
- Custo estimado de saídas aplica a premissa de 3 meses de salário por saída voluntária; não é custo contábil observado. `[R:custo_saidas]`
- Turnover acumula saídas no período; só compare taxas de períodos com a mesma duração. `[R:turnover_periodo]`

**Hipóteses que merecem investigação** _(hipótese)_
- Mix de cargos, liderança local ou mercado de trabalho regional podem explicar parte das diferenças de turnover em Logística; confirmar com motivos de desligamento.

**Perguntas para a liderança** _(pergunta)_
- Quais funções e níveis concentram as saídas voluntárias em Logística?

**Próximos passos proporcionais às evidências** _(recomendação)_
- Analisar as saídas voluntárias de Logística por função, nível e tempo de casa antes de definir ações de retenção.

**Validador:** aprovado · 0 s

## qwen2.5:3b · semente 11

**Principais achados observados** _(fato)_
- Logística tem Turnover voluntário de 17,4% em 2024, acima da média de 12,6% das demais unidades. `[F:voluntary:Logística:atual, F:voluntary:Todas:atual]`
- Headcount médio em Logística é de 178 pessoas, menor que o da média de 862 pessoas. `[F:exposure:Logística:atual, F:exposure:Todas:atual]`

**Possíveis implicações operacionais** _(hipótese)_
- Investigar possíveis fatores que levaram a taxa de saída voluntária mais alta em Logística. `[F:voluntary:Logística:atual]`
- Acompanhar custos de saída voluntária para avaliar impacto financeiro. `[F:turnoverCost:Logística:atual]`

**Limitações das evidências** _(fato)_
- Base sintética de uma empresa fictícia; não há dados sobre organização real. `[R:ficticio]`
- Custo estimado de saídas baseado em premissa de 3 meses de salário por saída voluntária; não é custo contábil observado. `[R:custo_saidas]`

**Hipóteses que merecem investigação** _(hipótese)_
- Possível fator de saída voluntária em Logística é a cultura organizacional.
- Outros departamentos podem ter implementado ações que reduziram saída voluntária.

**Perguntas para a liderança** _(pergunta)_
- Qual é a cultura organizacional em Logística que pode ter levado a taxa de saída voluntária mais alta?
- Quais ações foram implementadas em outros departamentos que podem ter reduzido saída voluntária?

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar e entender os fatores que podem ter levado a taxa de saída voluntária mais alta em Logística. `[F:voluntary:Logística:atual]`
- Acompanhar custos de saída voluntária para avaliar impacto financeiro. `[F:turnoverCost:Logística:atual]`

**Validador:** aprovado · 164.5 s
- auditoria manual · `atribuicao_semantica` acima da média de 12,6% das demais unidades — 12,6% é a taxa do total da empresa, incluindo Logística, não a média das demais unidades.
- auditoria manual · `atribuicao_semantica` Headcount médio em Logística é de 178 pessoas, menor que o da média de 862 pessoas — 862 é o headcount médio da empresa inteira, não uma média por unidade; a comparação não tem sentido.

## qwen2.5:1.5b · semente 11

**Principais achados observados** _(fato)_
- A Logística apresenta um turnover voluntário de 17,4% em 2024, acima dos outros departamentos. `[F:voluntary:Logística:atual]`
- A Logística ocupa a posição 1 de 5 em relação ao turnover voluntário. `[D:rank:voluntary]`

**Possíveis implicações operacionais** _(hipótese)_
- A alta taxa de turnover voluntário na Logística pode indicar que há um problema de gestão de saídas ou que os colaboradores estão se sentindo desmotivados. `[F:voluntary:Logística:atual]`
- É importante investigar as causas deste turnover para encontrar soluções eficazes. `[D:rank:voluntary]`

**Limitações das evidências** _(fato)_
- Os dados apresentados são sintéticos e não refletem a realidade operacional da Logística. `[R:ficticio]`
- A taxa de turnover acumula saídas no período, o que não é um custo contábil observado. `[R:custo_saidas]`
- A taxa de turnover é comparada com períodos de 3 meses de salário, o que pode não ser o caso em outras unidades. `[R:turnover_periodo]`

**Hipóteses que merecem investigação** _(hipótese)_
- A alta taxa de turnover pode ser causada por problemas de gestão de saídas ou falta de motivação dos colaboradores. `[F:voluntary:Logística:atual]`
- Investigar as causas do turnover pode levar a soluções eficazes para melhorar a gestão de saídas e aumentar a satisfação dos colaboradores. `[D:rank:voluntary]`

**Perguntas para a liderança** _(pergunta)_
- O que pode ser feito para melhorar a gestão de saídas na Logística e reduzir o turnover voluntário? `[F:voluntary:Logística:atual]`
- Como podemos investigar as causas do turnover na Logística para encontrar soluções eficazes? `[D:rank:voluntary]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar as causas do turnover na Logística para encontrar soluções eficazes. `[D:rank:voluntary]`
- Implementar medidas para melhorar a gestão de saídas e aumentar a satisfação dos colaboradores. `[F:voluntary:Logística:atual]`

**Validador:** aprovado · 96.4 s
- auditoria manual · `ressalva_distorcida` A taxa de turnover é comparada com períodos de 3 meses de salário — Mistura a premissa de custo (3 meses de salário) com a regra de comparabilidade de períodos.
- auditoria manual · `ressalva_distorcida` A taxa de turnover acumula saídas no período, o que não é um custo contábil observado — Atribui à taxa de turnover a ressalva do custo estimado de saídas.

## qwen2.5:3b · semente 22

**Principais achados observados** _(fato)_
- Logística tem Turnover voluntário de 17,4% em 2024, acima da média de 12,6% das demais unidades. `[F:voluntary:Logística:atual, F:voluntary:Todas:atual]`
- A situação de Logística é a mais desfavorável dentre as cinco unidades comparadas. `[D:rank:voluntary, D:posicao:Logística]`

**Possíveis implicações operacionais** _(hipótese)_
- A liderança deve investigar possíveis causas para o alto Turnover voluntário em Logística. `[F:voluntary:Logística:atual, F:voluntary:Todas:atual, D:rank:voluntary, D:posicao:Logística]`
- É importante monitorar e analisar as saídas voluntárias em Logística para identificar padrões. `[F:departures:Logística:atual, F:departures:Todas:atual]`

**Limitações das evidências** _(fato)_
- A base de dados é fictícia e não reflete organizações reais. `[R:ficticio]`
- O custo estimado de saídas não é um custo contábil observado. `[R:custo_saidas]`

**Hipóteses que merecem investigação** _(hipótese)_
- Possíveis motivos para o alto Turnover voluntário em Logística podem incluir fatores de gestão ou condições de trabalho.
- A situação de Logística pode ser influenciada por fatores específicos da unidade ou da equipe.

**Perguntas para a liderança** _(pergunta)_
- Qual é a relação entre as saídas voluntárias e o turnover em Logística? `[F:departures:Logística:atual, F:departures:Todas:atual]`
- Quais são os principais motivos para saídas voluntárias em Logística? `[F:departures:Logística:atual]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar as saídas voluntárias em Logística e identificar possíveis causas. `[F:departures:Logística:atual]`
- Monitorar as saídas voluntárias em Logística para identificar padrões. `[F:departures:Logística:atual]`

**Validador:** aprovado · 157.7 s
- auditoria manual · `atribuicao_semantica` acima da média de 12,6% das demais unidades — 12,6% é a taxa do total da empresa, incluindo Logística.

## qwen2.5:3b · semente 33

**Principais achados observados** _(fato)_
- Logística tem Turnover voluntário de 17,4% no período atual. `[F:voluntary:Logística:atual]`
- Logística ocupa a 1ª posição em Turnover voluntário entre as unidades. `[D:rank:voluntary, D:posicao:Logística]`

**Possíveis implicações operacionais** _(hipótese)_
- A situação de Turnover voluntário em Logística é a pior entre as unidades. `[D:rank:voluntary, D:posicao:Logística]`
- É necessário investigar as causas deste Turnover voluntário elevado. `[F:voluntary:Logística:atual]`

**Limitações das evidências** _(fato)_
- Não há dados comparativos para avaliar se esta situação é excepcional ou está dentro do esperado. `[R:turnover_periodo]`
- Não há dados sobre a situação de Turnover voluntário nas outras unidades. `[F:voluntary:Todas:atual]`

**Hipóteses que merecem investigação** _(hipótese)_
- Possível que a alta taxa de Turnover voluntário em Logística seja devido a condições de trabalho difíceis. `[F:voluntary:Logística:atual]`
- Outras unidades podem ter altas taxas de Turnover voluntário sem que isso seja notado. `[R:turnover_periodo]`

**Perguntas para a liderança** _(pergunta)_
- Qual é a situação de Turnover voluntário nas outras unidades? `[F:voluntary:Todas:atual]`
- Quais são as condições de trabalho em Logística que podem estar levando a alta taxa de Turnover voluntário? `[F:voluntary:Logística:atual]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar as condições de trabalho em Logística e comparar com outras unidades. `[F:voluntary:Logística:atual, F:voluntary:Todas:atual]`
- Acompanhar as próximas leituras de Turnover voluntário em Logística. `[F:voluntary:Logística:atual]`

**Validador:** aprovado · 124.1 s
- auditoria manual · `afirmacao_falsa_sobre_contrato` Não há dados sobre a situação de Turnover voluntário nas outras unidades. — O ordenamento D:rank:voluntary traz a taxa das cinco unidades.
