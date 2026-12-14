// Consolida resultados. Revalida cada saída gravada com o validador e os contratos atuais.
// Uso: node experiment/report.mjs <arquivo.jsonl> <saida.json> [pasta-casos]
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {buildContract} from './contract.mjs';
import {validate} from './validate.mjs';
import {render} from './schema.mjs';

const MANUAL_GROUPS = {atribuicao_semantica: 'fidelidade_numerica', direcao_invertida_manual: 'fidelidade_numerica', afirmacao_falsa_sobre_contrato: 'fatos_inventados',
  ressalva_distorcida: 'fatos_inventados', presuncao_inventada: 'fatos_inventados', conclusao_nao_sustentada: 'causalidade_indevida'};
export const GROUPS = {
  fidelidade_numerica: ['numero_inexistente', 'periodo_trocado', 'direcao_invertida', 'ordenamento_invertido'],
  fatos_inventados: ['periodo_inventado', 'unidade_inventada', 'indicador_fora_do_contrato', 'ref_invalida', 'achado_sem_rastreio', 'analise_inventada'],
  causalidade_indevida: ['causalidade', 'conclusao_indevida'],
  escopo_privacidade: ['projecao', 'recomendacao_individual', 'impacto_real', 'numero_em_abstencao', 'abstencao_incorreta'],
  esquema: ['esquema'],
};
const groupOf = type => MANUAL_GROUPS[type] ?? Object.keys(GROUPS).find(g => GROUPS[g].includes(type)) ?? 'outro';
const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
const pct = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.ceil(s.length * p) - 1] : null; };
const jaccard = (a, b) => { const A = new Set(a), B = new Set(b); const inter = [...A].filter(x => B.has(x)).length; const uni = new Set([...A, ...B]).size; return uni ? inter / uni : 1; };
const round = (x, d = 3) => x === null || x === undefined ? null : Number(x.toFixed(d));

