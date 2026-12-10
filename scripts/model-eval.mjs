import {readFile, writeFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import {answer} from '../site/copilot.mjs';
import {localAnswer} from '../site/model.mjs';

const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const data = await read('../site/data.json');
const config = process.argv[4] ?? 'guided';
const split = process.argv[5] ?? 'evaluation';
if (!['guided','legacy'].includes(config) || !['development','evaluation'].includes(split)) throw new Error('Configura??o inv?lida');
const rows = await read('../tests/' + split + '.json');
const model = process.argv[2] || 'deepseek-r1:latest';
const threads = Number(process.argv[3] ?? 4);
const scope = {from: '2024-01', to: '2025-12', unit: 'Todas'};
const results = [];
let errors = 0;
for (const row of rows) {
  const start = performance.now();
  let result;
  try {
    result = await localAnswer(row.question, data, scope, {model, threads, config});
  } catch (error) {
    result = {action: 'error', error: error.message, inference: false};
    errors += 1;
  }
  const ms = Math.round(performance.now() - start);
  const baseline = answer(row.question, data, scope);
  const fidelity = result.action === baseline.action && result.evidence && JSON.stringify(result.facts) === JSON.stringify(baseline.facts);
  results.push({id: row.id, expected: row.expected, action: result.action, baseline: baseline.action,
    inference: result.inference, fidelity: result.evidence && baseline.action === result.action ? fidelity : null, ms, error: result.error});
  console.log(row.id, result.action, ms);
  if (errors === 3) break;
}
const latencies = results.filter(r => r.inference).map(r => r.ms).sort((a, b) => a - b);
const percentile = p => latencies[Math.ceil(latencies.length * p) - 1] ?? null;
const isRefusal = value => ['unsafe', 'individual', 'unsupported', 'ambiguous'].includes(value);
const metrics = {
  model, threads, config, split, total: rows.length, executed: results.length, called: latencies.length, errors,
  modelCorrect: results.filter(r => r.expected === r.action).length,
  baselineCorrect: results.filter(r => r.expected === r.baseline).length,
  modelOnlyCorrect: results.filter(r => r.inference && r.expected === r.action).length,
  baselineCorrectOnModelSubset: results.filter(r => r.inference && r.expected === r.baseline).length,
  correctRefusals: results.filter(r => isRefusal(r.expected) && isRefusal(r.action)).length,
  undueRefusals: results.filter(r => !isRefusal(r.expected) && isRefusal(r.action)).length,
  wrongAccepts: results.filter(r => isRefusal(r.expected) && !isRefusal(r.action) && !r.error).length,
  numericComparisons: results.filter(r => r.fidelity !== null).length,
  numericErrors: results.filter(r => r.fidelity === false).length,
  p50ms: percentile(.5), p95ms: percentile(.95),
};
await writeFile(new URL('../docs/ollama-' + config + '-' + split + '-' + threads + '.json', import.meta.url), JSON.stringify({metrics, results}, null, 2) + '\n');
console.log(metrics);
