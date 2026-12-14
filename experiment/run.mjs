// Executor do experimento P2. Uso:
//   node experiment/run.mjs <development|evaluation> <modelo[@semente+semente][,modelo...]> [execuções=3]
// Ex.: node experiment/run.mjs evaluation qwen2.5:3b@11+22+33,qwen2.5:1.5b@11
// Grava docs/experiment/runs/<split>.jsonl de forma incremental e retomável.
import {appendFile, mkdir, readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import os from 'node:os';
import {buildContract} from './contract.mjs';
import {baseline} from './baseline.mjs';
import {generate, promptHash, PROMPT_VERSION, DEFAULT_OPTIONS} from './generative.mjs';
import {validate} from './validate.mjs';

export const SEEDS = [11, 22, 33];
const [split = 'development', modelArg = 'qwen2.5:1.5b', runsArg = '3'] = process.argv.slice(2);
if (!['development', 'evaluation'].includes(split)) throw new Error('Split inválido');
const runs = Number(runsArg);
const plan = modelArg.split(',').filter(Boolean).map(entry => {
  const [model, seeds] = entry.split('@');
  return {model, seeds: seeds ? seeds.split('+').map(Number) : SEEDS.slice(0, runs)};
});
const models = plan.map(p => p.model);
if (split === 'evaluation') {
  const {fingerprint} = await import('./freeze.mjs');
  const lock = JSON.parse(await readFile(new URL('./protocol.lock.json', import.meta.url), 'utf8').catch(() => '{"files":{}}'));
  const current = await fingerprint();
  const changed = Object.keys(current).filter(p => lock.files[p] !== current[p]);
  if (changed.length) throw new Error('Protocolo não congelado ou alterado: ' + changed.join(', ') + '. Registre a alteração e congele novamente.');
}
const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const data = await read('../site/data.json');
const {cases} = await read('./cases.json');
const selected = cases.filter(c => c.split === split);
const outDir = new URL('../docs/experiment/runs/', import.meta.url);
await mkdir(outDir, {recursive: true});
const outFile = new URL(split === 'development' ? 'development-' + PROMPT_VERSION + '.jsonl' : 'evaluation.jsonl', outDir);
const done = new Set((await readFile(outFile, 'utf8').catch(() => '')).split('\n').filter(Boolean)
  .map(line => JSON.parse(line)).map(r => [r.case, r.track, r.model, r.seed].join('|')));
const write = record => appendFile(outFile, JSON.stringify(record) + '\n');

const tags = await fetch('http://127.0.0.1:11434/api/tags').then(r => r.json()).catch(() => ({models: []}));
const version = await fetch('http://127.0.0.1:11434/api/version').then(r => r.json()).catch(() => ({}));
const digest = name => tags.models.find(m => m.name === name)?.digest ?? null;
const ollamaRss = () => {
  try { return execFileSync('ps', ['-C', 'ollama', '-o', 'rss='], {encoding: 'utf8'}).split('\n').filter(Boolean).reduce((a, b) => a + Number(b), 0) * 1024; }
  catch { return null; }
};
const environment = {node: process.version, platform: os.platform() + ' ' + os.release(), cpu: os.cpus()[0]?.model, cores: os.cpus().length,
  memoryBytes: os.totalmem(), ollama: version.version ?? null, promptVersion: PROMPT_VERSION, promptHash, options: DEFAULT_OPTIONS};
console.log(JSON.stringify(environment));

for (const spec of selected) {
  const contract = buildContract(data, spec);
  const key = [spec.id, 'baseline', 'templates', 0].join('|');
  if (done.has(key)) continue;
  const started = performance.now();
  const output = baseline(contract);
  const ms = performance.now() - started;
  const repeat = JSON.stringify(baseline(contract)) === JSON.stringify(output) && JSON.stringify(baseline(contract)) === JSON.stringify(output);
  await write({case: spec.id, split, type: spec.type, critical: spec.critical, track: 'baseline', model: 'templates', seed: 0,
    output, validation: validate(contract, output, spec), wallMs: Number(ms.toFixed(3)), identicalRepeats: repeat, environment});
}
// Ordem: primeira semente de todos os modelos em todos os casos, depois as demais sementes.
const jobs = [];
for (const seed of [...new Set(plan.flatMap(p => p.seeds))].sort((a, b) => a - b))
  for (const spec of selected) for (const p of plan) if (p.seeds.includes(seed)) jobs.push({spec, model: p.model, seed});
for (const {spec, model, seed} of jobs) {
  const contract = buildContract(data, spec);
  const id = [spec.id, 'llm', model, seed].join('|');
  if (done.has(id)) continue;
  let result;
  try { result = await generate(contract, {model, seed}); }
  catch (error) { result = {output: null, parseError: 'falha técnica: ' + error.message, raw: null, wallMs: null, timing: null}; }
  const validation = result.output ? validate(contract, result.output, spec)
    : {pass: false, schemaValid: false, issues: [{type: 'esquema', detail: result.parseError}], warnings: [], stats: {}};
  await write({case: spec.id, split, type: spec.type, critical: spec.critical, track: 'llm', model, digest: digest(model), seed,
    output: result.output, raw: result.output ? undefined : result.raw, validation, wallMs: result.wallMs, timing: result.timing, rssBytes: ollamaRss(), environment});
  console.log(spec.id, model, seed, validation.pass ? 'PASS' : 'FAIL ' + validation.issues.map(i => i.type).join(','), result.wallMs + ' ms', result.timing?.output_tokens + ' tok');
}
