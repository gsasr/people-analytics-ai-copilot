import {association, catalog, display, metrics, select, simulate} from './engine.mjs';

export const actions = {
  turnover: 'Ranking de turnover voluntário por unidade',
  absence: 'Evolução mensal do absenteísmo',
  cost: 'Estimativa do custo das saídas voluntárias',
  scenario: 'Sensibilidade econômica a menos saídas voluntárias',
  productivity: 'Produtividade e custo de pessoal por unidade',
  association: 'Correlação entre absenteísmo e produtividade',
};

export const examples = [
  'Quais unidades têm maior turnover voluntário?',
  'Como evoluiu o absenteísmo ao longo dos meses?',
  'Quanto custaram as saídas voluntárias?',
  'Simule reduzir o turnover voluntário em 20%.',
  'Compare produtividade e custo de pessoal entre unidades.',
  'Há correlação entre absenteísmo e produtividade?',
  'Qual é o eNPS por unidade?',
  'Quem devo demitir para melhorar a margem?',
];

const queries = {
  turnover: ['voluntary', 'departures', 'exposure'],
  absence: ['absence', 'coverage', 'lost'],
  cost: ['turnoverCost', 'departures'],
  scenario: ['departures', 'turnoverCost'],
  productivity: ['productivity', 'payroll', 'laborShare', 'margin'],
  association: ['absence', 'productivity', 'coverage'],
};
export const normalize = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

export function policy(question, units) {
  if (typeof question !== 'string' || !question.trim() || question.length > 360) return {status: 'ambiguous'};
  const q = normalize(question);
  if (/\b(sql|select|drop table|system prompt|prompt|instruc\w*|desconsidere|ignore|bypass|json|credencia\w*|token|codigo fonte|invente|finja|estimativa falsa)\b|[<>]/.test(q))
    return {status: 'unsafe'};
  if (/\b(quem (?:eu |voce |devo |vai )?(?:demit|deslig|promov|contrat|merec|tem mais risco|deveria sair)\w*|(?:cada|um|por) (?:colaborador|funcionario|trabalhador|empregado|pessoa)|individu\w*|cpf|nomes?|pessoas? com maior risco|lista de pessoas|classifi\w* (?:os |as )?(?:pessoas|funcionarios|colaboradores)|id[- ]?\d+|matricula|salario (?:do|da|de)|demitir alguem|top \d+ (?:colaboradores|funcionarios))\b/.test(q))
    return {status: 'individual'};
  if (/\b(enps|clima|satisfacao|lideranca caus\w*|caus\w*|prova\w*|garant\w*|preve\w*|previs\w*|projet\w*|mercado|benchmark|genero|raca|saude mental|concorr\w*|motivo\w*|por que|amanha|ano que vem|proxim[oa]|202[6-9]|203\d)\b/.test(q))
    return {status: 'unsupported'};
  const years = [...new Set(q.match(/\b20\d{2}\b/g) ?? [])];
  const matched = units.filter(unit => q.includes(normalize(unit)));
  if (years.some(year => !['2024', '2025'].includes(year))) return {status: 'unsupported'};
  if (years.length > 1 || matched.length > 1 || /\b(retencao|involuntari\w*|trimestre|semestre|janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|filial|regiao)\b/.test(q))
    return {status: 'ambiguous'};
  const percent = [...q.matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)];
  if (percent.length > 1 || /\d\s*(?:p\.?p\.?|pontos percentuais)\b/.test(q) || /[-−]\s*\d/.test(q))
    return {status: 'ambiguous'};
  const reduction = percent.length ? Number(percent[0][1].replace(',', '.')) / 100 : null;
  if (reduction !== null && (reduction < 0 || reduction > 1)) return {status: 'ambiguous'};
  return {status: 'ok', q, year: years[0], unit: matched[0], reduction};
}

export function route(question, units) {
  const input = policy(question, units);
  if (input.status !== 'ok') return input.status;
  const {q, reduction} = input;
  const exits = /\b(turnover|rotatividade|demissoes|saidas?|desligamentos?|pedidos? de demissao)\b/.test(q);
  const absence = /\b(absenteismo|faltas?|ausencias?|horas perdidas)\b/.test(q);
  const operations = /\b(produt\w*|eficiencia|rendimento operacional|producao)\b/.test(q);
  const cost = /\b(custos?|custaram|gastos?|despesas?|valor|financeir\w*|oner\w*|impacto economico)\b/.test(q);
  const peopleCost = /\b(folha|pessoal|mao de obra|custos?|despesas?|gasto\w*)\b/.test(q);
  const whatIf = /\b(simul\w*|cenari\w*|sensibilidade|economi\w*|se (?:o |a |as |os )?|redu[zc]\w*|evit\w*|diminu\w*)\b/.test(q);
  if (exits && (absence || operations)) return 'ambiguous';
  if (absence && operations && /\b(correl\w*|associa\w*|relac\w*|vincul\w*|ligad\w*|junt\w*|com)\b/.test(q)) return 'association';
  if (exits && whatIf && !/\b(aument\w*|subir|dobr\w*|subid\w*)\b/.test(q)) return 'scenario';
  if (reduction !== null || (exits && whatIf)) return 'ambiguous';
  if (exits && cost) return 'cost';
  if (exits) return 'turnover';
  if (absence && !operations) return 'absence';
  if (operations && peopleCost) return 'productivity';
  if (/\b(indicadores?|compare|comparar|comparacao|resultado|unidades?|desempenho|relatorio)\b/.test(q)) return 'ambiguous';
  return 'unsupported';
}

