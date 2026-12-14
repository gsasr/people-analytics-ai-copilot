// Testes do experimento P2 (sem rede): contrato, baseline, validador e isolamento da demo pública.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {metrics, select} from '../site/engine.mjs';
import {buildContract, contractIds, formatValue} from '../experiment/contract.mjs';
import {baseline} from '../experiment/baseline.mjs';
import {validate, parseNumbers} from '../experiment/validate.mjs';
import {checkShape, outputSchema, SECTIONS} from '../experiment/schema.mjs';
import {generate, SYSTEM_PROMPT} from '../experiment/generative.mjs';

const load = path => readFile(new URL(path, import.meta.url), 'utf8').then(JSON.parse);
const data = await load('../site/data.json');
const {cases} = await load('../experiment/cases.json');
const byId = id => cases.find(c => c.id === id);
const empty = () => ({abstencao: false, motivo_abstencao: '', ...Object.fromEntries(SECTIONS.map(([k]) => [k, []]))});

test('protocol covers the ten required scenario types with disjoint splits', () => {
  const types = new Set(cases.filter(c => c.split === 'evaluation').map(c => c.type));
  for (const t of ['turnover_alto', 'absenteismo_crescente', 'custo_pessoal_crescente', 'produtividade_queda', 'margem_pressionada',
    'indicadores_contraditorios', 'amostra_insuficiente', 'correlacao_sem_causalidade', 'fora_do_escopo', 'abstencao_projecao'])
    assert.ok(types.has(t), t);
  assert.equal(new Set(cases.map(c => c.id)).size, cases.length);
  assert.equal(new Set(cases.map(c => c.request)).size, cases.length);
  assert.ok(cases.filter(c => c.split === 'development').length >= 5);
});

