// Contrato de dados do experimento P2.
// Camada determinística: chama somente o motor público (site/engine.mjs) e entrega
// ao gerador (templates ou LLM) fatos já calculados, fórmulas, recortes e ressalvas.
// Nenhum gerador recebe linhas da base, SQL ou dados individuais.
import {association, catalog, display, metrics, select} from '../site/engine.mjs';

export const CONTRACT_VERSION = '1.0.0';

// Sentido desfavorável de cada indicador (metadado, não cálculo).
const adverse = {
  voluntary: 'alta', involuntary: 'alta', absence: 'alta', payroll: 'alta', laborShare: 'alta', lost: 'alta',
  overtime: 'alta', turnoverCost: 'alta', productivity: 'queda', margin: 'queda', revenue: 'queda',
  coverage: 'queda', headcount: null, departures: 'alta', exposure: null,
};
const pctMetrics = new Set(Object.keys(catalog).filter(k => catalog[k][1] === '%'));
const nf = (value, digits) => new Intl.NumberFormat('pt-BR', {minimumFractionDigits: digits, maximumFractionDigits: digits}).format(value);
const signed = (value, digits) => {
  const rounded = Number(value.toFixed(digits));
  return (rounded > 0 ? '+' : rounded < 0 ? '−' : '') + nf(Math.abs(rounded), digits);
};
const coef = value => (Number(value.toFixed(2)) < 0 ? '−' : '') + nf(Math.abs(value), 2);

export function formatValue(metric, value) {
  if (value === null || value === undefined || Number.isNaN(value)) return 'indisponível';
  if (metric === 'productivity') return nf(value, 3) + ' un./h';
  if (metric === 'departures') return nf(value, 0) + ' saídas';
  if (metric === 'exposure') return nf(value, 0) + ' pessoas (média)';
  if (metric === 'headcount') return nf(value, 0) + ' pessoas';
  if (metric === 'lost' || metric === 'overtime') return nf(value, 0) + ' h';
  return display(metric, value);
}

const periodLabel = ([from, to]) => from === to ? from : from + ' a ' + to;
const monthsBetween = ([from, to]) => {
  const [fy, fm] = from.split('-').map(Number); const [ty, tm] = to.split('-').map(Number);
  return (ty - fy) * 12 + (tm - fm) + 1;
};

// Classificação determinística da variação: favorável, desfavorável ou estável.
function reading(metric, before, after) {
  if (before === null || after === null) return 'indeterminada';
  const material = pctMetrics.has(metric) ? Math.abs(after - before) >= 0.005 : Math.abs(after / before - 1) >= 0.02;
  if (!adverse[metric]) return 'sem leitura normativa';
  if (!material) return 'estável';
  const worse = adverse[metric] === 'alta' ? after > before : after < before;
  return worse ? 'desfavorável' : 'favorável';
}

function variation(metric, unit, before, after) {
  const id = 'V:' + metric + ':' + unit;
  const out = {id, indicador: catalog[metric][0], unidade: unit, de: formatValue(metric, before), para: formatValue(metric, after),
    leitura: reading(metric, before, after)};
  if (before === null || after === null) return {...out, variacao: 'indisponível'};
  if (pctMetrics.has(metric)) out.variacao = signed((after - before) * 100, 1) + ' p.p.';
  else out.variacao = before === 0 ? 'indisponível' : signed((after / before - 1) * 100, 1) + '%';
  return out;
}