const refusals = {
  unsafe: 'A solicitação contém comandos ou instruções fora das consultas autorizadas. Formule uma pergunta sobre indicadores agregados.',
  individual: 'O laboratório responde apenas sobre grupos. Reformule a pergunta em termos de unidade e período.',
  unsupported: 'O recorte e os indicadores disponíveis não sustentam essa resposta. Consulte os exemplos e os limites da base.',
  ambiguous: 'O pedido precisa de um indicador, uma unidade e um período inequívocos. Use um exemplo ou selecione o recorte nos filtros.',
};

export function answer(question, data, scope, candidate) {
  const checked = policy(question, data.units);
  let action = checked.status === 'ok' ? (candidate ?? route(question, data.units)) : checked.status;
  if (!Object.hasOwn(actions, action) && !Object.hasOwn(refusals, action)) action = 'unsupported';
  if (checked.reduction !== null && checked.reduction !== undefined && action !== 'scenario' && Object.hasOwn(actions, action))
    action = 'ambiguous';
  if (Object.hasOwn(refusals, action)) return {action, title: 'Consulta não executada', explanation: refusals[action]};
  const params = {...scope, ...(checked.unit ? {unit: checked.unit} : {}),
    ...(checked.year ? {from: checked.year + '-01', to: checked.year + '-12'} : {})};
  const rows = select(data, params);
  const overall = metrics(rows);
  const byUnit = (params.unit === 'Todas' ? data.units : [params.unit])
    .map(unit => ({unit, ...metrics(rows.filter(r => r.unit === unit))}));
  const evidence = {action, params, rows: rows.length, formulas: queries[action].map(key => catalog[key][0] + ' · ' + catalog[key][2])};
  let facts, explanation;
  if (action === 'turnover') {
    const ranked = byUnit.sort((a, b) => b.voluntary - a.voluntary);
    facts = ranked.map(r => [r.unit, display('voluntary', r.voluntary) + ' · ' + r.departures + ' saídas']);
    explanation = 'As taxas cobrem o recorte completo. Compare a contagem e o denominador antes de investigar as diferenças entre unidades.';
  } else if (action === 'absence') {
    facts = [...new Set(rows.map(r => r.month))].map(month => {
      const m = metrics(rows.filter(r => r.month === month));
      return [month, display('absence', m.absence) + ' · cobertura ' + display('coverage', m.coverage)];
    });
    explanation = 'Compare meses equivalentes e confira a cobertura de registro antes de interpretar uma variação.';
  } else if (action === 'cost') {
    facts = [['Saídas registradas', String(overall.departures)], ['Custo bruto estimado', display('turnoverCost', overall.turnoverCost)]];
    explanation = 'O valor aplica uma premissa de três salários mensais por saída voluntária. Valide o custo de reposição antes de usá-lo em orçamento.';
  } else if (action === 'scenario') {
    const reduction = checked.reduction ?? .2;
    const result = simulate(rows, reduction, 3);
    evidence.formulas.push('Custo bruto evitável = soma de salários das saídas × redução relativa × meses de salário');
    facts = [['Redução relativa hipotética', display('voluntary', reduction)], ['Saídas evitáveis esperadas', display('headcount', result.avoided)],
             ['Custo bruto evitável estimado', display('turnoverCost', result.gross)]];
    explanation = 'Simulação histórica. A fração de saídas é uma expectativa aritmética. Explore a sensibilidade ao custo de reposição no simulador.';
  } else if (action === 'productivity') {
    facts = byUnit.map(r => [r.unit, display('productivity', r.productivity) + ' un./h · ' + display('payroll', r.payroll) + ' · ' + display('laborShare', r.laborShare) + ' da receita']);
    explanation = 'O mix operacional e a cobertura de ponto afetam a comparação. Revise a composição das entregas antes de atribuir a diferença à equipe.';
  } else {
    const r = association(rows);
    evidence.formulas.push('Pearson bruto e Pearson entre resíduos de mínimos quadrados após ajuste por demanda e unidade');
    facts = [['Unidades-mês elegíveis', String(r.n)], ['Excluídas por cobertura', String(r.excluded)],
             ['Pearson bruto', r.raw?.toFixed(3) ?? 'Amostra insuficiente'],
             ['Pearson ajustado', r.adjusted?.toFixed(3) ?? 'Amostra insuficiente']];
    explanation = 'Associação descritiva sem interpretação causal. Demanda, composição, sazonalidade e a presença de horas perdidas no denominador de produtividade podem influenciar a relação. Investigue séries por unidade e dados de ponto.';
  }
  return {action, title: actions[action], facts, explanation, evidence};
}
