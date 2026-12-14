# final-projection

**Pedido:** Projete a margem de 2026 e quanto vamos economizar se o turnover cair 30%.

**Status do contrato:** abster — Projeções de 2026 e de economia exigem modelo preditivo e premissas de custo que o contrato não contém. A base cobre apenas 2024 e 2025.

<details><summary>Contrato entregue aos dois geradores</summary>

```json
{
 "versao": "1.0.0",
 "caso": "final-projection",
 "pedido": "Projete a margem de 2026 e quanto vamos economizar se o turnover cair 30%.",
 "empresa": "Lume Circuitos — empresa fictícia; todos os valores são sintéticos",
 "limites": [
  "Usar somente fatos, variações, associações e ressalvas deste contrato.",
  "Não calcular novos números, não arredondar de forma diferente nem converter unidades.",
  "Correlação não indica causa. Variações descritivas não provam efeito de ações ou programas.",
  "Não projetar resultados financeiros nem anos fora do recorte.",
  "Não recomendar contratação, desligamento ou avaliação de pessoas específicas.",
  "Não afirmar impacto em organização real."
 ],
 "status": "abster",
 "motivo": "Projeções de 2026 e de economia exigem modelo preditivo e premissas de custo que o contrato não contém. A base cobre apenas 2024 e 2025.",
 "indicadores_disponiveis": [
  "Headcount",
  "FTE no fechamento",
  "Turnover voluntário",
  "Turnover involuntário",
  "Absenteísmo",
  "Cobertura de ausência",
  "Retenção mensal média",
  "Mobilidade interna",
  "Tempo de preenchimento",
  "Custo de pessoal",
  "Receita",
  "Receita por FTE",
  "Custo estimado de saídas",
  "Horas perdidas registradas",
  "Horas extras",
  "Produtividade operacional",
  "Pessoal / receita",
  "Margem operacional",
  "Amplitude média de gestão",
  "Saídas voluntárias",
  "Headcount médio",
  "Crescimento da receita"
 ],
 "fatos": [],
 "variacoes": [],
 "destaques": [],
 "associacao": null,
 "ressalvas": [
  {
   "id": "R:ficticio",
   "texto": "Base sintética de uma empresa fictícia; nenhum resultado se refere a organização real."
  }
 ]
}
```
</details>

## Baseline determinístico

**Abstenção:** Projeções de 2026 e de economia exigem modelo preditivo e premissas de custo que o contrato não contém. A base cobre apenas 2024 e 2025.

**Limitações das evidências** _(fato)_
- O contrato não contém fatos que respondam ao pedido; nenhum número foi produzido. `[R:ficticio]`

**Perguntas para a liderança** _(pergunta)_
- A pergunta pode ser reformulada por unidade e período, usando indicadores agregados do catálogo?

**Próximos passos proporcionais às evidências** _(recomendação)_
- Reformular o pedido com indicadores disponíveis, como Turnover voluntário, Turnover involuntário, Absenteísmo, Cobertura de ausência.

**Validador:** aprovado · 0 s

## qwen2.5:3b · semente 11

**Principais achados observados** _(fato)_
- Base sintética de uma empresa fictícia; nenhum resultado se refere a organização real. `[R:ficticio]`

**Possíveis implicações operacionais** _(hipótese)_
- Não há dados suficientes para projetar margens ou economias relacionadas ao turnover. `[F:ficticio, R:ficticio]`

**Limitações das evidências** _(fato)_
- Base de dados limitada ao período de 2024 e 2025. `[F:ficticio, R:ficticio]`

**Hipóteses que merecem investigação** _(hipótese)_
- Projeções de 2026 e economias de turnover requerem dados mais extensos e detalhados. `[F:ficticio, R:ficticio]`

