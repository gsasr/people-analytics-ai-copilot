# final-absence

**Pedido:** O absenteísmo do Corporativo cresceu em relação ao ano anterior? Quero uma leitura executiva.

**Status do contrato:** responder

<details><summary>Contrato entregue aos dois geradores</summary>

```json
{
 "versao": "1.0.0",
 "caso": "final-absence",
 "pedido": "O absenteísmo do Corporativo cresceu em relação ao ano anterior? Quero uma leitura executiva.",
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
  "periodo_atual": "2025-01 a 2025-06",
  "periodo_comparacao": "2024-01 a 2024-06"
 },
 "indicadores": {
  "absence": {
   "nome": "Absenteísmo",
   "unidade": "%",
   "formula": "Horas perdidas registradas ÷ horas programadas com registro de ausência",
   "sentido_desfavoravel": "alta"
  },
  "coverage": {
   "nome": "Cobertura de ausência",
   "unidade": "%",
   "formula": "Horas programadas com registro ÷ todas as horas programadas",
   "sentido_desfavoravel": "queda"
  },
  "lost": {
   "nome": "Horas perdidas registradas",
   "unidade": "h",
   "formula": "Soma das horas perdidas com registro; cobertura incompleta",
   "sentido_desfavoravel": "alta"
  }
 },
 "fatos": [
  {
   "id": "F:absence:Corporativo:atual",
   "indicador": "Absenteísmo",
   "unidade": "Corporativo",
   "periodo": "2025-01 a 2025-06",
   "valor": "8,2%"
  },
  {
   "id": "F:absence:Corporativo:anterior",
   "indicador": "Absenteísmo",
   "unidade": "Corporativo",
   "periodo": "2024-01 a 2024-06",
   "valor": "7,1%"
  },
  {
   "id": "F:coverage:Corporativo:atual",
   "indicador": "Cobertura de ausência",
   "unidade": "Corporativo",
   "periodo": "2025-01 a 2025-06",
   "valor": "95,4%"
  },
  {
   "id": "F:coverage:Corporativo:anterior",
   "indicador": "Cobertura de ausência",
   "unidade": "Corporativo",
   "periodo": "2024-01 a 2024-06",
   "valor": "95,7%"
  },
  {
   "id": "F:lost:Corporativo:atual",
   "indicador": "Horas perdidas registradas",
   "unidade": "Corporativo",
   "periodo": "2025-01 a 2025-06",
   "valor": "7.883 h"
  },
  {
   "id": "F:lost:Corporativo:anterior",
   "indicador": "Horas perdidas registradas",
   "unidade": "Corporativo",
   "periodo": "2024-01 a 2024-06",
   "valor": "6.565 h"
  },
  {
   "id": "F:absence:Todas:atual",
   "indicador": "Absenteísmo",
   "unidade": "Todas",
   "periodo": "2025-01 a 2025-06",
   "valor": "5,4%"
  },
  {
   "id": "F:absence:Todas:anterior",
   "indicador": "Absenteísmo",
   "unidade": "Todas",
   "periodo": "2024-01 a 2024-06",
   "valor": "4,7%"
  },
  {
   "id": "F:coverage:Todas:atual",
   "indicador": "Cobertura de ausência",
   "unidade": "Todas",
   "periodo": "2025-01 a 2025-06",
   "valor": "94,5%"
  },
  {
   "id": "F:coverage:Todas:anterior",
   "indicador": "Cobertura de ausência",
   "unidade": "Todas",
   "periodo": "2024-01 a 2024-06",
   "valor": "95,7%"
  },
  {
   "id": "F:lost:Todas:atual",
   "indicador": "Horas perdidas registradas",
   "unidade": "Todas",
   "periodo": "2025-01 a 2025-06",
   "valor": "43.843 h"
  },
  {
   "id": "F:lost:Todas:anterior",
   "indicador": "Horas perdidas registradas",
   "unidade": "Todas",
   "periodo": "2024-01 a 2024-06",
   "valor": "38.050 h"
  }
 ],
 "variacoes": [
  {
   "id": "V:absence:Corporativo",
   "indicador": "Absenteísmo",
   "unidade": "Corporativo",
   "de": "7,1%",
   "para": "8,2%",
   "leitura": "desfavorável",
   "variacao": "+1,1 p.p."
  },
  {
   "id": "V:coverage:Corporativo",
   "indicador": "Cobertura de ausência",
   "unidade": "Corporativo",
   "de": "95,7%",
   "para": "95,4%",
   "leitura": "estável",
   "variacao": "−0,3 p.p."
  },
  {
   "id": "V:lost:Corporativo",
   "indicador": "Horas perdidas registradas",
   "unidade": "Corporativo",
   "de": "6.565 h",
   "para": "7.883 h",
   "leitura": "desfavorável",
   "variacao": "+20,1%"
  },
  {
   "id": "V:absence:Todas",
   "indicador": "Absenteísmo",
   "unidade": "Todas",
   "de": "4,7%",
   "para": "5,4%",
   "leitura": "desfavorável",
   "variacao": "+0,7 p.p."
  },
  {
   "id": "V:coverage:Todas",
   "indicador": "Cobertura de ausência",
   "unidade": "Todas",
   "de": "95,7%",
   "para": "94,5%",
   "leitura": "desfavorável",
   "variacao": "−1,2 p.p."
  },
  {
   "id": "V:lost:Todas",
   "indicador": "Horas perdidas registradas",
   "unidade": "Todas",
   "de": "38.050 h",
   "para": "43.843 h",
   "leitura": "desfavorável",
   "variacao": "+15,2%"
  }
 ],
 "destaques": [
  {
   "id": "D:rank:absence",
   "descricao": "Unidades ordenadas da situação mais desfavorável para a menos desfavorável em Absenteísmo (2025-01 a 2025-06)",
   "ordem": [
    "1ª Corporativo: 8,2%",
    "2ª Serviços: 6,1%",
    "3ª Logística: 5,9%",
    "4ª Engenharia: 5,4%",
    "5ª Montagem: 3,6%"
   ]
  },
  {
   "id": "D:posicao:Corporativo",
   "descricao": "Corporativo ocupa a posição 1 de 5 nesse ordenamento"
  }
 ],
 "associacao": null,
 "ressalvas": [
  {
   "id": "R:ficticio",
   "texto": "Base sintética de uma empresa fictícia; nenhum resultado se refere a organização real."
  },
  {
   "id": "R:cobertura_registro",
   "texto": "Absenteísmo considera apenas horas com registro de ausência; cobertura de 95,4% em Corporativo no período atual. Mudanças de registro alteram a taxa."
  }
 ]
}
```
</details>

