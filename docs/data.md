# Dados e catálogo

Lume Circuitos é uma empresa brasileira fictícia de serviços eletroeletrônicos. Começa com 850 vínculos distribuídos entre Montagem, Logística, Serviços, Engenharia e Corporativo. A janela tem 24 fechamentos mensais, de 2024-01 a 2025-12. A semente 20261210 e a rotina Python geram a base em ordem estável.

Pessoas têm jornadas de 60%, 80% ou 100%, famílias Operações, Suporte, Técnica e Gestão, e níveis Inicial, Pleno, Sênior e Liderança. A geração inclui remuneração-base sintética, admissão, saída voluntária e involuntária, mudança de nível, faltas, horas extras e prazo sintético de vagas preenchidas. Contratação é ajustada parcialmente ao quadro-alvo com variação aleatória. Parte da ausência fica sem registro, com degradação concentrada em dois recortes. Demanda tem componente sazonal, tendência e ruído, e há um período de pressão adicional em Logística. O custo do pessoal considera encargos e horas extras. Receita combina volume, preço e mix da unidade. Despesa não pessoal varia ao longo do período.

## Agregados públicos

| Campo | Definição |
| --- | --- |
| month, unit | Chave de unidade-mês em ISO AAAA-MM. |
| opening, headcount, hires | Pessoas na abertura, no fechamento e admitidas no mês. |
| voluntary, involuntary, retained, mobility | Saídas por tipo, pessoas da abertura mantidas e mudanças de nível do mês. |
| fte, managers | Centésimos de FTE contratual no fechamento e contagem de pessoas na família Gestão / nível Liderança. |
| scheduled, covered, lost, overtime | Horas programadas, horas programadas com registro válido, faltas registradas, horas extras. |
| payroll, exitSalary | Despesa com pessoal em BRL e soma do salário-base mensal das saídas voluntárias. |
| filled, vacancyDays | Vagas preenchidas e soma de dias até preenchimento. Cada admissão sintética tem uma vaga preenchida. |
| demand, output | Índice sintético de demanda e unidades equivalentes processadas. A equivalência é didática. |
| revenue, expenses | Receita e despesa operacional em reais nominais sintéticos. |
| segments | Famílias e senioridades do fechamento, com contagem mínima de 15 em cada unidade-mês. |
| seed, months, units | Identificação da versão sintética e domínios válidos de filtros. |

## CSV opcional de verificação

Os campos month, unit e id identificam o vínculo fictício no mês. hired é o mês relativo da admissão e hired_this_month sinaliza admissões do mês. family, seniority, salary e fte descrevem cargo, nível, salário-base e jornada em centésimos. event registra saída voluntária, involuntária ou célula vazia para vínculo ativo ao final. mobility indica mudança de nível. scheduled, lost e overtime são horas, com ausência não registrada representada por célula vazia. payroll representa a despesa do vínculo naquele mês. Gere o CSV fora da pasta do site. Nenhuma tabela publicada contém identificadores de vínculo.

## Indicadores, critérios e unidades

A visão Transparência inclui o catálogo derivado do motor. Períodos são inclusivos. Headcount, FTE e amplitude referem-se ao último fechamento. Turnover e mobilidade dividem eventos acumulados pelo quadro médio; taxas de períodos diferentes têm exposições diferentes e a taxa acumulada pode exceder 100% em contextos de reposição repetida. Retenção usa vínculos da abertura preservados no mesmo mês e pondera os meses pelo quadro de abertura. As medidas de ausência excluem registros ausentes do denominador, com cobertura visível. Horas perdidas somam somente registros preenchidos. Produtividade usa horas disponíveis aproximadas e pode ser enviesada por ausência incompleta.

Receita por FTE usa receita acumulada sobre FTE médio de fechamento; selecione períodos de duração igual ao comparar. A margem soma fluxos antes de dividir. Crescimento mede receita do último mês contra o primeiro, exige dois meses e incorpora sazonalidade. A amplitude é uma aproximação por contagem de lideranças. Tempo de preenchimento inclui apenas vagas preenchidas. O custo de saídas é uma estimativa separada e exclui saídas involuntárias. A base mensal registra valores fictícios observados dentro da simulação da empresa; custos de saídas e sensibilidade econômica resultam de premissas adicionais.