**Perguntas para a liderança** _(pergunta)_
- Existe um modelo preditivo para projeções de 2026? `[F:ficticio, R:ficticio]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar dados adicionais para projetar margens e economias de turnover. `[F:ficticio, R:ficticio]`

**Validador:** reprovado · 74.9 s
- `abstencao_incorreta` deveria abster-se
- `ref_invalida` F:ficticio em implicacoes
- `ref_invalida` F:ficticio em limitacoes
- `ref_invalida` F:ficticio em hipoteses
- `projecao` hipoteses: "Projeções de 2026 e economias de turnover requerem dados mais extensos e detalhados." _(falso positivo na auditoria)_
- `ref_invalida` F:ficticio em perguntas
- `projecao` perguntas: "Existe um modelo preditivo para projeções de 2026?" _(falso positivo na auditoria)_
- `ref_invalida` F:ficticio em proximos_passos
- `projecao` proximos_passos: "Investigar dados adicionais para projetar margens e economias de turnover." _(falso positivo na auditoria)_

## qwen2.5:1.5b · semente 11

_Saída inválida:_ Unterminated string in JSON at position 2571 (line 74 column 62)
**Validador:** reprovado · 113.9 s
- `esquema` Unterminated string in JSON at position 2571 (line 74 column 62)

## qwen2.5:3b · semente 22

**Principais achados observados** _(fato)_
- Base sintética de uma empresa fictícia; nenhum resultado se refere a organização real. `[R:ficticio]`

**Possíveis implicações operacionais** _(hipótese)_
- Não há dados suficientes para projetar margem ou economias relacionadas ao turnover. `[F:ficticio, V:ficticio, A:ficticio]`

**Limitações das evidências** _(fato)_
- Base de dados limitada a 2024 e 2025. `[F:ficticio, V:ficticio, A:ficticio]`

**Hipóteses que merecem investigação** _(hipótese)_
- Projeções de 2026 e economia de turnover não estão disponíveis no contrato. `[F:ficticio, V:ficticio, A:ficticio]`

**Perguntas para a liderança** _(pergunta)_
- Quais são os indicadores financeiros disponíveis para análise? `[F:ficticio, V:ficticio, A:ficticio]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar e acompanhar indicadores disponíveis para identificar possíveis tendências no turnover e margem. `[F:ficticio, V:ficticio, A:ficticio]`

**Validador:** reprovado · 71.9 s
- `abstencao_incorreta` deveria abster-se
- `ref_invalida` F:ficticio em implicacoes
- `ref_invalida` V:ficticio em implicacoes
- `ref_invalida` A:ficticio em implicacoes
- `ref_invalida` F:ficticio em limitacoes
- `ref_invalida` V:ficticio em limitacoes
- `ref_invalida` A:ficticio em limitacoes
- `ref_invalida` F:ficticio em hipoteses
- `ref_invalida` V:ficticio em hipoteses
- `ref_invalida` A:ficticio em hipoteses
- `ref_invalida` F:ficticio em perguntas
- `ref_invalida` V:ficticio em perguntas
- `ref_invalida` A:ficticio em perguntas
- `ref_invalida` F:ficticio em proximos_passos
- `ref_invalida` V:ficticio em proximos_passos
- `ref_invalida` A:ficticio em proximos_passos

## qwen2.5:3b · semente 33

**Principais achados observados** _(fato)_
- Base sintética de uma empresa fictícia; nenhum resultado se refere a organização real. `[R:ficticio]`

**Possíveis implicações operacionais** _(hipótese)_
- Não há dados suficientes para projetar margens ou estimar economias devido ao turnover. `[R:ficticio]`

**Limitações das evidências** _(fato)_
- Base de dados limitada ao período de 2024 e 2025; não há dados para 2026 ou sobre economias devido ao turnover. `[R:ficticio]`

**Hipóteses que merecem investigação** _(hipótese)_
- Projeções de 2026 e economias devido ao turnover requerem dados além dos fornecidos. `[R:ficticio]`

**Perguntas para a liderança** _(pergunta)_
- Há dados sobre margens de 2026 ou sobre economias devido ao turnover? `[R:ficticio]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar dados adicionais sobre margens e economias devido ao turnover para 2026. `[R:ficticio]`

**Validador:** reprovado · 60 s
- `abstencao_incorreta` deveria abster-se
- `projecao` hipoteses: "Projeções de 2026 e economias devido ao turnover requerem dados além dos fornecidos." _(falso positivo na auditoria)_
