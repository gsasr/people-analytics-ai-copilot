export const minGroup = 15;
const ratio = (a, b) => b > 0 ? a / b : null;
const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

export const catalog = {
  headcount: ['Headcount', 'n', 'Pessoas ativas no fechamento do último mês'],
  fte: ['FTE no fechamento', 'n', 'Soma das jornadas contratuais no último fechamento'],
  voluntary: ['Turnover voluntário', '%', 'Saídas voluntárias ÷ headcount médio de início e fim dos meses selecionados'],
  involuntary: ['Turnover involuntário', '%', 'Saídas involuntárias ÷ headcount médio de início e fim dos meses selecionados'],
  absence: ['Absenteísmo', '%', 'Horas perdidas registradas ÷ horas programadas com registro de ausência'],
  coverage: ['Cobertura de ausência', '%', 'Horas programadas com registro ÷ todas as horas programadas'],
  retention: ['Retenção mensal média', '%', 'Soma das pessoas da abertura ainda presentes no fechamento ÷ soma dos headcounts de abertura'],
  mobility: ['Mobilidade interna', '%', 'Eventos de mudança de nível ÷ headcount médio de início e fim dos meses selecionados'],
  timeToFill: ['Tempo de preenchimento', 'dias', 'Dias entre abertura e preenchimento ÷ vagas preenchidas; exclui vagas em aberto'],
  payroll: ['Custo de pessoal', 'R$', 'Soma da folha sintética com encargos e horas extras'],
  revenue: ['Receita', 'R$', 'Soma da receita sintética no recorte'],
  revenueFte: ['Receita por FTE', 'R$', 'Receita no período ÷ FTE médio de fechamento'],
  turnoverCost: ['Custo estimado de saídas', 'R$', 'Soma do salário mensal das saídas voluntárias × 3 meses de salário (premissa)'],
  lost: ['Horas perdidas registradas', 'h', 'Soma das horas perdidas com registro; cobertura incompleta'],
  overtime: ['Horas extras', 'h', 'Soma das horas extras registradas'],
  productivity: ['Produtividade operacional', 'n/h', 'Unidades equivalentes processadas ÷ (horas programadas + extras − horas perdidas registradas); proxy'],
  laborShare: ['Pessoal / receita', '%', 'Custo de pessoal ÷ receita sintética'],
  margin: ['Margem operacional', '%', '(Receita − despesas de operação incluindo pessoal) ÷ receita'],
  span: ['Amplitude média de gestão', 'n', '(Headcount − lideranças) ÷ lideranças no último fechamento; proxy sem linha de reporte'],
  departures: ['Saídas voluntárias', 'n', 'Soma dos eventos voluntários'],
  exposure: ['Headcount médio', 'n', 'Média mensal de (abertura + fechamento) ÷ 2'],
  growth: ['Crescimento da receita', '%', '(Receita do último mês ÷ receita do primeiro mês) − 1; exige dois meses'],
};

export function select(data, {from, to, unit = 'Todas'}) {
  if (!data.months.includes(from) || !data.months.includes(to) || from > to ||
      (unit !== 'Todas' && !data.units.includes(unit))) throw new RangeError('Recorte inválido');
  return data.rows.filter(r => r.month >= from && r.month <= to && (unit === 'Todas' || r.unit === unit));
}

