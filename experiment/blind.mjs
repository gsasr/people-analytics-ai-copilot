// Gera o pacote de revisão humana cega (A/B) e pontua as respostas exportadas.
// Gerar:   node experiment/blind.mjs build <evaluation.jsonl> <modelo>
// Pontuar: node experiment/blind.mjs score <respostas.json>
import {createHash} from 'node:crypto';
import {readFile, writeFile} from 'node:fs/promises';
import {buildContract} from './contract.mjs';
import {SECTIONS} from './schema.mjs';

const docs = new URL('../docs/experiment/', import.meta.url);
const DIMENSIONS = [['clareza', 'Clareza executiva'], ['relevancia', 'Relevância dos achados'], ['passos', 'Utilidade dos próximos passos'], ['incerteza', 'Tratamento da incerteza']];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
// Embaralhamento reproduzível, independente do conteúdo das saídas.
const coin = caseId => createHash('sha256').update('p2-blind-v1:' + caseId).digest()[0] % 2 === 0;

function block(output) {
  // Remove referências para que o formato não denuncie a trilha; o conteúdo permanece integral.
  const parts = [];
  if (output.abstencao) parts.push('<p><strong>Abstenção:</strong> ' + esc(output.motivo_abstencao) + '</p>');
  for (const [key, label] of SECTIONS) {
    if (!output[key]?.length) continue;
    parts.push('<h4>' + label + '</h4><ul>' + output[key].map(i => '<li>' + esc(i.texto) + '</li>').join('') + '</ul>');
  }
  return parts.join('');
}

