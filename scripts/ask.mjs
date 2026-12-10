import {readFile} from 'node:fs/promises';
import {localAnswer} from '../site/model.mjs';

const question = process.argv.slice(2).join(' ');
if (!question.trim()) {
  console.error('Uso: node scripts/ask.mjs "Qual é o custo das saídas voluntárias em 2025?"');
  process.exitCode = 2;
} else {
  try {
    const data = JSON.parse(await readFile(new URL('../site/data.json', import.meta.url), 'utf8'));
    const scope = {from: '2025-01', to: '2025-12', unit: 'Todas'};
    const result = await localAnswer(question, data, scope, {model: process.env.PEOPLE_OLLAMA_MODEL || 'qwen2.5:1.5b'});
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('Falha na trilha Ollama:', error.message);
    process.exitCode = 1;
  }
}