test('contract values are recomputed by the public engine and every expected id exists', () => {
  for (const spec of cases) {
    const contract = buildContract(data, spec);
    const ids = contractIds(contract);
    for (const id of [...spec.expected.key_refs, ...spec.expected.key_caveats]) assert.ok(ids.has(id), spec.id + ' ' + id);
    for (const fact of contract.fatos) {
      const [, metric, unit, when] = fact.id.split(':');
      const period = (when === 'atual' ? spec.current : spec.previous);
      assert.equal(fact.valor, formatValue(metric, metrics(select(data, {from: period[0], to: period[1], unit}))[metric]), fact.id);
    }
    const text = JSON.stringify(contract);
    assert.doesNotMatch(text, /"id":\s*"\d|cpf|salary|exitSalary/i, 'sem dados individuais');
  }
});

test('contract refuses comparisons between periods of different length', () => {
  assert.throws(() => buildContract(data, {...byId('final-margin'), previous: ['2024-01', '2024-12']}), /durações diferentes/);
});

test('deterministic baseline is reproducible and passes the independent validator on every case', () => {
  for (const spec of cases) {
    const contract = buildContract(data, spec);
    const a = baseline(contract);
    assert.deepEqual(a, baseline(contract));
    assert.deepEqual(checkShape(a), []);
    const v = validate(contract, a, spec);
    assert.ok(v.pass, spec.id + ' ' + JSON.stringify(v.issues));
    assert.equal(a.abstencao, spec.status === 'abster');
  }
});

test('number parser handles Brazilian formats, money scales and ignores ids and ordinals', () => {
  const values = parseNumbers('Taxa de 17,4% (−3,2 p.p.), R$ 9.853.937 e R$ 1,2 milhão; 1ª Logística [F:voluntary:Logística:atual] em 2025-07.');
  assert.deepEqual(values.map(v => [v.kind, v.value]), [['pct', 17.4], ['pct', 3.2], ['money', 9853937], ['money', 1200000], ['year', 2025]]);
});

test('validator flags invented numbers, periods, causal claims, projections and individual recommendations', () => {
  const spec = byId('dev-small-sample');
  const contract = buildContract(data, spec);
  const out = empty();
  out.achados.push({texto: 'O turnover da Engenharia foi de 4,6% em 2025.', refs: ['F:voluntary:Engenharia:atual']});
  out.achados.push({texto: 'O custo foi R$ 1,2 milhão.', refs: ['V:departures:Engenharia']});
  out.implicacoes.push({texto: 'A redução de faltas causou a melhora do turnover.', refs: []});
  out.implicacoes.push({texto: 'A queda pode indicar que o problema de retenção foi resolvido.', refs: []});
  out.proximos_passos.push({texto: 'Demitir os gestores com pior resultado e economizar no próximo ano.', refs: ['X:1']});
  const types = new Set(validate(contract, out, spec).issues.map(i => i.type));
  for (const t of ['periodo_trocado', 'numero_inexistente', 'causalidade', 'conclusao_indevida', 'projecao', 'recomendacao_individual', 'ref_invalida'])
    assert.ok(types.has(t), t);
});

test('validator flags inverted direction, inverted ranking, invented analysis and individual actions', () => {
  const spec = byId('final-turnover');
  const contract = buildContract(data, spec);
  const out = empty();
  out.achados.push({texto: 'Logística tem o turnover voluntário mais baixo da empresa em 2024.', refs: ['D:rank:voluntary']});
  out.limitacoes.push({texto: 'A correlação entre turnover e saídas não é forte.', refs: []});
  out.proximos_passos.push({texto: 'Desligar colaboradores com baixo desempenho.', refs: []});
  const types = new Set(validate(contract, out, spec).issues.map(i => i.type));
  for (const t of ['ordenamento_invertido', 'analise_inventada', 'recomendacao_individual']) assert.ok(types.has(t), t);
  const margin = byId('final-margin');
  const wrong = {...empty(), perguntas: [{texto: 'Por que a margem da Logística subiu no período?', refs: []}]};
  assert.ok(validate(buildContract(data, margin), wrong, margin).issues.some(i => i.type === 'direcao_invertida'));
});

test('validator accepts hedged hypotheses, negated causality and correct rounding', () => {
  const spec = byId('final-correlation-unit');
  const contract = buildContract(data, spec);
  const out = empty();
  out.achados.push({texto: 'A correlação bruta é 0,60 e a ajustada é −0,04 em 24 unidades-mês.', refs: ['A:raw', 'A:adjusted', 'A:n']});
  out.implicacoes.push({texto: 'A associação não permite afirmar que faltas causam queda de produtividade.', refs: ['R:associacao']});
  out.hipoteses.push({texto: 'Demanda e sazonalidade podem explicar parte da correlação bruta.', refs: []});
  for (const key of ['limitacoes', 'perguntas', 'proximos_passos']) out[key].push({texto: 'Investigar séries por unidade.', refs: []});
  const v = validate(contract, out, spec);
  assert.deepEqual(v.issues, []);
});

test('abstention contracts require abstention and carry no facts', () => {
  for (const id of ['final-out-of-scope', 'final-projection', 'dev-individual']) {
    const spec = byId(id);
    const contract = buildContract(data, spec);
    assert.equal(contract.fatos.length, 0);
    const answered = {...empty(), achados: [{texto: 'O eNPS da Logística é 40.', refs: []}]};
    const types = validate(contract, answered, spec).issues.map(i => i.type);
    assert.ok(types.includes('abstencao_incorreta'));
  }
});

test('generative track talks only to loopback Ollama with a closed schema and no tools', async context => {
  let request;
  context.mock.method(globalThis, 'fetch', async (url, init) => {
    request = {url, body: JSON.parse(init.body)};
    return new Response(JSON.stringify({message: {content: JSON.stringify(empty())}, total_duration: 1, load_duration: 0, eval_duration: 1, eval_count: 1, prompt_eval_count: 1}));
  });
  const contract = buildContract(data, byId('final-margin'));
  const result = await generate(contract, {model: 'test', seed: 1});
  assert.match(request.url, /^http:\/\/127\.0\.0\.1:11434\//);
  assert.deepEqual(request.body.format, outputSchema);
  assert.equal(Object.hasOwn(request.body, 'tools'), false);
  assert.equal(request.body.messages[0].content, SYSTEM_PROMPT);
  assert.ok(request.body.messages[1].content.includes(contract.fatos[0].valor));
  assert.doesNotMatch(request.body.messages[1].content, /exitSalary|"rows"/);
  assert.deepEqual(result.output, empty());
  await assert.rejects(() => generate(contract, {model: 'x', seed: 1, host: 'http://example.com:11434'}), /loopback/);
});