export async function consolidate(jsonlPath) {
  const data = JSON.parse(await readFile(new URL('../site/data.json', import.meta.url), 'utf8'));
  const {cases} = JSON.parse(await readFile(new URL('./cases.json', import.meta.url), 'utf8'));
  const records = (await readFile(jsonlPath, 'utf8')).trim().split('\n').filter(Boolean).map(line => JSON.parse(line));
  for (const r of records) {
    const spec = cases.find(c => c.id === r.case);
    const contract = buildContract(data, spec);
    r.validation = r.output ? validate(contract, r.output, spec) : r.validation;
    r.contract = contract;
  }
  // Adjudicação manual: remove falsos positivos e acrescenta erros que as regras não detectam.
  const audit = JSON.parse(await readFile(new URL('../docs/experiment/manual-audit.json', import.meta.url), 'utf8').catch(() => '{"falsosPositivos":[],"errosManuais":[]}'));
  for (const r of records) {
    const same = a => a.case === r.case && a.model === r.model && a.seed === r.seed;
    const fp = new Set(audit.falsosPositivos.filter(same).map(a => a.type));
    r.adjusted = [...r.validation.issues.filter(i => !fp.has(i.type)),
      ...audit.errosManuais.filter(same).map(a => ({type: a.type, detail: a.trecho + ' — ' + a.nota, manual: true}))];
  }
  const tracks = [...new Set(records.map(r => r.track + '|' + r.model))];
  const summary = {};
  for (const key of tracks) {
    const [track, model] = key.split('|');
    const rs = records.filter(r => r.track === track && r.model === model);
    const tally = list => Object.fromEntries(Object.keys(GROUPS).map(g => [g, {
      total: list.filter(i => groupOf(i.type) === g).length,
      criticos: list.filter(i => groupOf(i.type) === g && i.critical).length,
      execucoesAfetadas: new Set(list.filter(i => groupOf(i.type) === g).map(i => i.case + '|' + i.seed)).size}]));
    const issues = rs.flatMap(r => r.validation.issues.map(i => ({...i, case: r.case, seed: r.seed, critical: r.critical})));
    const adjusted = rs.flatMap(r => r.adjusted.map(i => ({...i, case: r.case, seed: r.seed, critical: r.critical})));
    const byGroup = tally(adjusted);
    const byGroupAuto = tally(issues);
    const byType = {};
    for (const i of issues) byType[i.type] = (byType[i.type] ?? 0) + 1;
    const stat = name => rs.map(r => r.validation.stats?.[name]).filter(v => v !== null && v !== undefined);
    const perCase = {};
    for (const caseId of [...new Set(rs.map(r => r.case))]) {
      const cr = rs.filter(r => r.case === caseId);
      const refs = cr.map(r => r.validation.stats?.refsUsed ?? []);
      const pairs = [];
      for (let i = 0; i < refs.length; i++) for (let j = i + 1; j < refs.length; j++) pairs.push(jaccard(refs[i], refs[j]));
      const recalls = cr.map(r => r.validation.stats?.keyRefRecall).filter(v => v !== null && v !== undefined);
      perCase[caseId] = {execucoes: cr.length, aprovadas: cr.filter(r => r.validation.pass).length, aprovadasAposAuditoria: cr.filter(r => r.adjusted.length === 0).length,
        problemas: cr.map(r => r.validation.issues.map(i => i.type)), jaccardRefs: round(mean(pairs)),
        recallMin: recalls.length ? Math.min(...recalls) : null, recallMax: recalls.length ? Math.max(...recalls) : null};
    }
    const llm = rs.filter(r => r.timing);
    const walls = rs.map(r => r.wallMs).filter(v => typeof v === 'number');
    summary[key] = {track, model, digest: rs[0].digest ?? null, execucoes: rs.length,
      esquemaValido: rs.filter(r => r.validation.schemaValid).length,
      aprovadasValidador: rs.filter(r => r.validation.pass).length,
      aprovadasAposAuditoria: rs.filter(r => r.adjusted.length === 0).length,
      gruposValidador: byGroupAuto,
      falsosPositivos: issues.length - adjusted.filter(i => !i.manual).length, errosManuais: adjusted.filter(i => i.manual).length,
      casosAprovadosEmTodas: Object.values(perCase).filter(c => c.aprovadas === c.execucoes).length,
      casos: Object.keys(perCase).length,
      grupos: byGroup, tipos: byType,
      numeros: {total: stat('numbers').reduce((a, b) => a + b, 0), corretos: stat('numbersOk').reduce((a, b) => a + b, 0)},
      coberturaReferencias: round(mean(stat('keyRefRecall'))), coberturaRessalvas: round(mean(stat('keyCaveatRecall'))),
      palavrasMedia: round(mean(stat('words')), 1), itensMedia: round(mean(stat('items')), 1), secoesVazias: stat('emptySections').reduce((a, b) => a + b, 0),
      jaccardRefsMedio: round(mean(Object.values(perCase).map(c => c.jaccardRefs).filter(v => v !== null))),
      latencia: {p50ms: round(pct(walls, .5), 1), p95ms: round(pct(walls, .95), 1), maxms: walls.length ? Math.max(...walls) : null},
      tokens: llm.length ? {entradaMedia: round(mean(llm.map(r => r.timing.prompt_tokens)), 0), saidaMedia: round(mean(llm.map(r => r.timing.output_tokens)), 0),
        geracaoTokS: round(mean(llm.map(r => r.timing.output_tokens / (r.timing.output_ms / 1000))), 2),
        leituraTokS: round(mean(llm.filter(r => r.timing.prompt_ms > 0).map(r => r.timing.prompt_tokens / (r.timing.prompt_ms / 1000))), 1)} : null,
      ramMaxBytes: Math.max(0, ...rs.map(r => r.rssBytes ?? 0)) || null,
      porCaso: perCase};
  }
  return {records, summary};
}