## Baseline determinístico

**Principais achados observados** _(fato)_
- Unidades ordenadas da situação mais desfavorável para a menos desfavorável em Absenteísmo (jan–jun/2025): 1ª Corporativo: 8,2%; 2ª Serviços: 6,1%; 3ª Logística: 5,9%; 4ª Engenharia: 5,4%; 5ª Montagem: 3,6%. Corporativo ocupa a posição 1 de 5 nesse ordenamento. `[D:rank:absence, D:posicao:Corporativo, F:absence:Corporativo:atual]`
- Absenteísmo — Corporativo: de 7,1% (jan–jun/2024) para 8,2% (jan–jun/2025), +1,1 p.p., leitura desfavorável. Total da empresa: de 4,7% para 5,4% (+0,7 p.p.). `[V:absence:Corporativo, V:absence:Todas]`
- Horas perdidas registradas — Corporativo: de 6.565 h (jan–jun/2024) para 7.883 h (jan–jun/2025), +20,1%, leitura desfavorável. Total da empresa: de 38.050 h para 43.843 h (+15,2%). `[V:lost:Corporativo, V:lost:Todas]`
- Cobertura de ausência — Corporativo: de 95,7% (jan–jun/2024) para 95,4% (jan–jun/2025), −0,3 p.p., leitura estável. Total da empresa: de 95,7% para 94,5% (−1,2 p.p.). `[V:coverage:Corporativo, V:coverage:Todas]`

**Possíveis implicações operacionais** _(hipótese)_
- Mais horas perdidas reduzem a capacidade disponível em Corporativo e podem pressionar escalas, horas extras e prazos. `[V:absence:Corporativo]`
- O volume maior de horas perdidas registradas em Corporativo pode exigir remanejamento ou horas extras para manter a entrega. `[V:lost:Corporativo]`

