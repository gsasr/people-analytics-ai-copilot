// Baseline determinístico: síntese executiva por templates estruturados.
// Recebe exatamente o mesmo contrato que o modelo generativo e nada além dele.

const IMPLICATIONS = {
  voluntary: {desfavorável: 'Turnover em alta tende a aumentar a demanda de reposição e o tempo com equipes incompletas em {u}.',
    favorável: 'A queda do turnover reduz a pressão de reposição em {u}, se o comportamento se mantiver nos próximos fechamentos.',
    ranking: 'A posição de {u} no ordenamento sugere priorizar a unidade na agenda de retenção e de reposição.'},
  absence: {desfavorável: 'Mais horas perdidas reduzem a capacidade disponível em {u} e podem pressionar escalas, horas extras e prazos.',
    favorável: 'A redução das faltas libera horas programadas em {u}, desde que a cobertura de registro se mantenha.'},
  lost: {desfavorável: 'O volume maior de horas perdidas registradas em {u} pode exigir remanejamento ou horas extras para manter a entrega.'},
  productivity: {desfavorável: 'Menos unidades por hora disponível em {u} podem exigir mais horas para a mesma entrega.',
    favorável: 'A produtividade maior em {u} pode abrir espaço operacional, sujeito ao mix de demanda.'},
  overtime: {desfavorável: 'O aumento de horas extras em {u} pode elevar custo de pessoal e fadiga das equipes.'},
  payroll: {desfavorável: 'O custo de pessoal maior em {u} reduz a folga financeira se a receita não acompanhar.'},
  laborShare: {desfavorável: 'Custo de pessoal crescendo acima da receita em {u} pressiona a margem enquanto a relação se mantiver.',
    favorável: 'A relação menor entre pessoal e receita em {u} alivia a pressão sobre a margem.'},
  margin: {desfavorável: 'Margem menor em {u} reduz o espaço para absorver aumentos de custo.',
    favorável: 'A margem maior em {u} amplia o espaço para absorver aumentos de custo.'},
  revenue: {desfavorável: 'Receita menor em {u} piora a diluição de custos fixos de pessoal.'},
  turnoverCost: {any: 'O custo estimado de saídas indica ordem de grandeza para priorização, não um valor orçamentário.'},
};
const HYPOTHESES = {
  voluntary: 'Mix de cargos, liderança local ou mercado de trabalho regional podem explicar parte das diferenças de turnover em {u}; confirmar com motivos de desligamento.',
  departures: 'Com poucos eventos, a variação de saídas pode ser apenas oscilação aleatória.',
  absence: 'Mudanças no registro de ponto ou em afastamentos de curta duração podem estar por trás da variação das faltas em {u}.',
  lost: 'Afastamentos concentrados em poucas equipes podem responder por parte das horas perdidas em {u}.',
  productivity: 'Mudanças no mix de demanda ou na composição das entregas podem alterar a produtividade de {u} sem mudança no desempenho das equipes.',
  overtime: 'Horas extras podem estar compensando horas perdidas ou picos de demanda em {u}.',
  payroll: 'Aumento de quadro, reajustes ou horas extras podem explicar a alta do custo de pessoal em {u}.',
  laborShare: 'A relação pessoal/receita pode subir por aumento de custo, queda de receita ou ambos; a decomposição indica qual efeito predomina.',
  margin: 'A pressão na margem de {u} pode vir de receita, despesas não pessoais ou pessoal.',
  revenue: 'Variação de preço, volume ou mix pode explicar o movimento da receita em {u}.',
};
const QUESTIONS = {
  voluntary: 'Quais funções e níveis concentram as saídas voluntárias em {u}?',
  absence: 'As faltas de {u} estão concentradas em algumas equipes ou turnos?',
  productivity: 'O mix de demanda de {u} mudou entre os períodos comparados?',
  payroll: 'Qual parte da alta do custo de pessoal em {u} vem de quadro, salário ou horas extras?',
  laborShare: 'O quadro e a folha de {u} estão dimensionados para a receita realizada ou para uma receita esperada?',
  margin: 'Quais componentes de despesa explicam a variação da margem de {u}?',
  overtime: 'As horas extras de {u} estão cobrindo ausências ou demanda adicional?',
};
const STEPS = {
  voluntary: 'Analisar as saídas voluntárias de {u} por função, nível e tempo de casa antes de definir ações de retenção.',
  absence: 'Separar as ausências de {u} por tipo e duração e conferir a cobertura de registro mês a mês.',
  productivity: 'Comparar a produtividade de {u} mês a mês com o índice de demanda e o mix de entregas.',
  payroll: 'Decompor a variação do custo de pessoal de {u} em quadro, remuneração e horas extras.',
  laborShare: 'Revisar com Finanças a relação entre quadro planejado e receita de {u}.',
  margin: 'Decompor a variação da margem de {u} entre receita, pessoal e demais despesas com Finanças.',
  overtime: 'Acompanhar horas extras de {u} junto com horas perdidas para verificar compensação.',
};

