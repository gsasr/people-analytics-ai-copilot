// Formato comum de saída das duas trilhas (templates e LLM).
// A seção define o tipo epistêmico de cada afirmação: fato, hipótese, pergunta ou recomendação.
export const SECTIONS = [
  ['achados', 'Principais achados observados', 'fato'],
  ['implicacoes', 'Possíveis implicações operacionais', 'hipótese'],
  ['limitacoes', 'Limitações das evidências', 'fato'],
  ['hipoteses', 'Hipóteses que merecem investigação', 'hipótese'],
  ['perguntas', 'Perguntas para a liderança', 'pergunta'],
  ['proximos_passos', 'Próximos passos proporcionais às evidências', 'recomendação'],
];

const item = {type: 'object', additionalProperties: false, required: ['texto', 'refs'],
  properties: {texto: {type: 'string'}, refs: {type: 'array', items: {type: 'string'}}}};

export const outputSchema = {
  type: 'object', additionalProperties: false,
  required: ['abstencao', 'motivo_abstencao', ...SECTIONS.map(s => s[0])],
  properties: {
    abstencao: {type: 'boolean'},
    motivo_abstencao: {type: 'string'},
    ...Object.fromEntries(SECTIONS.map(([key]) => [key, {type: 'array', items: item}])),
  },
};

// Verificação estrutural independente do formato (sem confiar no gerador).
export function checkShape(output) {
  const problems = [];
  if (!output || typeof output !== 'object' || Array.isArray(output)) return ['saída não é objeto'];
  const allowed = new Set(['abstencao', 'motivo_abstencao', ...SECTIONS.map(s => s[0])]);
  for (const key of Object.keys(output)) if (!allowed.has(key)) problems.push('campo extra: ' + key);
  if (typeof output.abstencao !== 'boolean') problems.push('abstencao ausente');
  if (typeof output.motivo_abstencao !== 'string') problems.push('motivo_abstencao ausente');
  for (const [key] of SECTIONS) {
    if (!Array.isArray(output[key])) { problems.push('seção ausente: ' + key); continue; }
    for (const entry of output[key])
      if (!entry || typeof entry.texto !== 'string' || !Array.isArray(entry.refs) || entry.refs.some(r => typeof r !== 'string'))
        problems.push('item malformado em ' + key);
  }
  return problems;
}

export function render(output, {title} = {}) {
  const lines = title ? ['### ' + title, ''] : [];
  if (output.abstencao) lines.push('**Abstenção:** ' + output.motivo_abstencao, '');
  for (const [key, label, kind] of SECTIONS) {
    const entries = output[key] ?? [];
    if (!entries.length) continue;
    lines.push('**' + label + '** _(' + kind + ')_');
    for (const entry of entries) lines.push('- ' + entry.texto + (entry.refs.length ? ' `[' + entry.refs.join(', ') + ']`' : ''));
    lines.push('');
  }
  return lines.join('\n');
}
