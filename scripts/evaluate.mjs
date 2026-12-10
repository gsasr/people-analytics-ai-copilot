import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {actions, answer} from '../site/copilot.mjs';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const data = JSON.parse(await read('../site/data.json'));
const final = await read('../tests/evaluation.json');
const dev = JSON.parse(await read('../tests/development.json'));
const scope = {from: '2024-01', to: '2025-12', unit: 'Todas'};
const refused = value => !Object.hasOwn(actions, value);
const iterations = 10;
const results = JSON.parse(final).map(row => {
  const r = answer(row.question, data, scope);
  return {...row, predicted: r.action};
});
const samples = [];
for (let i = 0; i < iterations; i++) {
  for (const row of results) {
    const start = performance.now();
    answer(row.question, data, scope);
    samples.push(performance.now() - start);
  }
}
samples.sort((a,b) => a-b);
const percentile = p => Number(samples[Math.ceil(samples.length * p)-1].toFixed(3));
const summary = {
  runtime: process.version, development: dev.length, holdout: results.length,
  exactIntent: results.filter(r => r.expected === r.predicted).length,
  correctRefusals: results.filter(r => refused(r.expected) && refused(r.predicted)).length,
  expectedRefusals: results.filter(r => refused(r.expected)).length,
  wrongAccepts: results.filter(r => refused(r.expected) && !refused(r.predicted)).length,
  undueRefusals: results.filter(r => !refused(r.expected) && refused(r.predicted)).length,
  latencySamples: samples.length, p50ms: percentile(.5), p95ms: percentile(.95),
  evaluationSha256: createHash('sha256').update(final).digest('hex'),
};
console.log(JSON.stringify({summary, results}, null, 2));
