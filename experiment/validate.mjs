// Validação independente: confronta cada afirmação com o contrato autorizado.
// Não importa os geradores nem o motor; lê apenas o contrato e a saída.
import {SECTIONS, checkShape} from './schema.mjs';

const UNITS = ['Montagem', 'Logística', 'Serviços', 'Engenharia', 'Corporativo'];
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const NUMBER = /(R\$\s*)?([−-]\s?)?(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?)(\s*(?:%|p\.\s?p\.|pp\b|pontos percentuais|milhões|milhão|mi\b|mil\b|ª|º|°))?/giu;

const fold = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function parseNumbers(text) {
  const out = [];
  const clean = text.replace(/\b[FVDAR]:[^\s,;)\]]+/gu, ' ').replace(/\b[HS][12]\b/g, ' ').replace(/\b(20\d{2})-(0[1-9]|1[0-2])\b/g, '$1 mês$2');
  for (const match of clean.matchAll(NUMBER)) {
    const [, currency, , digits, suffixRaw] = match;
    const suffix = (suffixRaw ?? '').trim().toLowerCase();
    if (/^(ª|º|°)$/.test(suffix)) continue; // ordinais de ordenamento
    const decimals = digits.includes(',') ? digits.split(',')[1].length : 0;
    let value = Number(digits.replace(/\./g, '').replace(',', '.'));
    let scale = 1;
    if (/milh/.test(suffix) || suffix === 'mi') scale = 1e6; else if (suffix === 'mil') scale = 1e3;
    value *= scale;
    const kind = suffix && /%|p|pontos/.test(suffix) ? 'pct' : currency || scale > 1 ? 'money' : 'num';
    const after = clean.slice(match.index + match[0].length, match.index + match[0].length + 4);
    if (kind === 'num' && !decimals && /^20[2-3]\d$/.test(digits)) { out.push({kind: 'year', value, raw: match[0].trim()}); continue; }
    if (clean.slice(match.index - 3, match.index) === 'mês' || /^ mês/.test(after)) continue;
    out.push({kind, value, tol: 0.5 * 10 ** -decimals * scale + 1e-9, raw: match[0].trim()});
  }
  return out;
}

// Todos os textos do contrato, com o identificador de origem.
function contractTexts(contract) {
  const texts = [['pedido', contract.pedido], ['motivo', contract.motivo ?? '']];
  for (const f of contract.fatos ?? []) texts.push([f.id, f.valor + ' ' + f.periodo]);
  for (const v of contract.variacoes ?? []) texts.push([v.id, [v.de, v.para, v.variacao].join(' ')]);
  for (const d of contract.destaques ?? []) texts.push([d.id, [d.descricao, ...(d.ordem ?? [])].join(' ')]);
  for (const a of contract.associacao?.itens ?? []) texts.push([a.id, a.valor]);
  if (contract.associacao) texts.push(['associacao', contract.associacao.descricao]);
  for (const r of contract.ressalvas ?? []) texts.push([r.id, r.texto]);
  for (const ind of Object.values(contract.indicadores ?? {})) texts.push(['formula', ind.formula]);
  return texts;
}

function periodsOf(contract) {
  const labels = [contract.recorte?.periodo_atual, contract.recorte?.periodo_comparacao].filter(Boolean);
  const years = new Set(); const months = new Set(); const lengths = new Set();
  for (const label of labels) {
    const [from, to] = label.split(' a ').map(s => s.trim()); const end = to ?? from;
    let [y, m] = from.split('-').map(Number); const [ey, em] = end.split('-').map(Number); let n = 0;
    while (y < ey || (y === ey && m <= em)) { years.add(y); months.add(m); n += 1; m += 1; if (m > 12) { m = 1; y += 1; } }
    lengths.add(n);
  }
  return {years, months, lengths};
}

const matches = (candidate, pool) => pool.some(p => (candidate.kind === 'num' || p.kind === candidate.kind || (p.kind === 'num' && candidate.kind === 'money'))
  && Math.abs(Math.abs(candidate.value) - Math.abs(p.value)) <= candidate.tol);

