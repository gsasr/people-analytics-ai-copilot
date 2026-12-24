import {catalog, display, metrics, segments, select, simulate} from './engine.mjs';
import {answer, examples} from './copilot.mjs';

const $ = id => document.getElementById(id);
const create = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};

function table(headers, rows) {
  const node = create('table');
  const head = node.createTHead().insertRow();
  headers.forEach(label => {
    const cell = create('th', label);
    cell.scope = 'col';
    head.append(cell);
  });
  const body = node.createTBody();
  for (const [label, ...values] of rows) {
    const row = body.insertRow();
    const cell = create('th', label);
    cell.scope = 'row';
    row.append(cell);
    values.forEach(value => row.insertCell().textContent = value);
  }
  return node;
}

function options(id, entries, selected) {
  $(id).replaceChildren(...entries.map(([value, label]) => new Option(label, value, false, value === selected)));
}

function openSection() {
  const links = [...document.querySelectorAll('.nav a')];
  const active = links.find(link => link.hash === location.hash) ?? links[0];
  for (const link of links) {
    $(link.hash.slice(1)).hidden = link !== active;
    if (link === active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

const scope = () => ({from: $('from').value, to: $('to').value, unit: $('unit').value});
let data, trend = [], lastQuestion;

function drawChart() {
  const canvas = $('chart');
  const {width, height} = canvas.getBoundingClientRect();
  if (!width || !height || !trend.length) return;
  const scale = window.devicePixelRatio || 1;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  const key = $('trend-key').value;
  const left = width > 440 ? 86 : 72;
  const bottom = height - 23;
  const top = 12;
  const good = trend.map(x => x.value).filter(Number.isFinite);
  if (!good.length) {
    ctx.fillStyle = '#516579';
    ctx.fillText('Sem dados no recorte', 12, 28);
    return;
  }
  const min = Math.min(...good);
  const max = Math.max(...good);
  const span = max - min || Math.max(Math.abs(max) * .15, .01);
  const low = min - span * .13;
  const high = max + span * .13;
  const x = i => left + (width - left - 17) * i / Math.max(1, trend.length - 1);
  const y = value => bottom - (value - low) / (high - low) * (bottom - top);
  ctx.font = '11px Segoe UI, sans-serif';
  ctx.fillStyle = '#516579';
  ctx.strokeStyle = '#e2eaed';
  for (let step = 0; step < 5; step++) {
    const value = low + (high - low) * step / 4;
    const yy = y(value);
    ctx.beginPath();
    ctx.moveTo(left, yy);
    ctx.lineTo(width - 7, yy);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(display(key, value), left - 8, yy + 4);
  }
  const tickStep = Math.ceil(trend.length / (width > 480 ? 7 : 3));
  ctx.textAlign = 'center';
  trend.forEach(({month}, i) => {
    if (i % tickStep === 0) ctx.fillText(month.slice(5) + '/' + month.slice(2, 4), Math.min(x(i), width - 23), height - 5);
  });
  ctx.beginPath();
  ctx.strokeStyle = '#177c6d';
  ctx.lineWidth = 2.5;
  let connected = false;
  trend.forEach(({value}, i) => {
    if (value === null) { connected = false; return; }
    if (connected) ctx.lineTo(x(i), y(value));
    else ctx.moveTo(x(i), y(value));
    connected = true;
  });
  ctx.stroke();
  const selected = trend.findIndex(r => r.month === $('trend-month').value);
  ctx.fillStyle = '#126f62';
  trend.forEach(({value}, i) => {
    if (value === null) return;
    ctx.beginPath();
    ctx.arc(x(i), y(value), i === selected ? 5 : 2.2, 0, Math.PI * 2);
    ctx.fill();
  });
}

function trendPoint() {
  const point = trend.find(r => r.month === $('trend-month').value);
  $('chart-point').textContent = point ? display($('trend-key').value, point.value) : '—';
  drawChart();
}

function renderTrend(rows) {
  const key = $('trend-key').value;
  trend = [...new Set(rows.map(r => r.month))].map(month => ({month,
    value: key === 'growth' ? null : metrics(rows.filter(r => r.month === month))[key]}));
  options('trend-month', trend.map(r => [r.month, r.month]),
    trend.some(r => r.month === $('trend-month').value) ? $('trend-month').value : trend.at(-1)?.month);
  $('trend-table').replaceChildren(table(['Mês', catalog[key][0]], trend.map(r => [r.month, display(key, r.value)])));
  trendPoint();
}

function signal(title, explanation) {
  const card = create('div', undefined, 'signal');
  card.append(create('strong', title), create('p', explanation));
  return card;
}

function renderAnalysis(rows, currentScope) {
  const m = metrics(rows);
  const units = currentScope.unit === 'Todas' ? data.units : [currentScope.unit];
  const compare = units.map(unit => [unit, metrics(rows.filter(r => r.unit === unit))]);
  const highest = [...compare].sort((a, b) => b[1].voluntary - a[1].voluntary)[0];
  const gaps = rows.filter(row => row.covered < .85 * row.scheduled);
  const concentration = m.departures ? highest[1].departures / m.departures : null;
  $('alerts').replaceChildren(
    signal(units.length > 1 ? 'Maior taxa de saídas · ' + highest[0] : 'Saídas voluntárias · ' + highest[0],
      display('voluntary', highest[1].voluntary) + ' no recorte, com ' + highest[1].departures + ' saídas e headcount médio de ' + display('exposure', highest[1].exposure) + '.'),
    signal('Concentração de saídas observadas', units.length > 1 && concentration !== null
      ? highest[0] + ' responde por ' + display('voluntary', concentration) + ' das saídas do recorte. Considere o tamanho da unidade.'
      : 'Selecione todas as unidades para comparar a participação nos desligamentos.'),
    signal('Cobertura do registro de faltas', display('coverage', m.coverage) + ' das horas programadas registradas. ' +
      gaps.length + ' unidade(s)-mês abaixo do corte de 85% usado na análise de associação.')
  );
  const a = $('compare-a').value, b = $('compare-b').value;
  $('compare').replaceChildren(table(['Unidade', catalog[a][0], catalog[b][0]],
    compare.map(([unit, values]) => [unit, display(a, values[a]), display(b, values[b])])));
  const breakdown = segments(data, currentScope, $('dimension').value);
  $('segments').replaceChildren(...breakdown.map(({label, count}) => {
    const row = create('div', undefined, 'bar-row');
    const bar = create('progress');
    bar.setAttribute('aria-label', label);
    bar.max = m.headcount;
    bar.value = count;
    row.append(create('span', label), bar, create('strong', String(count)));
    return row;
  }), create('p', 'Grupos omitidos e totais podem divergir. As barras usam o headcount do recorte como referência.'));
  $('all-metrics').replaceChildren(table(['Indicador', 'Resultado'], Object.entries(catalog).map(([k, item]) => [item[0], display(k, m[k])])));
}

function renderSimulation(rows) {
  const reduction = Number($('reduction').value) / 100;
  const wages = Number($('wages').value);
  const alternatives = [Math.max(0, reduction - .1), reduction, Math.min(1, reduction + .1)];
  $('reduction-label').textContent = display('voluntary', reduction);
  $('wages-label').textContent = display('headcount', wages);
  $('sim-base').textContent = metrics(rows).departures + ' saídas voluntárias observadas no recorte.';
  $('scenarios').replaceChildren(table(['Cenário', 'Redução relativa', 'Saídas evitáveis', 'Custo bruto evitável'],
    alternatives.map((value, i) => {
      const result = simulate(rows, value, wages);
      return [['Conservador', 'Intermediário', 'Otimista'][i], display('voluntary', value),
        display('headcount', result.avoided), display('turnoverCost', result.gross)];
    })));
  const wageCases = [Math.max(0, wages - 1), wages, Math.min(12, wages + 1)];
  $('sensitivity').replaceChildren(table(['Redução', ...wageCases.map(n => display('headcount', n) + ' mês(es)')],
    alternatives.map(value => [display('voluntary', value),
      ...wageCases.map(n => display('turnoverCost', simulate(rows, value, n).gross))])));
}

function renderAnswer(question) {
  const result = answer(question, data, scope());
  const target = $('answer');
  target.replaceChildren(create('h3', result.title), create('p', result.explanation));
  if (!result.evidence) return;
  const {params, rows, action, formulas} = result.evidence;
  const facts = create('div', undefined, 'table-wrap');
  facts.append(table(['Evidência', 'Resultado'], result.facts));
  const details = create('details');
  const list = create('ul');
  list.append(...formulas.map(formula => create('li', formula)));
  details.append(create('summary', 'Fórmulas, consulta e recorte'),
    create('p', 'Operação ' + action + ' · ' + params.unit + ' · ' + params.from + ' a ' + params.to + ' · ' + rows + ' unidades-mês'),
    list);
  target.append(facts, details);
}

function update() {
  const currentScope = scope();
  const rows = select(data, currentScope);
  const m = metrics(rows);
  const keys = ['headcount', 'voluntary', 'absence', 'productivity', 'margin'];
  const subtitles = ['Fechamento · ' + currentScope.to, m.departures + ' saídas no período',
    'Cobertura · ' + display('coverage', m.coverage), 'Unidades equivalentes / hora', 'Sobre receita sintética'];
  $('kpis').replaceChildren(...keys.map((key, i) => {
    const node = create('article', undefined, 'kpi');
    node.append(create('span', catalog[key][0]), create('strong', display(key, m[key])), create('small', subtitles[i]));
    return node;
  }));
  renderTrend(rows);
  renderAnalysis(rows, currentScope);
  renderSimulation(rows);
  if (lastQuestion) renderAnswer(lastQuestion);
}

async function init() {
  const response = await fetch('./data.json');
  if (!response.ok) throw new Error('Não foi possível carregar o conjunto de dados.');
  data = await response.json();
  const entries = Object.entries(catalog).map(([id, entry]) => [id, entry[0]]);
  options('trend-key', entries.filter(([key]) => key !== 'growth'), 'voluntary');
  options('compare-a', entries, 'productivity');
  options('compare-b', entries, 'laborShare');
  options('unit', ['Todas', ...data.units].map(u => [u, u === 'Todas' ? 'Todas as unidades' : u]), 'Todas');
  const months = data.months.map(m => [m, m]);
  options('from', months, '2025-01');
  options('to', months, data.months.at(-1));
  for (const id of ['unit', 'from', 'to']) $(id).addEventListener('change', () => {
    if ($('from').value > $('to').value) {
      if (id === 'from') $('to').value = $('from').value;
      else $('from').value = $('to').value;
    }
    update();
  });
  for (const id of ['trend-key', 'compare-a', 'compare-b', 'dimension']) $(id).addEventListener('change', update);
  $('trend-month').addEventListener('change', trendPoint);
  for (const id of ['reduction', 'wages']) $(id).addEventListener('input', () => renderSimulation(select(data, scope())));
  $('chat').addEventListener('submit', event => {
    event.preventDefault();
    lastQuestion = $('question').value;
    renderAnswer(lastQuestion);
  });
  for (const question of examples) {
    const button = create('button', question, 'example');
    button.type = 'button';
    button.addEventListener('click', () => {
      $('question').value = question;
      lastQuestion = question;
      renderAnswer(question);
    });
    $('examples').append(button);
  }
  $('catalog').append(table(['Indicador', 'Fórmula'], Object.values(catalog).map(item => [item[0], item[2]])));
  $('notice').textContent = '';
  update();
  new ResizeObserver(drawChart).observe($('chart'));
}

const filters = document.querySelector('.section-head .filters');
const filterBar = create('div', undefined, 'filter-bar');
filterBar.append(filters);
$('main').prepend(filterBar);
openSection();
window.addEventListener('hashchange', () => { openSection(); drawChart(); });
init().catch(error => { $('notice').textContent = error.message; });

/* P2.1 — local scroll affordance only. No network or storage. */
(() => {
  const regions = new Map();
  const update = () => {
    const english = document.documentElement.lang.startsWith('en');
    for (const [region, hint] of regions) {
      const message = english
        ? 'Scroll the table horizontally to see more columns.'
        : 'Deslize a tabela para os lados para ver mais colunas.';
      if (hint.textContent !== message) hint.textContent = message;
      hint.hidden = !(region.clientWidth && region.scrollWidth > region.clientWidth + 1);
    }
  };
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : null;
  const scan = () => {
    for (const region of document.querySelectorAll('.tablebox, .table-wrap')) {
      if (!regions.has(region)) {
        const hint = document.createElement('p');
        hint.className = 'table-scroll-hint';
        hint.hidden = true;
        region.before(hint);
        regions.set(region, hint);
        observer?.observe(region);
      }
    }
    for (const [region, hint] of regions) {
      if (!region.isConnected) {
        observer?.unobserve(region);
        hint.remove();
        regions.delete(region);
      }
    }
    update();
  };
  let frame;
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; scan(); });
  };
  new MutationObserver(entries => {
    if (entries.some(e => !e.target.closest?.('.table-scroll-hint'))) queue();
  }).observe(document.body, {childList:true, subtree:true});
  window.addEventListener('resize', queue);
  document.addEventListener('toggle', queue, true);
  document.fonts?.ready.then(queue);
  scan();
})();
