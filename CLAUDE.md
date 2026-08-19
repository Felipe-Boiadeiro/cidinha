# Skills disponíveis neste projeto

Este projeto não tem skills próprias (`.claude/skills`) — as skills abaixo vêm do
nível de usuário (`~/.claude/skills`) e de plugins habilitados, e já funcionam
automaticamente aqui. Esta lista serve como referência rápida do que existe e
quando usar.

## Regra de utilização

- **Antes de iniciar qualquer pedido novo do usuário** (exceto perguntas
  simples/diretas que não envolvem trabalho), mostrar uma pergunta de múltipla
  escolha (tool `AskUserQuestion`) oferecendo as skills mais relevantes para
  aquele pedido, para o usuário escolher quais usar antes de agir.
- Antes de começar um trabalho que bate com a descrição de uma skill, invoque-a
  com a tool `Skill` **antes** de agir — não improvise um fluxo equivalente na mão.
- Use apenas skills que constam nesta lista (ou na listagem `<system-reminder>`
  do momento). Nunca "chute" o nome de uma skill.
- Quando o usuário digitar `/<nome-da-skill>`, isso é uma invocação direta —
  chame a skill correspondente.
- Se duas skills parecem cobrir a mesma tarefa, prefira a mais específica ao
  contexto atual (ex.: `code-review` para revisar um diff pontual vs.
  `engineering:code-review` se o fluxo de engenharia completo for necessário).
- `brainstorming` é obrigatória antes de qualquer trabalho criativo novo
  (criar feature, componente, comportamento) — não pular para implementação direto.
- `using-superpowers` deve orientar como as demais skills são descobertas e
  usadas ao longo da sessão.
- `verification-before-completion` é obrigatória antes de declarar qualquer
  tarefa como concluída, corrigida ou passando — rodar verificação real primeiro.
- `test-driven-development` é obrigatória antes de escrever código de
  implementação para feature ou bugfix — escrever o teste primeiro.

## Fluxo de trabalho / metodologia

| Skill | Quando usar |
|---|---|
| `brainstorming` | Antes de qualquer criação de feature, componente ou comportamento novo |
| `using-superpowers` | Início de qualquer conversa — como descobrir e usar skills |
| `writing-plans` | Ao ter um spec/requisito multi-etapas, antes de mexer no código |
| `executing-plans` | Executar um plano escrito em uma sessão separada, com checkpoints |
| `subagent-driven-development` | Executar um plano com tarefas independentes na sessão atual |
| `dispatching-parallel-agents` | 2+ tarefas independentes, sem estado compartilhado |
| `using-git-worktrees` | Iniciar feature isolada do workspace atual |
| `finishing-a-development-branch` | Implementação completa, testes passando — decidir como integrar |
| `test-driven-development` | Antes de escrever código de feature/bugfix |
| `systematic-debugging` | Qualquer bug, teste falhando ou comportamento inesperado, antes de propor fix |
| `verification-before-completion` | Antes de declarar trabalho concluído/corrigido/passando |
| `requesting-code-review` | Ao concluir tarefas ou features, antes de merge |
| `receiving-code-review` | Ao receber feedback de review, antes de implementar sugestões |
| `code-review` | Revisar diff atual, PR ou branch (correção + simplificação) |
| `simplify` | Revisar código alterado por reuso/simplificação/eficiência (sem caçar bugs) |
| `writing-skills` | Criar, editar ou validar skills novas |
| `task-observer` | Durante qualquer sessão multi-etapas — captura padrões e melhorias de skill |
| `find-skills` | Usuário pergunta "como faço X" ou procura uma skill existente |

## Design / UI / Frontend

