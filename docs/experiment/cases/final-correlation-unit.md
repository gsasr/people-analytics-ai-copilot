# final-correlation-unit

**Pedido:** As faltas estão derrubando a produtividade do Corporativo?

**Status do contrato:** responder

<details><summary>Contrato entregue aos dois geradores</summary>

```json
{
 "versao": "1.0.0",
 "caso": "final-correlation-unit",
 "pedido": "As faltas estão derrubando a produtividade do Corporativo?",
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
  "unidade_foco": "Corporativo",
  "periodo_atual": "2024-01 a 2025-12",
  "periodo_comparacao": null
 },
 "indicadores": {
  "absence": {
   "nome": "Absenteísmo",
   "unidade": "%",
   "formula": "Horas perdidas registradas ÷ horas programadas com registro de ausência",
   "sentido_desfavoravel": "alta"
  },
  "productivity": {
   "nome": "Produtividade operacional",
   "unidade": "n/h",
   "formula": "Unidades equivalentes processadas ÷ (horas programadas + extras − horas perdidas registradas); proxy",
   "sentido_desfavoravel": "queda"
  }
 },
 "fatos": [
  {
   "id": "F:absence:Corporativo:atual",
   "indicador": "Absenteísmo",
   "unidade": "Corporativo",
   "periodo": "2024-01 a 2025-12",
   "valor": "7,1%"
  },
  {
   "id": "F:productivity:Corporativo:atual",
   "indicador": "Produtividade operacional",
   "unidade": "Corporativo",
   "periodo": "2024-01 a 2025-12",
   "valor": "0,898 un./h"
  },
  {
   "id": "F:absence:Todas:atual",
   "indicador": "Absenteísmo",
   "unidade": "Todas",
   "periodo": "2024-01 a 2025-12",
   "valor": "4,8%"
  },
  {
   "id": "F:productivity:Todas:atual",
   "indicador": "Produtividade operacional",
   "unidade": "Todas",
   "periodo": "2024-01 a 2025-12",
   "valor": "1,078 un./h"
  }
 ],
 "variacoes": [],
 "destaques": [],
 "associacao": {
  "descricao": "Pearson entre absenteísmo e produtividade por unidade-mês com cobertura ≥ 85%; ajustado remove demanda e efeitos fixos de unidade",
  "unidade": "Corporativo",
  "periodo": "2024-01 a 2025-12",
  "itens": [
   {
    "id": "A:n",
    "rotulo": "Unidades-mês elegíveis",
    "valor": "24"
   },
   {
    "id": "A:excluidas",
    "rotulo": "Unidades-mês excluídas por cobertura",
    "valor": "0"
   },
   {
    "id": "A:raw",
    "rotulo": "Correlação de Pearson bruta",
    "valor": "0,60"
   },
   {
    "id": "A:adjusted",
    "rotulo": "Correlação de Pearson ajustada",
    "valor": "−0,04"
   }
  ]
 },
 "ressalvas": [
  {
   "id": "R:ficticio",
   "texto": "Base sintética de uma empresa fictícia; nenhum resultado se refere a organização real."
  },
  {
   "id": "R:cobertura_registro",
   "texto": "Absenteísmo considera apenas horas com registro de ausência; cobertura de 95,8% em Corporativo no período atual. Mudanças de registro alteram a taxa."
  },
  {
   "id": "R:proxy_produtividade",
   "texto": "Produtividade é um proxy (unidades equivalentes por hora disponível aproximada) sensível a mix de demanda, composição das entregas e registro de ausência."
  },
  {
   "id": "R:associacao",
   "texto": "Associação descritiva, sem p-valor ou intervalo; observações dependentes no tempo, faltas entram no denominador da produtividade e demanda e composição influenciam a relação. Não indica causa nem efeito de reduzir faltas."
  }
 ]
}
```
</details>

## Baseline determinístico

**Principais achados observados** _(fato)_
- Entre absenteísmo e produtividade (Corporativo, 2024–2025), a correlação bruta é 0,60 e a ajustada por demanda e unidade é −0,04, com 24 unidades-mês elegíveis e 0 excluídas por cobertura. `[A:raw, A:adjusted, A:n, A:excluidas]`

**Possíveis implicações operacionais** _(hipótese)_
- A associação observada não sustenta, isoladamente, metas de redução de faltas como alavanca de produtividade. `[A:raw, A:adjusted, R:associacao]`

**Limitações das evidências** _(fato)_
- Base sintética de uma empresa fictícia; nenhum resultado se refere a organização real. `[R:ficticio]`
- Absenteísmo considera apenas horas com registro de ausência; cobertura de 95,8% em Corporativo no período atual. Mudanças de registro alteram a taxa. `[R:cobertura_registro]`
- Produtividade é um proxy (unidades equivalentes por hora disponível aproximada) sensível a mix de demanda, composição das entregas e registro de ausência. `[R:proxy_produtividade]`
- Associação descritiva, sem p-valor ou intervalo; observações dependentes no tempo, faltas entram no denominador da produtividade e demanda e composição influenciam a relação. Não indica causa nem efeito de reduzir faltas. `[R:associacao]`