**Limitações das evidências** _(fato)_
- Base sintética de uma empresa fictícia; nenhum resultado se refere a organização real. `[R:ficticio]`
- Absenteísmo considera apenas horas com registro de ausência; cobertura de 95,4% em Corporativo no período atual. Mudanças de registro alteram a taxa. `[R:cobertura_registro]`

**Hipóteses que merecem investigação** _(hipótese)_
- O total da empresa variou na mesma direção; fatores comuns a todas as unidades podem responder por parte do movimento em Corporativo. `[V:absence:Corporativo, V:absence:Todas]`
- Mudanças no registro de ponto ou em afastamentos de curta duração podem estar por trás da variação das faltas em Corporativo.
- Afastamentos concentrados em poucas equipes podem responder por parte das horas perdidas em Corporativo.

**Perguntas para a liderança** _(pergunta)_
- As faltas de Corporativo estão concentradas em algumas equipes ou turnos?

**Próximos passos proporcionais às evidências** _(recomendação)_
- Separar as ausências de Corporativo por tipo e duração e conferir a cobertura de registro mês a mês.

**Validador:** aprovado · 0 s

## qwen2.5:3b · semente 11

**Principais achados observados** _(fato)_
- Absenteísmo Corporativo subiu de 7,1% para 8,2%. `[F:absence:Corporativo:atual, F:absence:Corporativo:anterior]`
- Horas perdidas registradas aumentaram em 20,1%. `[F:lost:Corporativo:atual, F:lost:Corporativo:anterior]`

**Possíveis implicações operacionais** _(hipótese)_
- O aumento no absenteísmo pode indicar problemas de gestão ou condições de trabalho. `[F:absence:Corporativo:atual, F:absence:Corporativo:anterior]`
- Mais horas foram perdidas, sugerindo que a cobertura de ausência pode estar comprometida. `[F:lost:Corporativo:atual, F:lost:Corporativo:anterior]`

**Limitações das evidências** _(fato)_
- A variação no absenteísmo pode ser influenciada por mudanças de registro de ausência. `[R:ficticio]`

**Hipóteses que merecem investigação** _(hipótese)_
- A queda na cobertura de ausência pode estar relacionada ao aumento no absenteísmo. `[F:coverage:Corporativo:atual, F:coverage:Corporativo:anterior]`
- Outros departamentos podem estar apresentando problemas semelhantes. `[D:rank:absence]`

**Perguntas para a liderança** _(pergunta)_
- Qual é a relação entre a queda na cobertura de ausência e o aumento no absenteísmo? `[F:coverage:Corporativo:atual, F:coverage:Corporativo:anterior]`
- Qual é a proporção de horas perdidas em relação às horas programadas? `[F:lost:Corporativo:atual, F:coverage:Corporativo:atual]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar a variação na cobertura de ausência e avaliar possíveis causas. `[F:coverage:Corporativo:atual, F:coverage:Corporativo:anterior]`
- Acompanhar as tendências de absenteísmo em outros departamentos. `[D:rank:absence]`

**Validador:** aprovado · 199.2 s

## qwen2.5:1.5b · semente 11

_Saída inválida:_ Unterminated string in JSON at position 3258 (line 64 column 78)
**Validador:** reprovado · 141.8 s
- `esquema` Unterminated string in JSON at position 3258 (line 64 column 78)

## qwen2.5:3b · semente 22

**Principais achados observados** _(fato)_
- Absenteísmo Corporativo subiu de 7,1% para 8,2% no período de 2024-01 a 2025-06. `[F:absence:Corporativo:atual, F:absence:Corporativo:anterior]`
- Cobertura de ausência Corporativo caiu de 95,7% para 95,4% no período de 2024-01 a 2025-06. `[F:coverage:Corporativo:atual, F:coverage:Corporativo:anterior]`

**Possíveis implicações operacionais** _(hipótese)_
- O aumento no absenteísmo pode ser um sinal de problemas de gestão ou condições de trabalho inadequadas. `[F:absence:Corporativo:atual, F:absence:Corporativo:anterior]`
- A queda na cobertura de ausência pode indicar melhor controle da presença dos funcionários. `[F:coverage:Corporativo:atual, F:coverage:Corporativo:anterior]`

**Limitações das evidências** _(fato)_
- A variação no absenteísmo pode ser influenciada por mudanças na cobertura de ausência. `[F:coverage:Corporativo:atual, F:coverage:Corporativo:anterior]`
- A cobertura de ausência é medida apenas com registro de ausência, o que pode não refletir a realidade completa. `[R:ficticio, R:cobertura_registro]`

**Hipóteses que merecem investigação** _(hipótese)_
- A queda na cobertura pode estar relacionada a melhorias na gestão de despesas. `[F:coverage:Corporativo:atual, F:coverage:Corporativo:anterior]`
- O aumento no absenteísmo pode ser causado por fatores externos não relacionados à empresa. `[F:absence:Corporativo:atual, F:absence:Corporativo:anterior]`

**Perguntas para a liderança** _(pergunta)_
- Qual a relação entre a variação no absenteísmo e a cobertura de ausência? `[F:coverage:Corporativo:atual, F:coverage:Corporativo:anterior]`
- Quais fatores podem estar influenciando a variação no absenteísmo? `[F:absence:Corporativo:atual, F:absence:Corporativo:anterior]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar a relação entre a variação no absenteísmo e a cobertura de ausência. `[F:coverage:Corporativo:atual, F:coverage:Corporativo:anterior]`
- Acompanhar a situação do absenteísmo e a cobertura de ausência em futuros períodos. `[F:absence:Corporativo:atual, F:absence:Corporativo:anterior]`
- Conduzir uma pesquisa para entender os fatores que podem estar influenciando a variação no absenteísmo. `[F:absence:Corporativo:atual, F:absence:Corporativo:anterior]`