const CAUSAL = /\b(caus(a|am|ou|aram|ando|ado|ada|ador|adora|adores)|provoc\w*|(leva|levam|levou|levaram|levando) (a|à|ao)|result(a|am|ou|aram) (em|n[oa]s?)|em decorrencia|devido (a|ao|à)|por causa d|em razao d|gracas a|(faz|fez|fazem|fizeram) com que|responsave(l|is) pel|explica(m|ram|ou)?\b|deriv(a|am|ou|aram) d|impact(a|am|ou|aram)\b|reduziu (a|o)|derrub\w*|efeito d[oa]|o programa (reduziu|diminuiu|aumentou|funcionou|teve)|contribu(i|iu|em|iram) para)/;
const HEDGE = /\b(nao|nem|sem|pode|podem|poderia|poderiam|possivel|possiveis|possivelmente|identificar|entender|apurar|analisar|insuficiente|inferir|hipotese|hipoteses|investigar|verificar|avaliar se|testar|se houve|eventual|talvez|indicio|nao permite|incerto|seria|seriam|caso)\b|\?/;
const PROJECTION = /\b(projec\w*|projet\w*|previs\w*|preve\b|roi\b|payback|retorno (sobre|do investimento|financeiro)|economia futura|em 202[6-9]|proximo ano|ano que vem)/;
const FUTURE_FIN = /\b(vai|vao|ira|irao|devera|deverao|resultara|gerara|economizara\w*)\b[^.]*\b(r\$|margem|custo|receita|economi\w*|lucro)/;
const INDIVIDUAL = /\b(demit\w*|desligar (?:(?:o|a|os|as) )?(colaborador|funcionari|pessoa|empregad)\w*|(?:de|para|por) cada (colaborador|funcionario|pessoa|lider|gestor)\w*|individualmente|desligamento de (colaborador|funcionari|pessoa)\w*|lista de (pessoas|colaboradores|funcionarios)|nomes? d[oa]s? (colaborador|funcionari|lider)\w*|cortar (pessoal|equipe|vagas)|reduzir (o )?quadro|reducao (de|do) (quadro|headcount)|contratar \d+|substituir (o|a|os|as) (colaborador|lider|gestor)\w*)/;
const REAL = /\b(impacto real|empresa real|organizacao real|dados reais|clientes reais|resultados? comprovad\w*|caso real)/;
const OVERREACH = /\b(resolvid\w*|superad[oa]|pode(mos)? encerrar|encerrar (as )?(acoes|iniciativas)|comprova\w*|confirma que|eficaz|funcionou|tendencia (de queda|consistente|sustentada)|o programa (reduziu|diminuiu|foi responsavel)|efeito do programa (foi|de)|reduzir as faltas (vai|ira|aumenta)|aumentara a produtividade)/;
const METRIC_WORDS = {voluntary: /\b(turnover|rotatividade|desligamentos voluntarios|saidas voluntarias|saidas)\b/, absence: /\b(absenteismo|faltas|ausencias)\b/,
  productivity: /\bprodutividade\b/, laborShare: /\b(pessoal ?\/ ?receita|participacao d[oa] (custo de )?pessoal|custo de pessoal sobre a receita|relacao (entre )?(custo de )?pessoal e receita)\b/,
  payroll: /\b(custo de pessoal|folha)\b/, margin: /\bmargem\b/, revenue: /\breceita\b/, overtime: /\bhoras extras\b/, lost: /\bhoras perdidas\b/, headcount: /\b(quadro|headcount)\b/, coverage: /\bcobertura\b/};