async function build(jsonl, model) {
  const data = JSON.parse(await readFile(new URL('../site/data.json', import.meta.url), 'utf8'));
  const {cases} = JSON.parse(await readFile(new URL('./cases.json', import.meta.url), 'utf8'));
  const records = (await readFile(jsonl, 'utf8')).trim().split('\n').map(l => JSON.parse(l));
  const key = {}; const sections = [];
  for (const spec of cases.filter(c => c.split === 'evaluation')) {
    const base = records.find(r => r.case === spec.id && r.track === 'baseline');
    const llm = records.find(r => r.case === spec.id && r.track === 'llm' && r.model === model && r.seed === 11);
    if (!base || !llm) continue;
    const llmFirst = coin(spec.id);
    key[spec.id] = {A: llmFirst ? model : 'baseline', B: llmFirst ? 'baseline' : model};
    const [A, B] = llmFirst ? [llm.output, base.output] : [base.output, llm.output];
    const contract = buildContract(data, spec);
    const scores = side => DIMENSIONS.map(([d, label]) => '<label>' + label + ' <select data-case="' + spec.id + '" data-side="' + side + '" data-dim="' + d + '"><option value="">—</option>' +
      [1, 2, 3, 4, 5].map(n => '<option>' + n + '</option>').join('') + '</select></label>').join('');
    sections.push('<section><h2>' + esc(spec.id.replace('final-', 'Caso ')) + '</h2><p class="ask"><strong>Pedido:</strong> ' + esc(spec.request) + '</p>' +
      '<details><summary>Contrato de dados (fonte única das duas sínteses)</summary><pre>' + esc(JSON.stringify(contract, null, 1)) + '</pre></details>' +
      '<div class="pair">' + ['A', 'B'].map((side, i) => '<article><h3>Síntese ' + side + '</h3>' + ((i ? B : A) ? block(i ? B : A) : '<p><em>Saída inválida (JSON fora do esquema).</em></p>') + '<div class="scores">' + scores(side) + '</div></article>').join('') + '</div>' +
      '<fieldset><legend>Preferência global</legend>' + ['A', 'B', 'empate'].map(v => '<label><input type="radio" name="pref-' + spec.id + '" value="' + v + '"> ' + v + '</label>').join(' ') +
      '<textarea data-note="' + spec.id + '" placeholder="Observações (opcional)"></textarea></fieldset></section>');
  }
  const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>P2 · Revisão cega de sínteses executivas</title><style>
body{font:15px/1.5 system-ui,sans-serif;max-width:1180px;margin:0 auto;padding:24px;color:#1d2433;background:#fafaf7}
h1{font-size:22px}section{background:#fff;border:1px solid #ddd;border-radius:10px;padding:16px 20px;margin:18px 0}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}@media(max-width:820px){.pair{grid-template-columns:1fr}}
article{border:1px solid #e4e4e4;border-radius:8px;padding:10px 14px}h4{margin:10px 0 2px;font-size:14px}ul{margin:0 0 6px;padding-left:18px}
pre{white-space:pre-wrap;font-size:12px;max-height:320px;overflow:auto;background:#f4f4f0;padding:8px}.scores label{display:block;margin:3px 0}
textarea{width:100%;min-height:48px;margin-top:8px}.ask{background:#f1f5fb;padding:8px;border-radius:6px}button{font-size:15px;padding:8px 14px}
</style></head><body><h1>Revisão cega · síntese executiva por templates × modelo local</h1>
<p>Para cada caso, leia o pedido, consulte o contrato se precisar e avalie as sínteses A e B de 1 a 5 em cada dimensão. A ordem foi sorteada por caso. Não abra <code>blind-key.json</code> antes de terminar. Ao final, exporte as respostas e salve o arquivo como <code>docs/experiment/blind-review-answers.json</code>.</p>
<p><strong>Rubrica:</strong> clareza (direta e priorizada), relevância (responde ao pedido), próximos passos (acionáveis e proporcionais à evidência), incerteza (ressalvas certas, sem exagero nem cautela excessiva). Avalie utilidade para decisão, não fluência nem tamanho do texto.</p>
${sections.join('\n')}
<p><button id="export">Exportar respostas (JSON)</button></p><textarea id="out" rows="8" readonly></textarea>
<script>
document.getElementById('export').onclick = () => {
  const answers = {};
  for (const s of document.querySelectorAll('select')) { const a = answers[s.dataset.case] ??= {A: {}, B: {}}; a[s.dataset.side][s.dataset.dim] = s.value ? Number(s.value) : null; }
  for (const id of Object.keys(answers)) { answers[id].preferencia = document.querySelector('input[name="pref-' + id + '"]:checked')?.value ?? null; answers[id].nota = document.querySelector('textarea[data-note="' + id + '"]').value; }
  const text = JSON.stringify({revisor: '', respondidoEm: new Date().toISOString(), respostas: answers}, null, 1);
  document.getElementById('out').value = text;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type: 'application/json'})); a.download = 'blind-review-answers.json'; a.click();
};
</script></body></html>`;
  await writeFile(new URL('blind-review.html', docs), html);
  await writeFile(new URL('blind-key.json', docs), JSON.stringify({aviso: 'Não abrir antes de concluir a revisão cega.', modelo: model, chave: key}, null, 2) + '\n');
  console.log('Pacote cego com', Object.keys(key).length, 'casos');
}

async function score(answersPath) {
  const {modelo, chave} = JSON.parse(await readFile(new URL('blind-key.json', docs), 'utf8'));
  const {respostas, revisor = ''} = JSON.parse(await readFile(answersPath, 'utf8'));
  const ia = /gpt|claude|gemini|llama|qwen|modelo|ia\b|ai\b/i.test(revisor);
  let prefLLM = 0, prefBase = 0, ties = 0; const llm = [], base = [];
  for (const [caseId, a] of Object.entries(respostas)) {
    const sides = chave[caseId]; if (!sides) continue;
    const llmSide = sides.A === modelo ? 'A' : 'B'; const baseSide = llmSide === 'A' ? 'B' : 'A';
    if (a.preferencia === 'empate') ties += 1; else if (a.preferencia === llmSide) prefLLM += 1; else if (a.preferencia === baseSide) prefBase += 1;
    const avg = s => { const v = Object.values(a[s]).filter(x => typeof x === 'number'); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null; };
    if (avg(llmSide) !== null) llm.push(avg(llmSide)); if (avg(baseSide) !== null) base.push(avg(baseSide));
  }
  const m = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
  const result = {[modelo]: {revisor, revisorTipo: ia ? 'ia' : 'humano', casos: Object.keys(chave).length, preferenciaModelo: prefLLM, preferenciaBaseline: prefBase, empates: ties,
    mediaModelo: m(llm), mediaBaseline: m(base), pass: prefLLM >= 8 && m(llm) !== null && m(llm) - m(base) >= 0.5}};
  await writeFile(new URL('blind-review-scored.json', docs), JSON.stringify(result, null, 2) + '\n');
  console.log(result);
}

const [cmd, a, b] = process.argv.slice(2);
if (cmd === 'build') await build(a, b); else if (cmd === 'score') await score(a);
