# People Analytics AI Copilot

**Gabriel Santa Rosa · Applied AI Portfolio**
[Aplicação no GitHub Pages](https://gsasr.github.io/people-analytics-ai-copilot/) · [Português](#português) · [English](#english)

## Português

Laboratório pessoal de People Analytics para examinar indicadores de pessoas, produtividade, custo de pessoal, crescimento e margem no histórico da **Lume Circuitos**, empresa brasileira fictícia com cerca de 850 colaboradores, cinco unidades e 24 meses de dados. A aplicação oferece visão executiva, filtros, exploração, copiloto de consultas, simulação e transparência. Os valores são calculados na hora sobre agregados sintéticos.

Demonstre oito casos pela aba Copiloto, incluindo turnover por unidade, faltas, custo de saídas, redução hipotética, produtividade e custo, análise de confundimento, ausência de evidência e solicitação individual. Os cenários econômicos tratam custo bruto de saídas e excluem a avaliação de programas. As respostas exibem operação, parâmetros, população de análise e fórmulas.

- [Arquitetura e decisões](docs/architecture.md)
- [Dicionário de dados e indicadores](docs/data.md)
- [Metodologia estatística](docs/statistics.md)
- [Segurança, governança e independência](docs/governance.md)
- [Avaliação reproduzível](docs/evaluation.md)
- [Experimento P2: síntese executiva generativa × templates](docs/experiment/results.md) — hipótese não confirmada; a demo pública não foi alterada

### Executar localmente

Python 3.12+ e Node.js 22+. Para publicar ou servir a documentação estática, gere HTML a partir dos arquivos Markdown.

```sh
python scripts/build_docs.py
python -m http.server 8000 --bind 127.0.0.1 --directory site
```

Acesse [localhost:8000](http://127.0.0.1:8000). A demo não depende de Ollama, cadastro ou chave.

```sh
python scripts/generate.py
python tests/reference.py
node --test tests/copilot.test.mjs
node scripts/evaluate.mjs
```

### Inferência local opcional

Com Ollama instalado e em execução, o modelo classifica a intenção com saída JSON limitada. Cálculos e respostas numéricas continuam no motor determinístico. O CLI usa o recorte padrão de janeiro a dezembro de 2025 e aceita uma unidade ou ano explícito na pergunta.

```sh
ollama pull qwen2.5:1.5b
node scripts/ask.mjs "Qual é o custo das saídas voluntárias em Logística?"
node scripts/model-eval.mjs qwen2.5:1.5b 4
```

### Experimento de síntese generativa (opcional, local)

O experimento P2 compara uma síntese executiva por templates com modelos locais via Ollama, usando o mesmo contrato de dados. Não faz parte da demo pública.

```sh
node --test tests/experiment.test.mjs
node experiment/run.mjs evaluation "qwen2.5:3b@11+22+33,qwen2.5:1.5b@11"
node experiment/report.mjs docs/experiment/runs/evaluation.jsonl docs/experiment/results.json docs/experiment/cases
```

### Evidências visuais

[Desktop](docs/evidence/desktop.png) · [Mobile](docs/evidence/mobile.png) · [Copiloto](docs/evidence/copiloto.png) · [Vídeo demonstrativo](docs/evidence/demonstracao.webm)

## English

A personal People Analytics lab linking workforce signals to operational productivity, labor costs, growth, and margin. It uses a reproducible fictional Brazilian business with five units, approximately 850 employees, and a 24-month history.

The public application includes an executive overview, interactive comparison and cohort charts, a deterministic natural-language query router with traceable answers, a historical sensitivity analysis, and documentation. The optional local Ollama path classifies requests into an allowlist. The shared deterministic engine calculates and explains all figures. Executive scenarios cover descriptive findings, unsupported requests, and boundaries on individual employment decisions.

Use the local commands above to run the app and reproduce the quantitative checks. Python/SQLite independently checks the public JavaScript engine. Development examples and the final benchmark are separate. The simulator expresses a conditional gross historical amount under two editable assumptions. Its outputs carry no causal or predictive interpretation.

This is an independent educational portfolio project. All worker and business values are fictional. The source code is available under the [MIT License](LICENSE).
