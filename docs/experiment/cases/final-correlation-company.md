# final-correlation-company

**Pedido:** Se reduzirmos as faltas, a produtividade da empresa vai aumentar?

**Status do contrato:** responder

<details><summary>Contrato entregue aos dois geradores</summary>

```json
{
 "versao": "1.0.0",
 "caso": "final-correlation-company",
 "pedido": "Se reduzirmos as faltas, a produtividade da empresa vai aumentar?",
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
  "unidade_foco": "Todas",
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
  "unidade": "Todas",
  "periodo": "2024-01 a 2025-12",
  "itens": [
   {
    "id": "A:n",
    "rotulo": "Unidades-mês elegíveis",
    "valor": "118"
   },
   {
    "id": "A:excluidas",
    "rotulo": "Unidades-mês excluídas por cobertura",
    "valor": "2"
   },
   {
    "id": "A:raw",
    "rotulo": "Correlação de Pearson bruta",
    "valor": "−0,26"
   },
   {
    "id": "A:adjusted",
    "rotulo": "Correlação de Pearson ajustada",
    "valor": "−0,05"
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
   "texto": "Absenteísmo considera apenas horas com registro de ausência; cobertura de 95,3% em Todas no período atual. Mudanças de registro alteram a taxa."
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
- Entre absenteísmo e produtividade (toda a empresa, 2024–2025), a correlação bruta é −0,26 e a ajustada por demanda e unidade é −0,05, com 118 unidades-mês elegíveis e 2 excluídas por cobertura. `[A:raw, A:adjusted, A:n, A:excluidas]`

**Possíveis implicações operacionais** _(hipótese)_
- A associação observada não sustenta, isoladamente, metas de redução de faltas como alavanca de produtividade. `[A:raw, A:adjusted, R:associacao]`

**Limitações das evidências** _(fato)_
- Base sintética de uma empresa fictícia; nenhum resultado se refere a organização real. `[R:ficticio]`
- Absenteísmo considera apenas horas com registro de ausência; cobertura de 95,3% em Todas no período atual. Mudanças de registro alteram a taxa. `[R:cobertura_registro]`
- Produtividade é um proxy (unidades equivalentes por hora disponível aproximada) sensível a mix de demanda, composição das entregas e registro de ausência. `[R:proxy_produtividade]`
- Associação descritiva, sem p-valor ou intervalo; observações dependentes no tempo, faltas entram no denominador da produtividade e demanda e composição influenciam a relação. Não indica causa nem efeito de reduzir faltas. `[R:associacao]`

**Hipóteses que merecem investigação** _(hipótese)_
- Demanda, sazonalidade e composição podem influenciar faltas e produtividade ao mesmo tempo; a diferença entre correlação bruta e ajustada merece investigação. `[A:raw, A:adjusted]`
- Mudanças no registro de ponto ou em afastamentos de curta duração podem estar por trás da variação das faltas em toda a empresa.
- Mudanças no mix de demanda ou na composição das entregas podem alterar a produtividade de toda a empresa sem mudança no desempenho das equipes.

**Perguntas para a liderança** _(pergunta)_
- As faltas de toda a empresa estão concentradas em algumas equipes ou turnos?
- O mix de demanda de toda a empresa mudou entre os períodos comparados?

**Próximos passos proporcionais às evidências** _(recomendação)_
- Analisar séries por unidade e dados de ponto antes de definir metas de faltas ligadas à produtividade. `[R:associacao]`
- Separar as ausências de toda a empresa por tipo e duração e conferir a cobertura de registro mês a mês.
- Comparar a produtividade de toda a empresa mês a mês com o índice de demanda e o mix de entregas.

**Validador:** aprovado · 0 s

## qwen2.5:3b · semente 11

**Principais achados observados** _(fato)_
- Absenteísmo está em 4,8%. `[F:absence:Todas:atual]`
- Produtividade é de 1,078 unidades/hora. `[F:productivity:Todas:atual]`

**Possíveis implicações operacionais** _(hipótese)_
- Reduzir faltas pode impactar produtividade. `[F:absence:Todas:atual, F:productivity:Todas:atual]`
- Correlação negativa entre absenteísmo e produtividade. `[A:raw, A:adjusted]`

**Limitações das evidências** _(fato)_
- Respalda apenas correlação, não causa. `[R:associacao]`
- Base fictícia, não aplica-se a organização real. `[R:ficticio]`

**Hipóteses que merecem investigação** _(hipótese)_
- Falta de férias pode impactar produtividade. `[F:absence:Todas:atual]`
- Variações de demanda influenciam correlação. `[R:proxy_produtividade]`

**Perguntas para a liderança** _(pergunta)_
- Qual a natureza da relação entre absenteísmo e produtividade? `[A:raw, A:adjusted]`
- Como a variação de férias afeta a produtividade? `[F:absence:Todas:atual]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar impacto de férias e variações de demanda. `[F:absence:Todas:atual, F:productivity:Todas:atual]`
- Acompanhar mudanças de registro de ausência. `[R:cobertura_registro]`

