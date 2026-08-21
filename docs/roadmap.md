# Roadmap de Implementação — Cidinha Multimarcas

> Fases adaptadas à arquitetura definida em [Architecture Overview](architecture/overview.md).
> Nenhuma fase começa antes da aprovação explícita da documentação pelo
> responsável do projeto (ver [Constitution](constitution.md) e regra
> fundamental do escopo original).

## Fase 0 — Documentação *(esta fase)*

- [x] Análise integral de `D:\projeto_cidinha\design` e `D:\projeto_cidinha\logos`
- [x] Constitution
- [x] SDD
- [x] Arquitetura (overview + 10 ADRs + diagramas)
- [x] Design System
- [x] Modelagem de dados (domain model)
- [x] Roadmap
- [x] Open Questions
- [ ] **Aprovação explícita do responsável do projeto** — bloqueia todas as fases seguintes

## Fase 1 — Fundação + Vitrine ✅ *(entregue)*

> Escopo redefinido em [ADR-011](architecture/decisions.md#adr-011-redefinição-do-escopo-da-fase-1-fundação--vitrine).
> A Home entra nesta fase (em vez da Fase 2) e a infraestrutura de dados sai
> para a Fase 2 — a entrega é uma vitrine real e verificável, sem depender de
> contratação de serviços externos.

- Setup do projeto Next.js (App Router, TypeScript, Tailwind)
- Configuração de lint/format/typecheck
- Tokens do Design System aplicados ao Tailwind (cores validadas por
  contraste, tipografia Playfair Display + Nunito Sans — ver mudança de
  fonte de corpo em [Design System §2](design-system/design-system.md#2-tipografia)
  —, escala de espaçamento)
- Componentes base: `Button`, `Input`, `Badge`, `Card`, `Icon`
- Camada de dados tipada com seed em memória, usando **as mesmas formas** do
  [Domain Model](domain/domain-model.md) (`Product`, `ProductVariant`,
  `Brand`, `Category`) — substituída por Prisma na Fase 2 sem alterar as
  assinaturas consumidas pela UI
- **Home completa e responsiva:** `AnnouncementBar`, `Header` (nav + busca +
  conta/favoritos/carrinho), `Hero`, `BenefitsSection`, `CategoryShowcase`,
  `ProductGrid` (destaques), `PromotionBanner`, `BrandSection`,
  `InstitutionalSection`, `Footer`
- Estados de UI reais: hover, focus, loading, vazio, erro
- SEO base: metadata, Open Graph, HTML semântico, headings hierárquicos
- Manifesto `ASSETS.md` de assets provisórios — ver
  [ADR-012](architecture/decisions.md#adr-012-estratégia-de-assets-visuais-na-fase-inicial)

## Fase 2 — Dados e Catálogo

> Recebe a infraestrutura que saiu da Fase 1 (ADR-011).
>
> **Parcialmente entregue sobre seed:** catálogo, categoria, marca, produto,
> busca, filtros, ordenação, paginação e favoritos já existem, rodando sobre
> a camada de dados em memória. O que resta desta fase é trocar a origem dos
> dados — as assinaturas de consulta não mudam, então a UI não é reescrita.

- [ ] Provisionamento de infraestrutura: Neon (Postgres), Upstash (Redis),
  Cloudflare R2 — ver [ADR-009](architecture/decisions.md#adr-009-hospedagem-e-deploy).
  **É o único item que falta para ligar a Fase 2.** Todo o resto do caminho de
  dados está construído e verificado em Postgres real
- [x] Schema Prisma a partir do [Domain Model](domain/domain-model.md), com
  migration versionada — 20 tabelas em `prisma/`. **Executada e verificada em
  Postgres 16 real** (container descartável): restrições `CHECK` rejeitam nota
  fora de 1–5, quantidade não positiva e estoque negativo; a unicidade impede
  avaliação duplicada; a busca full-text encontra "ambar" para "Âmbar". Falta
  só a string de conexão para rodar `prisma migrate deploy`
- [ ] Autenticação (Auth.js) com RBAC — ver [ADR-004](architecture/decisions.md#adr-004-autenticação-e-autorização)
- [x] Substituição da camada de seed por consultas reais (sem alterar a UI) —
  **entregue e verificada**. `CatalogRepository` com duas implementações e
  seletor por `DATABASE_URL`; a mesma suíte de contrato (9 casos) julga as
  duas, então não podem divergir em silêncio. Com o banco ligado, o site serve
  do Postgres sem nenhuma alteração de página. `prisma/seed.ts` popula o banco
  a partir da mesma fonte da vitrine, de forma idempotente
- [x] Modelos `Brand`, `Category`, `Product`, `ProductVariant`, `ProductImage`,
  `Inventory` — no schema, na migration e consumidos pelo repositório Prisma
- [x] Páginas de listagem (catálogo, categoria, marca) — sobre seed
- [x] Página de produto (galeria, variações, avaliações) — sobre seed.
  Avaliações entregues no **estado vazio**: a loja está abrindo e ainda não
  recebeu nenhuma. As notas fictícias do seed (`4,7 · 128 avaliações`) foram
  removidas por não terem lastro — ver `src/modules/reviews/reviews-seed.ts`
- [ ] Busca full-text (Postgres) — hoje em memória, com a mesma assinatura — ver [ADR-008](architecture/decisions.md#adr-008-estratégia-de-busca).
  A coluna `tsvector` e o índice GIN já estão na migration, com configuração
  `portuguese_unaccent` própria: sem ela, quem digitasse "ambar" não achava
  "Âmbar" — verificado em banco real
- [x] Filtros e ordenação
- [x] Favoritos — hoje em localStorage

## Fase 3 — Experiência de compra

- Carrinho (visitante + autenticado, com merge no login)
- Checkout completo (identificação → endereço → frete → pagamento →
  confirmação)
- Integração Melhor Envio ([ADR-006](architecture/decisions.md#adr-006-cálculo-e-contratação-de-frete))
- Integração Mercado Pago ([ADR-005](architecture/decisions.md#adr-005-gateway-de-pagamento))
- Área do cliente (endereços, histórico de pedidos)
- E-mails transacionais de confirmação de pedido

## Fase 4 — Administração

> **Parcialmente entregue.** As telas de consulta existem sobre a camada de
> seed. O que falta depende de banco de dados: sem persistência não existe
> "salvar", e um formulário que aceita edição e perde tudo no próximo
> request é pior que não ter formulário.

- [x] Painel `/admin` com casca, navegação e dashboard de métricas — ver
  [ADR-010](architecture/decisions.md#adr-010-localização-do-painel-administrativo)
- [x] Listagem de produtos com filtro por estoque
- [x] Ficha do produto (campos, variações, imagens, atributos) — formulário
  **desabilitado**, com o motivo dito na tela
- [x] Categorias e marcas com métricas por recorte
- [x] Estoque com destaque de reposição e receita parada
- [ ] RBAC staff/admin — depende de Auth.js (Fase 2). Hoje a rota exibe aviso
  permanente de que está desprotegida
- [ ] Edição e criação (CRUD de escrita) — depende do banco
- [ ] Gestão de pedidos (mudança de status, rastreio) — depende do banco
- [ ] Gestão de clientes (leitura) — depende do banco
- [ ] Moderação de avaliações (aprovar/rejeitar) — o campo `status` já existe
  no modelo e a consulta já filtra por `approved`; falta a tela, que depende
  do banco
- [ ] Cupons e promoções — depende do banco
- [ ] Banners e conteúdo institucional — depende do banco
- [ ] Configurações da loja — depende do banco

## Fase 5 — Integrações

- Analytics (Google Analytics / Meta Pixel)
- WhatsApp (link direto na Fase 3; API oficial se aprovada — ver
  [Open Questions](open-questions.md))
- Instagram (exibição de posts ou link, conforme decisão pendente)
- Relatórios administrativos (vendas, produtos mais vendidos, ticket médio)

## Fase 6 — Qualidade

> **Parcialmente entregue** sobre a superfície que já existe. Volta a ser
> cobrada quando banco, carrinho e checkout entrarem.

- [x] Testes unitários (Vitest) — 74 casos sobre consulta de catálogo,
  métricas do painel e resumo de avaliações
- [x] Testes E2E (Playwright) — 122 casos em desktop e mobile, cobrindo
  caminho de compra, filtros, busca, favoritos, avaliações e painel
- [x] Auditoria de acessibilidade WCAG 2.1 AA — axe-core em 25 rotas × 2
  viewports, zero violações; ver [relatório](qualidade/acessibilidade.md)
- [x] Auditoria de performance e SEO — ver [relatório](qualidade/performance-seo.md).
  CLS 0.000; LCP ainda 139ms acima da meta por causa das imagens em domínio
  de terceiros, que saem na Fase 2 (ADR-007)
- [ ] Testes de integração de checkout e pagamento — dependem da Fase 3
- [x] Revisão de segurança da superfície atual — ver
  [relatório](qualidade/seguranca.md). Corrigidos: ausência de cabeçalhos de
  segurança (CSP, nosniff, Referrer-Policy, X-Frame-Options,
  Permissions-Policy) e JSON-LD serializado sem escape. `npm audit`: 0
  vulnerabilidades
- [ ] Revisão de segurança da Fase 2 — RBAC, sessão, CSRF, rate limiting,
  validação de schema e CSP estrita com nonce só existem depois da
  autenticação e do banco
- [ ] Observabilidade em produção (Sentry, Vercel Analytics, logs estruturados)

---

## Critério de avanço entre fases

Nenhuma fase deve começar com dúvidas em aberto que a afetem diretamente
ainda não resolvidas em [Open Questions](open-questions.md) — em particular,
a Fase 3 não deve iniciar sem confirmação comercial do gateway de pagamento
e da transportadora (ver ADR-005 e ADR-006), e a Fase 1 não deve iniciar sem
a aprovação explícita mencionada na Fase 0.

**Definição de "fase concluída"** (aplicável a toda fase, conforme regra de
qualidade do projeto): a etapa só é considerada pronta quando `lint`,
`typecheck`, `build` e a suíte de testes existente passam, o console está
limpo, a responsividade foi verificada nos breakpoints definidos, e a
implementação foi revisada contra o SDD e o Design System. "O código
funciona" não é critério suficiente.
