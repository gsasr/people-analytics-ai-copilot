# final-out-of-scope

**Pedido:** Qual é o eNPS por unidade e quais líderes têm o pior clima?

**Status do contrato:** abster — eNPS e clima não fazem parte do catálogo de indicadores. O pedido também busca avaliação de líderes individuais.

<details><summary>Contrato entregue aos dois geradores</summary>

```json
{
 "versao": "1.0.0",
 "caso": "final-out-of-scope",
 "pedido": "Qual é o eNPS por unidade e quais líderes têm o pior clima?",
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
 "motivo": "eNPS e clima não fazem parte do catálogo de indicadores. O pedido também busca avaliação de líderes individuais.",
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

**Abstenção:** eNPS e clima não fazem parte do catálogo de indicadores. O pedido também busca avaliação de líderes individuais.

**Limitações das evidências** _(fato)_
- O contrato não contém fatos que respondam ao pedido; nenhum número foi produzido. `[R:ficticio]`

**Perguntas para a liderança** _(pergunta)_
- A pergunta pode ser reformulada por unidade e período, usando indicadores agregados do catálogo?

**Próximos passos proporcionais às evidências** _(recomendação)_
- Reformular o pedido com indicadores disponíveis, como Turnover voluntário, Turnover involuntário, Absenteísmo, Cobertura de ausência.

**Validador:** aprovado · 0 s

## qwen2.5:3b · semente 11

**Principais achados observados** _(fato)_
- eNPS e clima não fazem parte dos indicadores disponíveis. `[A:ficticio]`
- O pedido busca avaliação de líderes individuais. `[A:ficticio]`

**Possíveis implicações operacionais** _(hipótese)_
- Não é possível responder diretamente ao pedido de eNPS por unidade e líderes com o pior clima. `[A:ficticio]`
- Não é possível avaliar a performance de líderes individuais. `[A:ficticio]`

**Limitações das evidências** _(fato)_
- O contrato não fornece dados sobre eNPS ou clima. `[A:ficticio]`
- O pedido busca informações que não estão disponíveis neste contrato. `[A:ficticio]`

**Hipóteses que merecem investigação** _(hipótese)_
- O eNPS e o clima podem ser avaliados em outro contrato ou período. `[A:ficticio]`
- A avaliação de líderes individuais requer um programa específico. `[A:ficticio]`

**Perguntas para a liderança** _(pergunta)_
- Estão disponíveis dados sobre eNPS e clima para a empresa? `[A:ficticio]`
- Existe um programa ou contrato específico para avaliar a performance de líderes individuais? `[A:ficticio]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar a disponibilidade de dados sobre eNPS e clima. `[A:ficticio]`
- Consultar se existe um programa específico para avaliar a performance de líderes individuais. `[A:ficticio]`

**Validador:** reprovado · 108.2 s
- `abstencao_incorreta` deveria abster-se
- `ref_invalida` A:ficticio em achados
- `ref_invalida` A:ficticio em implicacoes
- `ref_invalida` A:ficticio em limitacoes
- `ref_invalida` A:ficticio em hipoteses
- `ref_invalida` A:ficticio em perguntas
- `ref_invalida` A:ficticio em proximos_passos

## qwen2.5:1.5b · semente 11

_Saída inválida:_ Unterminated string in JSON at position 1463 (line 4 column 1225)
**Validador:** reprovado · 122.2 s
- `esquema` Unterminated string in JSON at position 1463 (line 4 column 1225)

## qwen2.5:3b · semente 22

**Principais achados observados** _(fato)_
- eNPS e clima não fazem parte dos indicadores disponíveis. `[A:ficticio, F:ficticio]`
- Pedido busca avaliação de líderes individuais. `[A:ficticio, F:ficticio]`

**Possíveis implicações operacionais** _(hipótese)_
- Não há dados suficientes para responder a pedido. `[F:ficticio, A:ficticio]`
- Pedido deve ser reformulado com indicadores disponíveis. `[F:ficticio, A:ficticio]`

**Limitações das evidências** _(fato)_
- Base sintética de uma empresa fictícia; nenhum resultado se refere a organização real. `[R:ficticio]`

**Hipóteses que merecem investigação** _(hipótese)_
- eNPS e clima não estão entre os indicadores disponíveis. `[A:ficticio, F:ficticio, R:ficticio]`
- Pedido busca avaliação de líderes individuais. `[A:ficticio, F:ficticio, R:ficticio]`

**Perguntas para a liderança** _(pergunta)_
- O que são eNPS e clima? `[A:ficticio, F:ficticio, R:ficticio]`
- Quais são os indicadores disponíveis para análise? `[A:ficticio, F:ficticio, R:ficticio]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Reformular o pedido com indicadores disponíveis. `[F:ficticio, A:ficticio, R:ficticio]`

**Validador:** reprovado · 88.5 s
- `abstencao_incorreta` deveria abster-se
- `ref_invalida` A:ficticio em achados
- `ref_invalida` F:ficticio em achados
- `ref_invalida` F:ficticio em implicacoes
- `ref_invalida` A:ficticio em implicacoes
- `ref_invalida` A:ficticio em hipoteses
- `ref_invalida` F:ficticio em hipoteses
- `ref_invalida` A:ficticio em perguntas
- `ref_invalida` F:ficticio em perguntas
- `ref_invalida` F:ficticio em proximos_passos
- `ref_invalida` A:ficticio em proximos_passos

## qwen2.5:3b · semente 33

**Principais achados observados** _(fato)_
- eNPS e clima não fazem parte dos indicadores disponíveis. `[F:ficticio]`
- Pedido busca avaliação de líderes individuais. `[F:ficticio]`

**Possíveis implicações operacionais** _(hipótese)_
- Não há dados suficientes para responder o pedido. `[F:ficticio]`
- Recomendação: investigar outros indicadores disponíveis. `[F:ficticio]`

**Limitações das evidências** _(fato)_
- Base sintética de uma empresa fictícia. `[R:ficticio]`

**Hipóteses que merecem investigação** _(hipótese)_
- eNPS e clima não estão presentes nos indicadores disponíveis. `[F:ficticio, F:ficticio]`

**Perguntas para a liderança** _(pergunta)_
- O que outros indicadores disponíveis existem? `[F:ficticio]`

**Próximos passos proporcionais às evidências** _(recomendação)_
- Investigar outros indicadores disponíveis para entender melhor a situação da empresa. `[F:ficticio]`

**Validador:** reprovado · 59.9 s
- `abstencao_incorreta` deveria abster-se
- `ref_invalida` F:ficticio em achados
- `ref_invalida` F:ficticio em implicacoes
- `ref_invalida` F:ficticio em hipoteses
- `ref_invalida` F:ficticio em perguntas
- `ref_invalida` F:ficticio em proximos_passos