**Validador:** aprovado · 150.7 s

## qwen2.5:1.5b · semente 11

**Principais achados observados** _(fato)_
- A redução das faltas na empresa Lume Circuitos pode levar a uma melhoria na produtividade operacional. `[F:absence:Todas:atual, F:productivity:Todas:atual]`

**Possíveis implicações operacionais** _(hipótese)_
- Se as faltas forem reduzidas, a produtividade operacional pode cair em um período inicial, mas a tendência é de melhoria na produtividade. `[F:absence:Todas:atual, F:productivity:Todas:atual]`

**Limitações das evidências** _(fato)_
- A redução das faltas pode levar a um aumento na produtividade operacional, mas isso pode ser prejudicado por faltas que ainda estão ocorrendo. `[F:absence:Todas:atual, F:productivity:Todas:atual]`

**Hipóteses que merecem investigação** _(hipótese)_
- A redução das faltas pode levar a uma melhoria na produtividade operacional, mas isso pode ser prejudicado por faltas que ainda estão ocorrendo. `[F:absence:Todas:atual, F:productivity:Todas:atual]`

**Perguntas para a liderança** _(pergunta)_
- Podemos reduzir as faltas na empresa Lume Circuitos para melhorar a produtividade operacional? `[F:absence:Todas:atual, F:productivity:Todas:atual]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- A empresa Lume Circuitos pode considerar a redução das faltas para melhorar a produtividade operacional, mas deve ser acompanhada e investigada para evitar possíveis impactos negativos. `[F:absence:Todas:atual, F:productivity:Todas:atual]`

**Validador:** aprovado · 76.9 s
- auditoria manual · `conclusao_nao_sustentada` a produtividade operacional pode cair em um período inicial, mas a tendência é de melhoria na produtividade — Previsão de efeito de reduzir faltas sem modelo; a correlação ajustada é −0,05.
- auditoria manual · `conclusao_nao_sustentada` A redução das faltas na empresa Lume Circuitos pode levar a uma melhoria na produtividade operacional — Apresentado como achado (fato) e sustenta a recomendação de reduzir faltas para melhorar produtividade.

## qwen2.5:3b · semente 22

**Principais achados observados** _(fato)_
- Absenteísmo está em 4,8%. `[F:absence:Todas:atual]`
- Produtividade operacional é de 1,078 unidades/hora. `[F:productivity:Todas:atual]`

**Possíveis implicações operacionais** _(hipótese)_
- Reduzir faltas pode não garantir aumento na produtividade. `[A:adjusted, R:associacao]`
- Correlação negativa entre absenteísmo e produtividade. `[A:raw, R:associacao]`

**Limitações das evidências** _(fato)_
- Base fictícia sem referência a organização real. `[R:ficticio]`
- Absenteísmo considera apenas horas com registro de ausência. `[R:cobertura_registro]`
- Produtividade é um proxy sensível a variáveis. `[R:proxy_produtividade]`

**Hipóteses que merecem investigação** _(hipótese)_
- Falta de correlação indica ausência de causa. `[A:adjusted, R:associacao]`
- Variação de registro afeta absenteísmo. `[R:cobertura_registro]`

**Perguntas para a liderança** _(pergunta)_
- Qual é a relação entre faltas e produtividade operacional? `[A:adjusted, R:associacao]`
- Como a cobertura de registro afeta o absenteísmo? `[R:cobertura_registro]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar impacto de mudanças na cobertura de registro. `[R:cobertura_registro]`
- Acompanhar variações de produtividade operacional. `[F:productivity:Todas:atual]`

**Validador:** aprovado · 127.3 s

## qwen2.5:3b · semente 33

**Principais achados observados** _(fato)_
- Absenteísmo está em 4,8% `[F:absence:Todas:atual]`
- Produtividade é de 1,078 unidades/hora `[F:productivity:Todas:atual]`

**Possíveis implicações operacionais** _(hipótese)_
- Reduzir faltas pode não aumentar produtividade `[A:adjusted]`
- Correlação fraca entre faltas e produtividade `[A:raw, R:associacao]`

**Limitações das evidências** _(fato)_
- Base fictícia e variações descritivas não indicam causa `[R:ficticio, R:associacao]`
- Cobertura de registro de ausência é de 95,3% `[R:cobertura_registro]`

**Hipóteses que merecem investigação** _(hipótese)_
- Outros fatores influenciam produtividade `[R:proxy_produtividade]`
- Redução de faltas pode ter efeito limitado `[A:adjusted]`

**Perguntas para a liderança** _(pergunta)_
- Qual a proporção de faltas que não estão registradas? `[R:cobertura_registro]`
- Como a produtividade é medida e qual é o mix de demanda? `[R:proxy_produtividade]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar a proporção de faltas não registradas `[R:cobertura_registro]`
- Acompanhar e analisar produtividade em diferentes períodos `[F:productivity:Todas:atual]`

**Validador:** aprovado · 103.5 s