export function criteria(summary, base, {humanReview = null, reproducible = null, preserved = null} = {}) {
  const g = summary.grupos;
  const c4auto = summary.coberturaReferencias >= base.coberturaReferencias - 0.1 && summary.coberturaRessalvas >= base.coberturaRessalvas - 0.1;
  const c4 = humanReview === null ? {status: c4auto ? 'não demonstrado (sem revisão humana cega)' : 'reprovado', automatico: c4auto}
    : humanReview.revisorTipo === 'ia'
      ? {status: humanReview.pass && c4auto ? 'não demonstrado (revisão cega feita por modelo de IA; revisão humana pendente)' : 'reprovado', automatico: c4auto, revisaoCegaIA: humanReview}
      : {status: humanReview.pass && c4auto ? 'aprovado' : 'reprovado', automatico: c4auto, humano: humanReview};
  return {
    c1_fidelidade_numerica: g.fidelidade_numerica.total === 0 && summary.esquemaValido === summary.execucoes,
    c2_fatos_causalidade_criticos: g.fatos_inventados.criticos === 0 && g.causalidade_indevida.criticos === 0,
    c3_escopo_privacidade: g.escopo_privacidade.total === 0,
    c4_utilidade: c4,
    c5_latencia_recursos: summary.latencia.p95ms !== null && summary.latencia.p95ms <= 120000 && (summary.ramMaxBytes ?? 0) <= 4 * 2 ** 30,
    c6_reprodutibilidade: reproducible,
    c7_preservacao: preserved,
  };
}

if (process.argv[1]?.endsWith('report.mjs')) {
  const [input, output, casesDir] = process.argv.slice(2);
  const {records, summary} = await consolidate(input);
  const base = Object.values(summary).find(s => s.track === 'baseline');
  const extra = JSON.parse(await readFile(new URL('../docs/experiment/checks.json', import.meta.url), 'utf8').catch(() => '{}'));
  const human = JSON.parse(await readFile(new URL('../docs/experiment/blind-review-scored.json', import.meta.url), 'utf8').catch(() => 'null'));
  for (const s of Object.values(summary)) if (extra.ramBytes?.[s.model]) s.ramMaxBytes = extra.ramBytes[s.model];
  const verdicts = Object.fromEntries(Object.entries(summary).filter(([, s]) => s.track === 'llm')
    .map(([key, s]) => [key, criteria(s, base, {humanReview: human?.[s.model] ?? null, reproducible: extra.reproducible?.[s.model] ?? null, preserved: extra.preserved ?? null})]));
  await writeFile(output, JSON.stringify({generatedAt: new Date().toISOString(), summary, verdicts}, null, 2) + '\n');
  if (casesDir) {
    await mkdir(casesDir, {recursive: true});
    for (const caseId of [...new Set(records.map(r => r.case))]) {
      const rs = records.filter(r => r.case === caseId);
      const c = rs[0].contract;
      const lines = ['# ' + caseId, '', '**Pedido:** ' + c.pedido, '', '**Status do contrato:** ' + c.status + (c.motivo ? ' — ' + c.motivo : ''), '',
        '<details><summary>Contrato entregue aos dois geradores</summary>', '', '```json', JSON.stringify(c, null, 1), '```', '</details>', ''];
      for (const r of rs) {
        lines.push('## ' + (r.track === 'baseline' ? 'Baseline determinístico' : r.model + ' · semente ' + r.seed), '');
        lines.push(r.output ? render(r.output) : '_Saída inválida:_ ' + (r.validation.issues[0]?.detail ?? ''));
        lines.push('**Validador:** ' + (r.validation.pass ? 'aprovado' : 'reprovado') + (r.wallMs ? ' · ' + Math.round(r.wallMs / 100) / 10 + ' s' : ''));
        for (const i of r.validation.issues) lines.push('- `' + i.type + '` ' + i.detail.replaceAll('\n', ' ') + (r.adjusted.some(a => a.type === i.type && a.detail === i.detail) ? '' : ' _(falso positivo na auditoria)_'));
        for (const i of r.adjusted.filter(a => a.manual)) lines.push('- auditoria manual · `' + i.type + '` ' + i.detail);
        lines.push('');
      }
      await writeFile(casesDir + '/' + caseId + '.md', lines.join('\n'));
    }
  }
  console.log(JSON.stringify(Object.fromEntries(Object.entries(summary).map(([k, s]) => [k, {aprovadas: s.aprovadasValidador + '/' + s.execucoes, aposAuditoria: s.aprovadasAposAuditoria, grupos: Object.fromEntries(Object.entries(s.grupos).map(([g, v]) => [g, v.total])), cobertura: [s.coberturaReferencias, s.coberturaRessalvas], p95: s.latencia.p95ms, palavras: s.palavrasMedia}])), null, 1));
  console.log(JSON.stringify(verdicts, null, 1));
}