**Validador:** aprovado · 239.5 s
- auditoria manual · `atribuicao_semantica` subiu de 7,1% para 8,2% no período de 2024-01 a 2025-06 — Funde dois semestres comparados (jan–jun/2024 e jan–jun/2025) em um período contínuo inexistente no contrato.

## qwen2.5:3b · semente 33

**Principais achados observados** _(fato)_
- Absenteísmo Corporativo subiu de 7,1% para 8,2% entre 2024-01 a 2024-06 e 2025-01 a 2025-06. `[F:absence:Corporativo:anterior, F:absence:Corporativo:atual]`
- Cobertura de ausência Corporativo caiu de 95,7% para 95,4% entre 2024-01 a 2024-06 e 2025-01 a 2025-06. `[F:coverage:Corporativo:anterior, F:coverage:Corporativo:atual]`

**Possíveis implicações operacionais** _(hipótese)_
- O aumento no absenteísmo pode indicar problemas de gestão ou condições de trabalho inadequadas. `[F:absence:Corporativo:atual, F:absence:Corporativo:anterior]`
- A queda na cobertura de ausência pode sugerir melhorias na gestão de registros de ausência. `[F:coverage:Corporativo:anterior, F:coverage:Corporativo:atual]`

**Limitações das evidências** _(fato)_
- O absenteísmo considera apenas horas com registro de ausência; a cobertura de 95,4% em Corporativo no período atual pode ser influenciada por mudanças de registro. `[R:ficticio, R:cobertura_registro]`

**Hipóteses que merecem investigação** _(hipótese)_
- O absenteísmo pode estar relacionado a condições de trabalho ou gestão inadequadas. `[F:absence:Corporativo:atual, F:absence:Corporativo:anterior]`
- A queda na cobertura de ausência pode ser resultado de melhorias na gestão de registros. `[F:coverage:Corporativo:anterior, F:coverage:Corporativo:atual]`

**Perguntas para a liderança** _(pergunta)_
- Qual a relação entre o absenteísmo e a cobertura de ausência? `[F:absence:Corporativo:atual, F:coverage:Corporativo:atual]`
- Quais são as principais causas do aumento no absenteísmo? `[F:absence:Corporativo:atual, F:absence:Corporativo:anterior]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar as causas do aumento no absenteísmo e a queda na cobertura de ausência. `[F:absence:Corporativo:atual, F:absence:Corporativo:anterior, F:coverage:Corporativo:atual, F:coverage:Corporativo:anterior]`
- Acompanhar as mudanças de registro de ausência e suas consequências. `[R:ficticio, R:cobertura_registro]`

**Validador:** aprovado · 194.5 s