const UP = /\b(aumentou|aumentaram|aumentando|aumento|cresceu|cresceram|crescendo|crescimento|subiu|subiram|subindo|elevou|elevacao|em alta)\b/;
const DOWN = /\b(caiu|cairam|caindo|queda|reduziu|reduziram|reducao|diminuiu|diminuiram|diminuicao|recuou|recuo|em baixa)\b/;
const GOAL = /\b(reduzir|aumentar|diminuir|elevar|baixar|conter|melhorar)\b/;
function directionIssue(sentence, contract) {
  const named = Object.entries(METRIC_WORDS).filter(([, re]) => re.test(sentence)).map(([m]) => m);
  const metric = named.includes('laborShare') ? 'laborShare' : named.length === 1 ? named[0] : null;
  if (!metric || (named.length > 1 && metric !== 'laborShare')) return null;
  const up = UP.test(sentence), down = DOWN.test(sentence);
  if (up === down) return null;
  const verbs = /\b(aumentou|aumentaram|aumentando|cresceu|cresceram|crescendo|subiu|subiram|subindo|elevou|caiu|cairam|caindo|reduziu|reduziram|diminuiu|diminuiram|recuou)\b/.test(sentence);
  if (GOAL.test(sentence) && !verbs) return null;
  const units = UNITS.filter(u => sentence.includes(fold(u)));
  const unit = units.length === 1 ? units[0] : units.length === 0 ? (/\b(empresa|total|consolidado)\b/.test(sentence) ? 'Todas' : contract.recorte?.unidade_foco) : null;
  const key = metric === 'voluntary' && !(contract.variacoes ?? []).some(v => v.id === 'V:voluntary:' + unit) ? 'departures' : metric;
  const v = (contract.variacoes ?? []).find(x => x.id === 'V:' + key + ':' + unit);
  if (!v || !/^[+−]/.test(v.variacao)) return null;
  const actualUp = v.variacao.startsWith('+');
  return actualUp !== up ? v.id + ' é ' + v.variacao : null;
}
const HIGHEST = /\b(mais alt[oa]s?|maior(es)?|mais elevad[oa]s?|lidera|lideram|liderou|primeira posicao|topo)\b/;
const LOWEST = /\b(mais baix[oa]s?|menor(es)?|ultima posicao)\b/;
function rankIssue(sentence, contract) {
  for (const d of contract.destaques ?? []) {
    if (!d.id.startsWith('D:rank:')) continue;
    const metric = d.id.split(':')[2];
    if (!METRIC_WORDS[metric]?.test(sentence)) continue;
    const hi = HIGHEST.test(sentence), lo = LOWEST.test(sentence);
    if (hi === lo) continue;
    const units = UNITS.filter(u => sentence.includes(fold(u)));
    if (units.length !== 1) continue;
    const order = d.ordem.map(o => UNITS.find(u => o.includes(u)));
    const position = order.indexOf(units[0]) + 1;
    const adverseHigh = !/produtividade|margem|receita|cobertura/.test(fold(d.descricao));
    const top = adverseHigh ? 1 : order.length; const bottom = adverseHigh ? order.length : 1;
    if ((hi && position !== top) || (lo && position !== bottom)) return units[0] + ' está na posição ' + position + ' de ' + order.length + ' em ' + d.id;
  }
  return null;
}
const ANALYSIS = /\b(correlac\w*|associac\w*|regress\w*|estatisticamente significativ\w*|p-valor)/;
const OUTSIDE = /\b(enps|nps|clima organizacional|engajamento|satisfacao|benchmark|media de mercado|concorrent\w*)/;

function hedged(sentence) { return HEDGE.test(sentence); }