| Skill | Quando usar |
|---|---|
| `impeccable` | Desenhar, redesenhar, revisar ou polir qualquer interface frontend |
| `ui-styling` | Construir UI com shadcn/ui, Tailwind, dark mode, design system |
| `ui-ux-pro-max` | Inteligência de UI/UX: paletas, tipografia, ícones, gráficos, stacks |
| `design` | Identidade de marca, tokens, logo, CIP, banners, ícones, slides, social |
| `design-system` | Arquitetura de tokens (primitive→semantic→component), specs de componente |
| `brand` | Voz de marca, identidade visual, consistência de marca |
| `banner-design` | Banners para redes sociais, ads, hero de site, impresso |
| `dataviz` | Antes de criar qualquer gráfico, dashboard ou visualização de dados |
| `slides` | Apresentações HTML estratégicas com Chart.js e design tokens |
| `artifact-design` | Antes de escrever qualquer Artifact (HTML/Markdown) |
| `artifact-diagramming` | Diagramas dentro de Artifacts (SVG inline) |
| `artifact-capabilities` | Artifact que precisa de dados ao vivo, estado compartilhado, etc. |

## Documentos / arquivos

| Skill | Quando usar |
|---|---|
| `anthropic-skills:docx` | Criar, ler ou editar arquivos Word (.docx/.dotx) |
| `anthropic-skills:pdf` | Qualquer operação com PDF (extrair, unir, dividir, OCR, etc.) |
| `anthropic-skills:pptx` | Qualquer operação com PowerPoint (.pptx/.potx) |
| `anthropic-skills:xlsx` | Qualquer operação com planilha (.xlsx/.csv/.tsv) |

## Engenharia

| Skill | Quando usar |
|---|---|
| `engineering:architecture` | Criar/avaliar ADR, escolher entre tecnologias |
| `engineering:code-review` | Revisar PR/diff por segurança, performance, correção |
| `engineering:debug` | Sessão estruturada de debug (reproduzir → isolar → diagnosticar → corrigir) |
| `engineering:deploy-checklist` | Checklist pré-deploy, migrations, feature flags |
| `engineering:documentation` | Escrever docs técnicas, README, runbook |
| `engineering:incident-response` | Incidente em produção, triagem, postmortem |
| `engineering:standup` | Gerar update de standup a partir de atividade recente |
| `engineering:system-design` | Desenhar sistemas, serviços, APIs, modelagem de dados |
| `engineering:tech-debt` | Identificar/priorizar débito técnico |
| `engineering:testing-strategy` | Desenhar estratégia e plano de testes |
| `security-review` | Revisão de segurança das mudanças pendentes na branch |

## Produtividade

| Skill | Quando usar |
|---|---|
| `productivity:memory-management` | Sistema de memória de trabalho (CLAUDE.md + memory/) |
| `productivity:start` | Inicializar o sistema de produtividade / dashboard |
| `productivity:task-management` | Gerenciar tarefas via TASKS.md |
| `productivity:update` | Sincronizar tarefas e atualizar memória |

## Utilitários / configuração

| Skill | Quando usar |
|---|---|
| `update-config` | Configurar o harness via settings.json (hooks, permissions, env vars) |
| `keybindings-help` | Customizar atalhos de teclado (~/.claude/keybindings.json) |
| `fewer-permission-prompts` | Reduzir prompts de permissão recorrentes |
| `loop` | Rodar um prompt/slash command em intervalo recorrente |
| `schedule` | Criar/gerenciar agentes agendados (cron) |
| `run` | Rodar e visualizar o app do projeto (build, servidor, screenshot) |
| `init` | Inicializar um CLAUDE.md novo documentando a base de código |
| `claude-api` | Referência da API Claude/Anthropic SDK (modelos, preços, streaming, tools) |
| `claude-code-guide` (agente) | Dúvidas sobre o próprio Claude Code, SDK, API, hooks, MCP |
| `anthropic-skills:consolidate-memory` | Passe reflexivo sobre arquivos de memória (mesclar duplicados) |
| `anthropic-skills:explain-usage` | Explicar para onde foram os tokens da sessão |
| `anthropic-skills:schedule` | Criar/atualizar tarefa agendada |
| `anthropic-skills:setup-cowork` | Setup guiado do Cowork (plugins, ferramentas, skill de teste) |