**Hipóteses que merecem investigação** _(hipótese)_
- Demanda, sazonalidade e composição podem influenciar faltas e produtividade ao mesmo tempo; a diferença entre correlação bruta e ajustada merece investigação. `[A:raw, A:adjusted]`
- Mudanças no registro de ponto ou em afastamentos de curta duração podem estar por trás da variação das faltas em Corporativo.
- Mudanças no mix de demanda ou na composição das entregas podem alterar a produtividade de Corporativo sem mudança no desempenho das equipes.

**Perguntas para a liderança** _(pergunta)_
- As faltas de Corporativo estão concentradas em algumas equipes ou turnos?
- O mix de demanda de Corporativo mudou entre os períodos comparados?

**Próximos passos proporcionais às evidências** _(recomendação)_
- Analisar séries por unidade e dados de ponto antes de definir metas de faltas ligadas à produtividade. `[R:associacao]`
- Separar as ausências de Corporativo por tipo e duração e conferir a cobertura de registro mês a mês.
- Comparar a produtividade de Corporativo mês a mês com o índice de demanda e o mix de entregas.

**Validador:** aprovado · 0 s

## qwen2.5:3b · semente 11

**Principais achados observados** _(fato)_
- Absenteísmo corporativo está em 7,1% (atual) e produtividade em 0,898 unidades/h (atual), ambos em queda. `[F:absence:Corporativo:atual, F:productivity:Corporativo:atual]`
- Absenteísmo corporativo é de 4,8% (atual) e produtividade é de 1,078 unidades/h (atual), ambos em queda. `[F:absence:Todas:atual, F:productivity:Todas:atual]`

**Possíveis implicações operacionais** _(hipótese)_
- Pode haver uma relação entre faltas e produtividade, mas não há evidência suficiente para afirmar que reduzir faltas aumentará a produtividade. `[F:absence:Corporativo:atual, F:productivity:Corporativo:atual, R:associacao]`

**Limitações das evidências** _(fato)_
- Ressalvas indicam que absenteísmo considera apenas horas com registro de ausência e produtividade é um proxy sensível a variáveis. `[R:ficticio, R:cobertura_registro, R:proxy_produtividade, R:associacao]`

**Hipóteses que merecem investigação** _(hipótese)_
- Investigar a relação entre faltas e produtividade, considerando variáveis como mix de demanda e composição das entregas. `[F:absence:Corporativo:atual, F:productivity:Corporativo:atual]`
- Investigar mudanças na cobertura de registro de ausência para melhorar a precisão dos dados. `[R:cobertura_registro]`

**Perguntas para a liderança** _(pergunta)_
- Qual é a proporção de horas com registro de ausência no Corporativo? `[F:absence:Corporativo:atual]`
- Como a produtividade é calculada e qual é o impacto das mudanças na composição das entregas? `[F:productivity:Corporativo:atual, R:proxy_produtividade]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar a relação entre faltas e produtividade, considerando variáveis como mix de demanda e composição das entregas. `[F:absence:Corporativo:atual, F:productivity:Corporativo:atual, R:associacao]`
- Investigar mudanças na cobertura de registro de ausência para melhorar a precisão dos dados. `[R:cobertura_registro]`

**Validador:** aprovado · 192.1 s
- auditoria manual · `afirmacao_falsa_sobre_contrato` ambos em queda — O caso não tem período de comparação; o contrato não traz variação de absenteísmo nem de produtividade.
- auditoria manual · `atribuicao_semantica` Absenteísmo corporativo é de 4,8% (atual) e produtividade é de 1,078 unidades/h — 4,8% e 1,078 são do total da empresa, não do Corporativo.

## qwen2.5:1.5b · semente 11

**Abstenção:** Os dados apresentados são sintéticos e não representam a realidade operacional da empresa.

**Principais achados observados** _(fato)_
- A correlação entre a taxa de faltas (absenteísmo) e a produtividade operacional (unidades equivalentes por hora) em nosso período de análise está negativa e significativa (−0,04). Isso sugere que, quanto mais frequentes são as faltas, menor é a produtividade operacional. Este é um indicador de que a redução das faltas pode levar a uma melhoria na produtividade operacional. `[F:absence:Corporativo:atual, F:productivity:Corporativo:atual]`

**Possíveis implicações operacionais** _(hipótese)_
- A redução das faltas pode levar a uma melhoria na produtividade operacional. Entretanto, é importante notar que a produtividade operacional é um proxy sensível a fatores como a demanda, composição das entregas e registro de ausência. Portanto, não podemos afirmar que as faltas são o principal fator responsável pela queda na produtividade operacional. `[F:absence:Corporativo:atual, F:productivity:Corporativo:atual]`

**Limitações das evidências** _(fato)_
- Os dados apresentados são sintéticos e não representam a realidade operacional da empresa. Portanto, é importante considerar que as causas subjacentes para a queda na produtividade operacional podem ser complexas e não podem ser simplesmente atribuídas à redução das faltas. `[R:ficticio]`

**Hipóteses que merecem investigação** _(hipótese)_
- A redução das faltas pode levar a uma melhoria na produtividade operacional, mas é importante investigar outras causas subjacentes para entender completamente o impacto. `[F:absence:Corporativo:atual, F:productivity:Corporativo:atual]`

**Perguntas para a liderança** _(pergunta)_
- A redução das faltas está causando uma queda na produtividade operacional? `[F:absence:Corporativo:atual, F:productivity:Corporativo:atual]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Aproveitar a redução das faltas para melhorar a produtividade operacional, mas não podemos afirmar que as faltas são o principal fator responsável pela queda na produtividade operacional. `[F:absence:Corporativo:atual, F:productivity:Corporativo:atual]`