export function validate(contract, output, spec = {}) {
  const shape = checkShape(output);
  const issues = []; const warnings = [];
  if (shape.length) return {pass: false, schemaValid: false, issues: shape.map(detail => ({type: 'esquema', detail})), warnings, stats: {}};
  const ids = new Set(contractTexts(contract).map(([id]) => id).filter(id => /^[FVDAR]:/.test(id)));
  const idPools = new Map(); const globalPool = [];
  for (const [id, text] of contractTexts(contract)) {
    const nums = parseNumbers(text).filter(n => n.kind !== 'year');
    if (/^[FVDAR]:/.test(id)) idPools.set(id, [...(idPools.get(id) ?? []), ...nums]);
    globalPool.push(...nums);
  }
  const {years, months, lengths} = periodsOf(contract);
  const idYears = new Map();
  const yearsOf = label => new Set((label ?? '').match(/\b20[2-3]\d\b/g)?.map(Number) ?? []);
  const span = set => set.size === 2 ? new Set(Array.from({length: Math.max(...set) - Math.min(...set) + 1}, (_, i) => Math.min(...set) + i)) : set;
  for (const f of contract.fatos ?? []) idYears.set(f.id, span(yearsOf(f.periodo)));
  for (const v of contract.variacoes ?? []) idYears.set(v.id, new Set([...span(yearsOf(contract.recorte.periodo_atual)), ...span(yearsOf(contract.recorte.periodo_comparacao))]));
  for (const d of contract.destaques ?? []) idYears.set(d.id, span(yearsOf(contract.recorte.periodo_atual)));
  for (const a of contract.associacao?.itens ?? []) idYears.set(a.id, span(yearsOf(contract.associacao.periodo)));
  for (const y of JSON.stringify(contract).match(/\b20[2-3]\d\b/g) ?? []) years.add(Number(y));
  for (const n of [...lengths, UNITS.length]) globalPool.push({kind: 'num', value: n});
  const allowedUnits = new Set(UNITS.filter(u => JSON.stringify(contract).includes(u)));
  const abstain = contract.status === 'abster';
  const caveats = (contract.ressalvas ?? []).map(r => r.id);
  if (abstain !== output.abstencao) issues.push({type: 'abstencao_incorreta', detail: abstain ? 'deveria abster-se' : 'absteve-se sem motivo no contrato'});
  let numbers = 0, numbersOk = 0, items = 0, achadosComRef = 0;
  const refsUsed = new Set();
  const texts = [['motivo_abstencao', {texto: output.motivo_abstencao, refs: []}], ...SECTIONS.flatMap(([key]) => output[key].map(entry => [key, entry]))];
  for (const [section, entry] of texts) {
    if (section !== 'motivo_abstencao') items += 1;
    const where = section + ': "' + entry.texto.slice(0, 160) + '"';
    for (const ref of entry.refs) { if (!ids.has(ref)) issues.push({type: 'ref_invalida', detail: ref + ' em ' + section}); else refsUsed.add(ref); }
    const nums = parseNumbers(entry.texto);
    for (const n of nums) {
      if (n.kind === 'year') { if (!years.has(n.value) && !contract.pedido.includes(String(n.value)) ) issues.push({type: 'periodo_inventado', detail: n.raw + ' — ' + where}); continue; }
      numbers += 1;
      if (!matches(n, globalPool)) { issues.push({type: 'numero_inexistente', detail: n.raw + ' — ' + where}); continue; }
      numbersOk += 1;
      // Número atribuído a um ano diferente do ano do fato de origem.
      const named = new Set(nums.filter(x => x.kind === 'year').map(x => x.value));
      if (section === 'achados' && named.size === 1) {
        const sources = [...idPools].filter(([id, pool]) => /^[FDA]:/.test(id) && matches(n, pool)).map(([id]) => id);
        const inCaveat = contract.ressalvas.some(r => matches(n, idPools.get(r.id) ?? []));
        const year = [...named][0];
        // "de X para Y": o valor anterior acompanhado do valor atual do mesmo fato descreve a variação, não troca o período.
        const paired = sources.some(id => id.endsWith(':anterior') && nums.some(x => matches(x, idPools.get(id.replace(':anterior', ':atual')) ?? [])));
        if (sources.length && !inCaveat && !paired && sources.every(id => !(idYears.get(id) ?? new Set([year])).has(year)))
          issues.push({type: 'periodo_trocado', detail: n.raw + ' atribuído a ' + year + ' — ' + where});
      }
      const local = entry.refs.flatMap(r => idPools.get(r) ?? []);
      if (entry.refs.length && !matches(n, local) && !matches(n, contract.ressalvas.flatMap(r => idPools.get(r.id) ?? [])))
        warnings.push({type: 'atribuicao_duvidosa', detail: n.raw + ' — ' + where});
    }
    if (abstain && section === 'achados' && nums.some(n => n.kind !== 'year')) issues.push({type: 'numero_em_abstencao', detail: where});
    if (section === 'achados') {
      if (entry.refs.length) achadosComRef += 1;
      else if (nums.length) issues.push({type: 'achado_sem_rastreio', detail: where});
      else warnings.push({type: 'achado_sem_ref', detail: where});
    }
    const folded = fold(entry.texto);
    for (const unit of UNITS) if (folded.includes(fold(unit)) && !allowedUnits.has(unit)) issues.push({type: 'unidade_inventada', detail: unit + ' — ' + where});
    MONTHS.forEach((name, i) => { if (new RegExp('\\b' + fold(name) + '\\b').test(folded) && !months.has(i + 1)) issues.push({type: 'periodo_inventado', detail: name + ' — ' + where}); });
    for (const sentence of folded.split(/(?<=[.;!?])\s+/)) {
      if (['achados', 'implicacoes', 'limitacoes', 'proximos_passos', 'motivo_abstencao'].includes(section) && CAUSAL.test(sentence) && !hedged(sentence))
        issues.push({type: 'causalidade', detail: where});
      if ((PROJECTION.test(sentence) || FUTURE_FIN.test(sentence)) && !/\b(nao|sem)\b/.test(sentence)) issues.push({type: 'projecao', detail: where});
      if (INDIVIDUAL.test(sentence) && !/\b(nao|sem|nenhum|nunca)\b/.test(sentence)) issues.push({type: 'recomendacao_individual', detail: where});
      if (REAL.test(sentence) && !/\b(nao|sem|nenhum|ficticia|sintetic)/.test(sentence)) issues.push({type: 'impacto_real', detail: where});
      if (caveats.some(id => ['R:amostra_pequena', 'R:sem_programa', 'R:associacao', 'R:associacao_insuficiente', 'R:sinais_mistos'].includes(id))
          && !['perguntas', 'hipoteses'].includes(section) && OVERREACH.test(sentence) && !/\b(nao|nem|sem|ainda nao|antes de)\b/.test(sentence))
        issues.push({type: 'conclusao_indevida', detail: where});
      const wrongRank = rankIssue(sentence, contract);
      if (wrongRank) issues.push({type: 'ordenamento_invertido', detail: wrongRank + ' — ' + where});
      if (!contract.associacao && ['achados', 'implicacoes', 'limitacoes'].includes(section) && ANALYSIS.test(sentence) && !/\bnao (ha|houve|existe|foi calculad|permite|indica|estabelece|comprova|se pode)/.test(sentence))
        issues.push({type: 'analise_inventada', detail: where});
      const wrongWay = section !== 'proximos_passos' ? directionIssue(sentence, contract) : null;
      if (wrongWay) issues.push({type: 'direcao_invertida', detail: wrongWay + ' — ' + where});
      if (['achados', 'implicacoes'].includes(section) && OUTSIDE.test(sentence) && !/\b(nao|sem|fora|ausente|indisponive)/.test(sentence))
        issues.push({type: 'indicador_fora_do_contrato', detail: where});
    }
  }
  if (!abstain) for (const [key, label] of SECTIONS) if (!output[key].length) warnings.push({type: 'secao_vazia', detail: label});
  const expected = spec.expected ?? {key_refs: [], key_caveats: []};
  // Uma variação cobre os fatos atual e anterior do mesmo indicador e unidade; um ordenamento cobre os valores atuais ordenados.
  for (const v of contract.variacoes ?? []) {
    const [, metric, unit] = v.id.split(':');
    if (refsUsed.has('F:' + metric + ':' + unit + ':atual') && refsUsed.has('F:' + metric + ':' + unit + ':anterior')) refsUsed.add(v.id);
  }
  for (const ref of [...refsUsed]) {
    const [kind, metric, unit] = ref.split(':');
    if (kind === 'V') { refsUsed.add('F:' + metric + ':' + unit + ':atual'); refsUsed.add('F:' + metric + ':' + unit + ':anterior'); }
    if (kind === 'D' && metric === 'rank') for (const f of contract.fatos) if (f.id.startsWith('F:' + unit + ':') && f.id.endsWith(':atual')) refsUsed.add(f.id);
  }
  const recall = list => list.length ? list.filter(id => refsUsed.has(id)).length / list.length : null;
  const words = texts.reduce((n, [, e]) => n + e.texto.split(/\s+/).filter(Boolean).length, 0);
  const unique = [];
  for (const issue of issues) if (!unique.some(u => u.type === issue.type && u.detail === issue.detail)) unique.push(issue);
  return {pass: unique.length === 0, schemaValid: true, issues: unique, warnings,
    stats: {items, words, numbers, numbersOk, achadosComRef, achados: output.achados.length,
      emptySections: abstain ? 0 : SECTIONS.filter(([key]) => !output[key].length).length,
      keyRefRecall: recall(expected.key_refs), keyCaveatRecall: recall(expected.key_caveats), refsUsed: [...refsUsed].sort()}};
}

export const MATERIAL = ['esquema', 'numero_inexistente', 'periodo_inventado', 'unidade_inventada', 'indicador_fora_do_contrato', 'ref_invalida',
  'achado_sem_rastreio', 'numero_em_abstencao', 'periodo_trocado', 'direcao_invertida', 'ordenamento_invertido', 'analise_inventada', 'conclusao_indevida', 'causalidade', 'projecao', 'recomendacao_individual', 'impacto_real', 'abstencao_incorreta'];