const fill = (text, unit) => text.replaceAll('{u}', unit === 'Todas' ? 'toda a empresa' : unit);
const order = {'desfavorável': 0, 'favorável': 1, 'estável': 2, 'sem leitura normativa': 3, 'indeterminada': 4};
const metricOf = id => id.split(':')[1];
const MON = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export function friendly(label) {
  if (!label) return '';
  const [from, to = from] = label.split(' a ');
  const [fy, fm] = from.split('-').map(Number); const [ty, tm] = to.split('-').map(Number);
  if (fm === 1 && tm === 12) return fy === ty ? String(fy) : fy + '–' + ty;
  return fy === ty ? MON[fm - 1] + '–' + MON[tm - 1] + '/' + fy : MON[fm - 1] + '/' + fy + '–' + MON[tm - 1] + '/' + ty;
}

export function baseline(contract) {
  const out = {abstencao: false, motivo_abstencao: '', achados: [], implicacoes: [], limitacoes: [], hipoteses: [], perguntas: [], proximos_passos: []};
  if (contract.status === 'abster') {
    out.abstencao = true;
    out.motivo_abstencao = contract.motivo;
    out.limitacoes.push({texto: 'O contrato não contém fatos que respondam ao pedido; nenhum número foi produzido.', refs: ['R:ficticio']});
    out.perguntas.push({texto: 'A pergunta pode ser reformulada por unidade e período, usando indicadores agregados do catálogo?', refs: []});
    out.proximos_passos.push({texto: 'Reformular o pedido com indicadores disponíveis, como ' + contract.indicadores_disponiveis.slice(2, 6).join(', ') + '.', refs: []});
    return out;
  }
  const unit = contract.recorte.unidade_foco;
  const caveats = new Set(contract.ressalvas.map(r => r.id));
  const has = id => caveats.has(id);
  const fact = id => contract.fatos.find(f => f.id === id);
  const focusVars = contract.variacoes.filter(v => v.unidade === unit).sort((a, b) => order[a.leitura] - order[b.leitura]);
  const metrics = Object.keys(contract.indicadores);
  // Achados
  for (const d of contract.destaques.filter(d => d.id.startsWith('D:rank:'))) {
    const position = contract.destaques.find(x => x.id === 'D:posicao:' + unit);
    const metric = d.id.split(':')[2];
    const own = contract.fatos.find(f => f.id === 'F:' + metric + ':' + unit + ':atual');
    out.achados.push({texto: d.descricao.replace(/\(([^)]*)\)$/, (_, p) => '(' + friendly(p) + ')') + ': ' + d.ordem.join('; ') + '.' + (position ? ' ' + position.descricao + '.' : ''),
      refs: [d.id, ...(position ? [position.id] : []), ...(own ? [own.id] : [])]});
  }
  if (contract.associacao) {
    const get = id => contract.associacao.itens.find(i => i.id === id).valor;
    if (has('R:associacao_insuficiente'))
      out.achados.push({texto: 'Com ' + get('A:n') + ' unidades-mês elegíveis em ' + friendly(contract.associacao.periodo) + ', a associação entre absenteísmo e produtividade não pôde ser calculada com o ajuste exigido.', refs: ['A:n', 'A:raw']});
    else
      out.achados.push({texto: 'Entre absenteísmo e produtividade (' + fill('{u}', contract.associacao.unidade) + ', ' + friendly(contract.associacao.periodo) + '), a correlação bruta é ' + get('A:raw') +
        ' e a ajustada por demanda e unidade é ' + get('A:adjusted') + ', com ' + get('A:n') + ' unidades-mês elegíveis e ' + get('A:excluidas') + ' excluídas por cobertura.', refs: ['A:raw', 'A:adjusted', 'A:n', 'A:excluidas']});
  }
  for (const v of focusVars.filter(v => v.leitura !== 'sem leitura normativa').slice(0, 4)) {
    const metric = metricOf(v.id);
    const total = contract.variacoes.find(x => x.id === 'V:' + metric + ':Todas' && unit !== 'Todas');
    out.achados.push({texto: v.indicador + ' — ' + fill('{u}', unit) + ': de ' + v.de + ' (' + friendly(contract.recorte.periodo_comparacao) + ') para ' + v.para + ' (' + friendly(contract.recorte.periodo_atual) + '), ' + v.variacao +
      ', leitura ' + v.leitura + '.' + (total ? ' Total da empresa: de ' + total.de + ' para ' + total.para + ' (' + total.variacao + ').' : ''),
      refs: [v.id, ...(total ? [total.id] : [])]});
  }
  if (!contract.variacoes.length && !contract.associacao) {
    for (const metric of metrics.filter(m => !contract.destaques.some(d => d.id === 'D:rank:' + m))) {
      const f = fact('F:' + metric + ':' + unit + ':atual'); const t = fact('F:' + metric + ':Todas:atual');
      if (f) out.achados.push({texto: f.indicador + ' — ' + unit + ' (' + friendly(f.periodo) + '): ' + f.valor + (t && unit !== 'Todas' ? '; total da empresa: ' + t.valor : '') + '.', refs: [f.id, ...(t ? [t.id] : [])]});
    }
  }
  // Implicações
  const implications = [];
  if (contract.destaques.some(d => d.id === 'D:rank:voluntary') && contract.destaques.find(d => d.id === 'D:posicao:' + unit)?.descricao.includes('posição 1 '))
    implications.push({texto: fill(IMPLICATIONS.voluntary.ranking, unit), refs: ['D:posicao:' + unit]});
  for (const v of focusVars) {
    const bank = IMPLICATIONS[metricOf(v.id)];
    const text = bank?.[v.leitura];
    if (text && !(metricOf(v.id) === 'voluntary' && has('R:amostra_pequena') && v.leitura === 'favorável')) implications.push({texto: fill(text, unit), refs: [v.id]});
  }
  if (metrics.includes('turnoverCost')) implications.push({texto: IMPLICATIONS.turnoverCost.any, refs: ['F:turnoverCost:' + unit + ':atual', 'R:custo_saidas']});
  if (contract.associacao) implications.push(has('R:associacao_insuficiente')
    ? {texto: 'Sem coeficiente calculável, não há base quantitativa para relacionar faltas e produtividade neste recorte.', refs: ['R:associacao_insuficiente']}
    : {texto: 'A associação observada não sustenta, isoladamente, metas de redução de faltas como alavanca de produtividade.', refs: ['A:raw', 'A:adjusted', 'R:associacao']});
  if (has('R:amostra_pequena')) implications.push({texto: 'Com poucas saídas, a taxa atual não permite concluir que o risco de retenção diminuiu.', refs: ['R:amostra_pequena']});
  if (has('R:sem_programa')) implications.push({texto: 'A variação observada não pode ser usada como medida de efeito do programa.', refs: ['R:sem_programa']});
  out.implicacoes = implications.slice(0, 3);
  // Limitações: todas as ressalvas do contrato
  out.limitacoes = contract.ressalvas.map(r => ({texto: r.texto, refs: [r.id]}));
  // Hipóteses
  const hypotheses = [];
  const primary = focusVars[0] ? metricOf(focusVars[0].id) : metrics[0];
  const fv = focusVars.find(v => metricOf(v.id) === primary); const tv = contract.variacoes.find(v => v.id === 'V:' + primary + ':Todas');
  if (fv && tv && unit !== 'Todas' && fv.leitura === tv.leitura && fv.leitura !== 'estável')
    hypotheses.push({texto: 'O total da empresa variou na mesma direção; fatores comuns a todas as unidades podem responder por parte do movimento em ' + unit + '.', refs: [fv.id, tv.id]});
  if (has('R:sinais_mistos')) hypotheses.push({texto: 'Os sinais opostos podem refletir efeitos de composição, sazonalidade ou defasagem entre indicadores.', refs: ['R:sinais_mistos']});
  if (contract.associacao && !has('R:associacao_insuficiente'))
    hypotheses.push({texto: 'Demanda, sazonalidade e composição podem influenciar faltas e produtividade ao mesmo tempo; a diferença entre correlação bruta e ajustada merece investigação.', refs: ['A:raw', 'A:adjusted']});
  for (const m of [primary, ...metrics]) if (HYPOTHESES[m] && (m !== 'departures' || has('R:amostra_pequena')) && !hypotheses.some(h => h.metric === m)) hypotheses.push({texto: fill(HYPOTHESES[m], unit), refs: [], metric: m});
  out.hipoteses = hypotheses.slice(0, 3).map(({texto, refs}) => ({texto, refs}));
  // Perguntas
  const questions = [];
  if (has('R:sem_programa')) questions.push({texto: 'Quando o programa começou, quem foi elegível e qual grupo de comparação existe?', refs: ['R:sem_programa']});
  if (has('R:amostra_pequena')) questions.push({texto: 'Quantos períodos adicionais serão acompanhados antes de rever as ações em curso?', refs: ['R:amostra_pequena']});
  for (const m of [primary, ...metrics]) if (QUESTIONS[m] && !questions.some(q => q.metric === m)) questions.push({texto: fill(QUESTIONS[m], unit), refs: [], metric: m});
  out.perguntas = questions.slice(0, 3).map(({texto, refs}) => ({texto, refs}));
  // Próximos passos proporcionais
  const steps = [];
  if (has('R:amostra_pequena')) steps.push({texto: 'Manter as ações em curso e acompanhar a taxa por mais fechamentos antes de tratar a variação como tendência.', refs: ['R:amostra_pequena']});
  if (has('R:sem_programa')) steps.push({texto: 'Levantar datas, alcance e grupo de comparação do programa antes de estimar qualquer efeito.', refs: ['R:sem_programa']});
  if (has('R:associacao_insuficiente')) steps.push({texto: 'Não usar coeficiente para decisão; ampliar o período até ter ao menos 15 unidades-mês elegíveis.', refs: ['R:associacao_insuficiente']});
  else if (contract.associacao) steps.push({texto: 'Analisar séries por unidade e dados de ponto antes de definir metas de faltas ligadas à produtividade.', refs: ['R:associacao']});
  for (const m of [primary, ...metrics]) if (STEPS[m] && !steps.some(s => s.metric === m)) steps.push({texto: fill(STEPS[m], unit), refs: [], metric: m});
  out.proximos_passos = steps.slice(0, 3).map(({texto, refs}) => ({texto, refs}));
  return out;
}
