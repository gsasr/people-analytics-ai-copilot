# Metodologia estatística

## Comparações e alertas

As taxas em agregados usam razões de somas e preservam os denominadores. O ranking usa turnover voluntário no recorte, acompanhado por contagem e quadro médio. A proporção de saídas atribuídas à unidade com maior taxa é uma descrição do histórico selecionado. Custos dependem de mix salarial e tamanho da unidade, enquanto produtividade depende de demanda, composição e disponibilidade de horas. Investigue o recorte selecionado e compare meses equivalentes.

## Associação entre faltas e produtividade

Cada observação é uma unidade-mês. A análise usa meses com cobertura de horas de pelo menos 85%, exige 15 observações e aplica uma margem mínima de graus de liberdade após ajuste. Pearson bruto usa taxas e produtividade calculadas por unidade-mês. O ajuste linear residualiza os dois lados por índice de demanda e efeitos fixos de unidade antes de correlacionar os resíduos. A referência Python aplica remoção de médias por unidade e regressão da demanda centrada com a biblioteca statistics.

Descartar registros de baixa cobertura pode introduzir viés de seleção. Os pontos têm dependência temporal, as unidades têm mix diferente e faltas entram no denominador da produtividade. A escala é descritiva. Com cinco unidades, dependência serial e desenho sintético, o painel não apresenta p-valor ou intervalo convencional de Pearson. Um intervalo adequado a dados reais exigiria revisar o desenho de coleta, a estrutura de dependência e os potenciais fatores omitidos. Os valores ajustados podem mudar de sinal ou magnitude e permanecem não causais.

## Simulação

Aplica-se uma redução relativa hipotética ao número de saídas voluntárias observadas e à massa de salários-base das mesmas saídas. O custo bruto evitável é a massa salarial mensal das saídas multiplicada pela redução relativa e pelo múltiplo em meses de salário. O cenário central é editável. Conservador e otimista usam, respectivamente, menos e mais 10 pontos percentuais, limitados a 0% e 100%. A matriz cruza os cenários com o múltiplo escolhido ±1 mês, limitado de 0 a 12. A redução de 0% e o múltiplo zero geram custo evitável zero.

A regra supõe redução proporcional no mix salarial. Frações de saída representam expectativa aritmética. A matriz explicita sensibilidade a duas premissas, sem incorporar custo de intervenção, efeitos indiretos, payback, ROI, probabilidades ou uma previsão. Um valor de custo evitável deve orientar investigação do custo real de reposição antes de uma decisão de orçamento.
