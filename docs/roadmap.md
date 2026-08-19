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
  Cloudflare R2 — ver [ADR-009](architecture/decisions.md#adr-009-hospedagem-e-deploy)
- [ ] Schema Prisma a partir do [Domain Model](domain/domain-model.md), com
  migration versionada
- [ ] Autenticação (Auth.js) com RBAC — ver [ADR-004](architecture/decisions.md#adr-004-autenticação-e-autorização)
- [ ] Substituição da camada de seed por consultas reais (sem alterar a UI)
- [ ] Modelos `Brand`, `Category`, `Product`, `ProductVariant`, `ProductImage`,
  `Inventory`
- [x] Páginas de listagem (catálogo, categoria, marca) — sobre seed
- [x] Página de produto (galeria, variações, avaliações) — sobre seed
- [ ] Busca full-text (Postgres) — hoje em memória, com a mesma assinatura — ver [ADR-008](architecture/decisions.md#adr-008-estratégia-de-busca)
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

- Painel `/admin` (RBAC staff/admin) — ver [ADR-010](architecture/decisions.md#adr-010-localização-do-painel-administrativo)
- CRUD de produtos, categorias, marcas, estoque
- Gestão de pedidos (mudança de status, rastreio)
- Gestão de clientes (leitura)
- Cupons e promoções
- Banners e conteúdo institucional
- Configurações da loja

## Fase 5 — Integrações

- Analytics (Google Analytics / Meta Pixel)
- WhatsApp (link direto na Fase 3; API oficial se aprovada — ver
  [Open Questions](open-questions.md))
- Instagram (exibição de posts ou link, conforme decisão pendente)
- Relatórios administrativos (vendas, produtos mais vendidos, ticket médio)

## Fase 6 — Qualidade

- Testes automatizados completos (unitário, integração, E2E — ver
  [Architecture Overview §Estratégia de testes](architecture/overview.md#estratégia-de-testes))
- Auditoria de performance (Core Web Vitals — ver [SDD §13](sdd.md#13-performance))
- Auditoria de SEO ([SDD §12](sdd.md#12-seo))
- Auditoria de acessibilidade WCAG 2.1 AA ([SDD §14](sdd.md#14-acessibilidade))
- Revisão de segurança ([SDD §15](sdd.md#15-segurança))
- Observabilidade em produção (Sentry, Vercel Analytics, logs estruturados)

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