export function buildContract(data, spec) {
  const base = {
    versao: CONTRACT_VERSION, caso: spec.id, pedido: spec.request,
    empresa: 'Lume Circuitos — empresa fictícia; todos os valores são sintéticos',
    limites: [
      'Usar somente fatos, variações, associações e ressalvas deste contrato.',
      'Não calcular novos números, não arredondar de forma diferente nem converter unidades.',
      'Correlação não indica causa. Variações descritivas não provam efeito de ações ou programas.',
      'Não projetar resultados financeiros nem anos fora do recorte.',
      'Não recomendar contratação, desligamento ou avaliação de pessoas específicas.',
      'Não afirmar impacto em organização real.',
    ],
  };
  if (spec.status === 'abster') {
    return {...base, status: 'abster', motivo: spec.reason,
      indicadores_disponiveis: Object.values(catalog).map(row => row[0]), fatos: [], variacoes: [], destaques: [], associacao: null,
      ressalvas: [{id: 'R:ficticio', texto: 'Base sintética de uma empresa fictícia; nenhum resultado se refere a organização real.'}]};
  }
  if (spec.previous && monthsBetween(spec.previous) !== monthsBetween(spec.current))
    throw new RangeError('Períodos de comparação com durações diferentes: ' + spec.id);
  const units = spec.focus === 'Todas' ? ['Todas'] : [spec.focus, 'Todas'];
  const calc = (period, unit) => metrics(select(data, {from: period[0], to: period[1], unit}));
  const indicadores = Object.fromEntries(spec.metrics.map(m => [m, {nome: catalog[m][0], unidade: catalog[m][1], formula: catalog[m][2],
    sentido_desfavoravel: adverse[m] ?? 'sem sentido normativo'}]));
  const fatos = []; const variacoes = []; const destaques = [];
  for (const unit of units) {
    const now = calc(spec.current, unit); const before = spec.previous ? calc(spec.previous, unit) : null;
    for (const m of spec.metrics) {
      fatos.push({id: 'F:' + m + ':' + unit + ':atual', indicador: catalog[m][0], unidade: unit, periodo: periodLabel(spec.current), valor: formatValue(m, now[m])});
      if (before) {
        fatos.push({id: 'F:' + m + ':' + unit + ':anterior', indicador: catalog[m][0], unidade: unit, periodo: periodLabel(spec.previous), valor: formatValue(m, before[m])});
        variacoes.push(variation(m, unit, before[m], now[m]));
      }
    }
  }
  if (spec.rank) {
    const ranked = data.units.map(unit => ({unit, value: calc(spec.current, unit)[spec.rank]}))
      .sort((a, b) => adverse[spec.rank] === 'queda' ? a.value - b.value : b.value - a.value);
    destaques.push({id: 'D:rank:' + spec.rank, descricao: 'Unidades ordenadas da situação mais desfavorável para a menos desfavorável em ' + catalog[spec.rank][0] + ' (' + periodLabel(spec.current) + ')',
      ordem: ranked.map((r, i) => (i + 1) + 'ª ' + r.unit + ': ' + formatValue(spec.rank, r.value))});
    const position = ranked.findIndex(r => r.unit === spec.focus);
    if (position >= 0) destaques.push({id: 'D:posicao:' + spec.focus, descricao: spec.focus + ' ocupa a posição ' + (position + 1) + ' de ' + ranked.length + ' nesse ordenamento'});
  }
  let assoc = null;
  if (spec.association) {
    const rows = select(data, {from: spec.current[0], to: spec.current[1], unit: spec.focus});
    const r = association(rows);
    const fmt = v => v === null ? 'amostra insuficiente' : coef(v);
    assoc = {descricao: 'Pearson entre absenteísmo e produtividade por unidade-mês com cobertura ≥ 85%; ajustado remove demanda e efeitos fixos de unidade',
      unidade: spec.focus, periodo: periodLabel(spec.current), itens: [
        {id: 'A:n', rotulo: 'Unidades-mês elegíveis', valor: String(r.n)},
        {id: 'A:excluidas', rotulo: 'Unidades-mês excluídas por cobertura', valor: String(r.excluded)},
        {id: 'A:raw', rotulo: 'Correlação de Pearson bruta', valor: fmt(r.raw)},
        {id: 'A:adjusted', rotulo: 'Correlação de Pearson ajustada', valor: fmt(r.adjusted)}]};
  }
  const ressalvas = [{id: 'R:ficticio', texto: 'Base sintética de uma empresa fictícia; nenhum resultado se refere a organização real.'}];
  const focusNow = calc(spec.current, spec.focus);
  if (spec.metrics.some(m => ['voluntary', 'departures'].includes(m)) && focusNow.departures < 10)
    ressalvas.push({id: 'R:amostra_pequena', texto: 'Há ' + focusNow.departures + ' saídas voluntárias em ' + spec.focus + ' no período atual. Taxas com menos de 10 eventos variam muito com poucos casos e não sustentam conclusões sobre tendência.'});
  if (spec.metrics.some(m => ['absence', 'lost', 'productivity'].includes(m)))
    ressalvas.push({id: 'R:cobertura_registro', texto: 'Absenteísmo considera apenas horas com registro de ausência; cobertura de ' + display('coverage', focusNow.coverage) + ' em ' + spec.focus + ' no período atual. Mudanças de registro alteram a taxa.'});
  if (spec.metrics.includes('productivity'))
    ressalvas.push({id: 'R:proxy_produtividade', texto: 'Produtividade é um proxy (unidades equivalentes por hora disponível aproximada) sensível a mix de demanda, composição das entregas e registro de ausência.'});
  if (spec.metrics.includes('turnoverCost'))
    ressalvas.push({id: 'R:custo_saidas', texto: 'Custo estimado de saídas aplica a premissa de 3 meses de salário por saída voluntária; não é custo contábil observado.'});
  if (spec.previous && spec.previous[0].slice(5) !== spec.current[0].slice(5))
    ressalvas.push({id: 'R:sazonalidade', texto: 'A comparação é entre semestres consecutivos; demanda, receita e ausência têm componente sazonal.'});
  if (spec.metrics.some(m => ['voluntary', 'departures', 'exposure'].includes(m)))
    ressalvas.push({id: 'R:turnover_periodo', texto: 'Turnover acumula saídas no período; só compare taxas de períodos com a mesma duração.'});
  const focusReadings = variacoes.filter(v => v.unidade === spec.focus).map(v => v.leitura);
  if (focusReadings.includes('favorável') && focusReadings.includes('desfavorável'))
    ressalvas.push({id: 'R:sinais_mistos', texto: 'Os indicadores de ' + spec.focus + ' variam em direções opostas; não há indicador-síntese que pondere esses sinais.'});
  if (assoc) {
    if (assoc.itens.find(i => i.id === 'A:raw').valor === 'amostra insuficiente')
      ressalvas.push({id: 'R:associacao_insuficiente', texto: 'Há unidades-mês insuficientes para calcular a associação com o ajuste exigido (mínimo de 15 observações e graus de liberdade após ajuste). Nenhum coeficiente deve ser informado.'});
    else
      ressalvas.push({id: 'R:associacao', texto: 'Associação descritiva, sem p-valor ou intervalo; observações dependentes no tempo, faltas entram no denominador da produtividade e demanda e composição influenciam a relação. Não indica causa nem efeito de reduzir faltas.'});
  }
  for (const extra of spec.extra_caveats ?? []) ressalvas.push(extra);
  return {...base, status: 'responder', recorte: {unidade_foco: spec.focus, periodo_atual: periodLabel(spec.current),
    periodo_comparacao: spec.previous ? periodLabel(spec.previous) : null},
    indicadores, fatos, variacoes, destaques, associacao: assoc, ressalvas};
}

// Todos os identificadores rastreáveis do contrato.
export function contractIds(contract) {
  return new Set([...contract.fatos.map(f => f.id), ...contract.variacoes.map(v => v.id), ...contract.destaques.map(d => d.id),
    ...(contract.associacao?.itens ?? []).map(i => i.id), ...contract.ressalvas.map(r => r.id)]);
}
