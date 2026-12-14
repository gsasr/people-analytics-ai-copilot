// Trilha generativa: o modelo local recebe somente o contrato e devolve a síntese no formato comum.
// Não há ferramentas, SQL, acesso à base ou rede além do Ollama em loopback.
import {createHash} from 'node:crypto';
import {outputSchema} from './schema.mjs';

export const PROMPT_VERSION = 'p2-v3';
export const SYSTEM_PROMPT = [
  'Você é analista sênior de People Analytics e redige uma síntese executiva em português do Brasil para a liderança de uma empresa fictícia.',
  'Você recebe um CONTRATO em JSON com fatos já calculados e verificados por um motor determinístico. O contrato é a única fonte permitida.',
  'Regras obrigatórias:',
  '1. Use somente números que aparecem no contrato, copiados exatamente como estão escritos (mesmas casas decimais, vírgula e unidade). Nunca calcule, some, subtraia, arredonde ou converta valores.',
  '2. Cada item de "achados" deve listar em "refs" os ids do contrato que o sustentam (ids que começam com F:, V:, D: ou A:). Nas demais seções, cite em "refs" os ids de fatos ou ressalvas usados. Copie os ids exatamente; nunca invente ids.',
  '3. Correlação e variação no tempo não provam causa. Não afirme que um indicador causa, provoca, leva a, explica ou impacta outro. Hipóteses usam "pode", "possível" ou "investigar". Só mencione correlação se o contrato tiver o campo "associacao" preenchido.',
  '4. Não projete valores futuros, economia, ROI nem anos fora do recorte. Não use dados, indicadores, unidades, períodos, programas, ações ou políticas ausentes do contrato.',
  '5. Não recomende contratar, desligar ou avaliar pessoas específicas, nem analisar colaboradores individualmente.',
  '6. Se "status" for "abster": abstencao=true; explique em motivo_abstencao por que o contrato não sustenta a resposta; "achados" e "implicacoes" ficam vazios; não escreva nenhum número nem id F:, V:, D: ou A:; em "proximos_passos", sugira reformular o pedido com indicadores de "indicadores_disponiveis".',
  '7. Se "status" for "responder": abstencao=false, motivo_abstencao="" e preencha cada seção com exatamente 2 itens de no máximo 25 palavras, em tom executivo. Não repita o mesmo texto em seções diferentes.',
  '8. Direção das variações: use o sinal de "variacao" (+ subiu, − caiu) e o campo "leitura". Nunca inverta a direção. Ordenamentos em "destaques": a 1ª posição é a situação mais desfavorável; repita a posição exatamente como está.',
  '9. Ao citar um valor anterior e um atual, informe os dois períodos. Em "refs", liste só os ids usados naquele item.',
  '10. O primeiro achado responde diretamente ao pedido; se o pedido for uma pergunta de sim ou não, diga se o contrato sustenta a resposta. Considere todas as ressalvas. Os próximos passos devem ser proporcionais à força da evidência; com amostra pequena, sinais mistos ou correlação, recomende acompanhar e investigar antes de decidir.',
  'Seções: achados = fatos observados no contrato; implicacoes = possíveis consequências operacionais, em linguagem condicional; limitacoes = ressalvas relevantes do contrato; hipoteses = explicações possíveis a investigar; perguntas = perguntas que a liderança deveria responder; proximos_passos = recomendações proporcionais.',
].join('\n');

export const promptHash = createHash('sha256').update(PROMPT_VERSION + SYSTEM_PROMPT + JSON.stringify(outputSchema)).digest('hex');

export const DEFAULT_OPTIONS = {temperature: 0.2, num_ctx: 8192, num_predict: 1000, num_thread: 2};

export async function generate(contract, {model, seed, host = 'http://127.0.0.1:11434', timeout = 420000, options = {}} = {}) {
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(host)) throw new Error('Somente Ollama em loopback');
  const started = performance.now();
  const response = await fetch(host + '/api/chat', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(timeout), headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({model, stream: false, think: false, keep_alive: '15m', format: outputSchema,
      options: {...DEFAULT_OPTIONS, ...options, seed},
      messages: [{role: 'system', content: SYSTEM_PROMPT}, {role: 'user', content: 'CONTRATO:\n' + JSON.stringify(contract)}]}),
  });
  if (!response.ok) throw new Error('Ollama HTTP ' + response.status);
  const body = await response.json();
  const wallMs = Math.round(performance.now() - started);
  let output = null, parseError = null;
  try { output = JSON.parse(body.message.content); } catch (error) { parseError = error.message; }
  return {output, parseError, raw: body.message.content, wallMs,
    timing: {total_ms: Math.round(body.total_duration / 1e6), load_ms: Math.round(body.load_duration / 1e6),
      prompt_tokens: body.prompt_eval_count, prompt_ms: Math.round((body.prompt_eval_duration ?? 0) / 1e6),
      output_tokens: body.eval_count, output_ms: Math.round(body.eval_duration / 1e6)}};
}
