// Reexecuta uma amostra do conjunto final e compara com a saída gravada.
// Uso: node experiment/reproduce.mjs <caso> <modelo> <semente>
import {readFile} from 'node:fs/promises';
import {buildContract} from './contract.mjs';
import {generate} from './generative.mjs';
const [caseId, model, seed] = process.argv.slice(2);
const read = async p => JSON.parse(await readFile(new URL(p, import.meta.url), 'utf8'));
const data = await read('../site/data.json');
const {cases} = await read('./cases.json');
const stored = (await readFile(new URL('../docs/experiment/runs/evaluation.jsonl', import.meta.url), 'utf8')).trim().split('\n').map(l => JSON.parse(l))
  .find(r => r.case === caseId && r.model === model && r.seed === Number(seed));
const again = await generate(buildContract(data, cases.find(c => c.id === caseId)), {model, seed: Number(seed)});
console.log(JSON.stringify({caso: caseId, modelo: model, semente: Number(seed), identica: JSON.stringify(again.output) === JSON.stringify(stored.output), wallMs: again.wallMs}));