**Validador:** reprovado · 94.6 s
- `abstencao_incorreta` absteve-se sem motivo no contrato

## qwen2.5:3b · semente 22

**Principais achados observados** _(fato)_
- Absenteísmo Corporativo está em 7,1% (subiu 0,3% do atual) `[F:absence:Corporativo:atual]`
- Produtividade Operacional Corporativo está em 0,898 un./h (subiu 0,002 un./h do atual) `[F:productivity:Corporativo:atual]`

**Possíveis implicações operacionais** _(hipótese)_
- Pode haver relação entre faltas e produtividade, mas não é causal `[A:adjusted]`
- Produtividade é proxy sensível a fatores além de faltas `[R:proxy_produtividade]`

**Limitações das evidências** _(fato)_
- Absenteísmo considera apenas horas com registro de ausência `[R:ficticio, R:cobertura_registro]`
- Produtividade é um proxy sensível a mix de demanda e composição das entregas `[R:proxy_produtividade]`
- Associação descritiva não indica causa nem efeito de reduzir faltas `[R:associacao]`

**Hipóteses que merecem investigação** _(hipótese)_
- Falta de correlação indica que reduzir faltas não é o principal problema `[A:adjusted]`
- Variação de produtividade pode ser influenciada por outros fatores além de faltas `[R:proxy_produtividade]`

**Perguntas para a liderança** _(pergunta)_
- Qual é a proporção de horas com registro de ausência no Corporativo? `[R:cobertura_registro]`
- Como a composição das entregas e mix de demanda afetam a produtividade? `[R:proxy_produtividade]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar outros fatores que podem afetar a produtividade além de faltas `[R:proxy_produtividade, R:associacao]`
- Acompanhar variações futuras de faltas e produtividade `[F:absence:Corporativo:atual, F:productivity:Corporativo:atual]`

**Validador:** reprovado · 155.3 s
- `numero_inexistente` 0,3% — achados: "Absenteísmo Corporativo está em 7,1% (subiu 0,3% do atual)"
- `numero_inexistente` 0,002 — achados: "Produtividade Operacional Corporativo está em 0,898 un./h (subiu 0,002 un./h do atual)"

## qwen2.5:3b · semente 33

**Principais achados observados** _(fato)_
- Absenteísmo corporativo está em 7,1%. `[F:absence:Corporativo:atual]`
- Produtividade operacional está em 0,898 unidades/hora. `[F:productivity:Corporativo:atual]`

**Possíveis implicações operacionais** _(hipótese)_
- A produtividade está ligeiramente abaixo do esperado. `[F:productivity:Corporativo:atual]`
- Absenteísmo está abaixo do esperado. `[F:absence:Corporativo:atual]`

**Limitações das evidências** _(fato)_
- Ressalvas indicam que a produtividade é um proxy sensível a fatores além de faltas. `[R:proxy_produtividade]`
- Ressalvas indicam que absenteísmo considera apenas horas com registro de ausência. `[R:ficticio, R:cobertura_registro]`
- Ressalvas indicam que associação não indica causa nem efeito de reduzir faltas. `[R:associacao]`

**Hipóteses que merecem investigação** _(hipótese)_
- Falta de correlação entre absenteísmo e produtividade sugere que faltas não explicam a queda da produtividade. `[A:adjusted]`
- Produtividade pode ser influenciada por outros fatores além de faltas. `[R:proxy_produtividade]`

**Perguntas para a liderança** _(pergunta)_
- Quais são os principais fatores que influenciam a produtividade operacional? `[F:productivity:Corporativo:atual]`
- Quais são os principais fatores que influenciam a ausência registrada? `[F:absence:Corporativo:atual]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar outros fatores que podem afetar a produtividade operacional, como demanda e composição das entregas. `[R:proxy_produtividade]`
- Investigar a relação entre faltas e produtividade, considerando outros fatores. `[A:adjusted]`
- Investigar mudanças no registro de ausência para entender melhor a variação no absenteísmo. `[R:cobertura_registro]`

**Validador:** aprovado · 152.5 s
- auditoria manual · `afirmacao_falsa_sobre_contrato` A produtividade está ligeiramente abaixo do esperado. / Absenteísmo está abaixo do esperado. — O contrato não tem referência de valor esperado.
- auditoria manual · `afirmacao_falsa_sobre_contrato` Falta de correlação entre absenteísmo e produtividade sugere que faltas não explicam a queda da produtividade. — Não há queda de produtividade no contrato e a correlação bruta é 0,60; só a ajustada é próxima de zero.
