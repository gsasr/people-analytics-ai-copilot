import {readFile} from 'node:fs/promises';
import {association, metrics, select, simulate} from '../site/engine.mjs';

const data = JSON.parse(await readFile(new URL('../site/data.json', import.meta.url)));
const results = [];
for (const [index, from] of data.months.entries()) {
  for (const to of data.months.slice(index)) {
    for (const unit of ['Todas', ...data.units]) {
      const scope = {from, to, unit};
      const rows = select(data, scope);
      results.push({scope, metrics: metrics(rows), association: association(rows),
        simulation: [[0, 0], [.15, 2.5], [.4, 7], [1, 12]].map(([a, b]) => [a, b, simulate(rows, a, b)])});
    }
  }
}
console.log(JSON.stringify(results));