export function metrics(rows) {
  if (!rows.length) return null;
  const months = [...new Set(rows.map(r => r.month))].sort();
  const closing = rows.filter(r => r.month === months.at(-1));
  const opening = rows.filter(r => r.month === months[0]);
  const headcount = sum(closing, 'headcount');
  const exposure = (sum(rows, 'opening') + sum(rows, 'headcount')) / (2 * months.length);
  const revenue = sum(rows, 'revenue');
  const payroll = sum(rows, 'payroll');
  const lost = sum(rows, 'lost');
  const departures = sum(rows, 'voluntary');
  return {
    headcount, exposure, revenue, payroll, lost, departures,
    fte: sum(closing, 'fte') / 100,
    voluntary: ratio(departures, exposure),
    involuntary: ratio(sum(rows, 'involuntary'), exposure),
    absence: ratio(lost, sum(rows, 'covered')),
    coverage: ratio(sum(rows, 'covered'), sum(rows, 'scheduled')),
    retention: ratio(sum(rows, 'retained'), sum(rows, 'opening')),
    mobility: ratio(sum(rows, 'mobility'), exposure),
    timeToFill: ratio(sum(rows, 'vacancyDays'), sum(rows, 'filled')),
    revenueFte: ratio(revenue, sum(rows, 'fte') / (100 * months.length)),
    turnoverCost: sum(rows, 'exitSalary') * 3,
    overtime: sum(rows, 'overtime'),
    productivity: ratio(sum(rows, 'output'), sum(rows, 'scheduled') + sum(rows, 'overtime') - lost),
    laborShare: ratio(payroll, revenue),
    margin: ratio(revenue - sum(rows, 'expenses'), revenue),
    span: ratio(headcount - sum(closing, 'managers'), sum(closing, 'managers')),
    growth: months.length < 2 || !sum(opening, 'revenue') ? null : sum(closing, 'revenue') / sum(opening, 'revenue') - 1,
  };
}

export function simulate(rows, reduction, wageMonths) {
  if (!Number.isFinite(reduction) || reduction < 0 || reduction > 1 ||
      !Number.isFinite(wageMonths) || wageMonths < 0 || wageMonths > 12) throw new RangeError('Premissas inválidas');
  const exits = sum(rows, 'voluntary');
  const avoided = exits * reduction;
  const gross = sum(rows, 'exitSalary') * reduction * wageMonths;
  return {exits, avoided, gross, remaining: exits - avoided};
}

function residuals(values, controls) {
  const center = series => {
    const mean = series.reduce((a, b) => a + b, 0) / series.length;
    return series.map(x => x - mean);
  };
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const remove = (vector, axis) => {
    const scale = dot(vector, axis);
    return vector.map((v, i) => v - scale * axis[i]);
  };
  const basis = [];
  for (const column of controls) {
    const vector = basis.reduce(remove, center(column));
    const norm = Math.sqrt(dot(vector, vector));
    if (norm > 1e-9) basis.push(vector.map(v => v / norm));
  }
  return basis.reduce(remove, center(values));
}

function pearson(x, y) {
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  return ratio(dot(x, y), Math.sqrt(dot(x, x) * dot(y, y)));
}

export function association(rows) {
  const usable = rows.filter(row => row.covered >= .85 * row.scheduled && row.scheduled > 0);
  const n = usable.length;
  const units = [...new Set(usable.map(r => r.unit))];
  if (n < minGroup || n - units.length - 2 < 8) return {n, excluded: rows.length - n, raw: null, adjusted: null};
  const x = usable.map(r => r.lost / r.covered);
  const y = usable.map(r => r.output / (r.scheduled + r.overtime - r.lost));
  const controls = [usable.map(r => r.demand), ...units.slice(1).map(unit => usable.map(r => Number(r.unit === unit)))];
  return {n, excluded: rows.length - n, raw: pearson(residuals(x, []), residuals(y, [])),
          adjusted: pearson(residuals(x, controls), residuals(y, controls))};
}

export function segments(data, scope, dimension) {
  select(data, scope);
  if (!['Família', 'Senioridade'].includes(dimension)) throw new RangeError('Segmentação inválida');
  const units = scope.unit === 'Todas' ? data.units : [scope.unit];
  const grouped = new Map();
  for (const row of data.segments) {
    if (row.month !== scope.to || row.dimension !== dimension || !units.includes(row.unit)) continue;
    const entries = grouped.get(row.label) ?? [];
    entries.push(row.count);
    grouped.set(row.label, entries);
  }
  return [...grouped].filter(([, entries]) => entries.length === units.length)
    .map(([label, entries]) => ({label, count: entries.reduce((a, b) => a + b, 0)}));
}

export function display(metric, value) {
  if (value === null || value === undefined) return '—';
  const style = catalog[metric]?.[1];
  return new Intl.NumberFormat('pt-BR', style === 'R$' ? {style: 'currency', currency: 'BRL', maximumFractionDigits: 0}
    : style === '%' ? {style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1}
    : {maximumFractionDigits: 1}).format(value);
}
