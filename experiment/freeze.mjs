// Congela o protocolo: grava o SHA-256 dos artefatos que definem o experimento.
// Uso: node experiment/freeze.mjs [--check]
import {createHash} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';

export const FROZEN = ['experiment/cases.json', 'experiment/contract.mjs', 'experiment/baseline.mjs', 'experiment/generative.mjs',
  'experiment/schema.mjs', 'experiment/validate.mjs', 'experiment/run.mjs', 'docs/experiment/protocol.md', 'site/engine.mjs', 'site/data.json'];
const root = new URL('../', import.meta.url);
export async function fingerprint() {
  const files = {};
  for (const path of FROZEN) files[path] = createHash('sha256').update(await readFile(new URL(path, root))).digest('hex');
  return files;
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const files = await fingerprint();
  const lockUrl = new URL('experiment/protocol.lock.json', root);
  if (process.argv.includes('--check')) {
    const lock = JSON.parse(await readFile(lockUrl, 'utf8'));
    const changed = Object.keys(files).filter(p => lock.files[p] !== files[p]);
    console.log(changed.length ? 'Alterado: ' + changed.join(', ') : 'Protocolo íntegro');
    process.exitCode = changed.length ? 1 : 0;
  } else {
    await writeFile(lockUrl, JSON.stringify({frozenAt: new Date().toISOString(), files}, null, 2) + '\n');
    console.log('Protocolo congelado', files);
  }
}
