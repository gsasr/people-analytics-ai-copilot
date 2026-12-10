# Arquitetura e decisões

## Fluxo

```
Python e seed versionada → eventos fictícios de vínculo → agregados JSON
                                                       ↓
                                            GitHub Pages · HTML/CSS/JS
                                                       ↓
Pergunta → validação → intenção autorizada → motor analítico → fatos e fórmulas
                                                       ↑
Ollama local → JSON com enum de intenção ──────────────┘

Eventos fictícios → SQLite parametrizado + estatística Python → comparação em CI
```

## Decisões

| Decisão | Justificativa e custo |
| --- | --- |
| JavaScript nativo no navegador | O site calcula 120 células unidade-mês em memória. Dispensa servidor, dependência de execução, credenciais e processo de build JavaScript. |
| GitHub Pages via Actions | Hospeda somente o diretório estático com HTTPS. Python e Ollama ficam fora do caminho público. |
| Python padrão para geração e SQLite para a referência | São interoperáveis com Node e funcionam sem pacotes adicionais. O verificador em SQL não importa a implementação JavaScript. |
| DuckDB avaliado | Agregados pequenos e operações fixas tornam WebAssembly, extensão ou serviço de banco adicionais desnecessários. DuckDB pode ser útil em volumes maiores ou formatos colunares. |
| Duas rotas de interpretação | A pública usa regras e filtros. A local envia somente a pergunta e o contrato de intenção ao Ollama. Ambas usam a mesma função de consulta e renderização de fatos. |
| Explicações por texto revisável | Os números, fórmulas e ressalvas saem de funções determinísticas. O modelo local produz apenas um rótulo, com esquema e verificação. |
| Sem filas, serviços ou credenciais | A demonstração pública funciona em hospedagem estática. Nenhum componente precisa de API paga, cadastro ou login para uso. |

## Fronteiras

O artefato público contém agregados, código e documentação. O servidor Ollama é consultado exclusivamente em loopback pelo CLI. Os testes de browser usam Chromium. As consultas SQLite têm parâmetros vinculados para período e unidade e identificadores internos fixos para as duas segmentações autorizadas.
