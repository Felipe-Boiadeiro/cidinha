# Architecture Overview — Cidinha Multimarcas

> Síntese da arquitetura proposta. Cada decisão abaixo tem seu ADR completo
> (Problema → Opções → Escolha → Justificativa → Trade-offs) em
> [decisions.md](decisions.md). Este documento é o mapa; as decisões
> detalhadas estão lá.

## Stack completa

| Camada | Escolha | ADR |
|---|---|---|
| Frontend | Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui | [ADR-001](decisions.md#adr-001-estratégia-de-renderização-do-frontend) |
| Arquitetura de backend | Monólito modular (route handlers + camada de serviço por domínio) na mesma aplicação Next.js | [ADR-002](decisions.md#adr-002-monólito-modular-vs-microsserviços) |
| Banco de dados | PostgreSQL + Prisma ORM | [ADR-003](decisions.md#adr-003-banco-de-dados-e-orm) |
| Autenticação/autorização | Auth.js (NextAuth v5) com RBAC (`customer`/`staff`/`admin`) | [ADR-004](decisions.md#adr-004-autenticação-e-autorização) |
| Pagamentos | Mercado Pago (Checkout Pro / Payment Bricks) | [ADR-005](decisions.md#adr-005-gateway-de-pagamento) |
| Frete | Melhor Envio (agregador, inclui Correios) | [ADR-006](decisions.md#adr-006-cálculo-e-contratação-de-frete) |
| Armazenamento de imagens | Cloudflare R2 + `next/image` | [ADR-007](decisions.md#adr-007-armazenamento-de-imagens) |
| Busca | PostgreSQL full-text (`tsvector` + `pg_trgm`), caminho de upgrade para Meilisearch | [ADR-008](decisions.md#adr-008-estratégia-de-busca) |
| Cache / sessão | Upstash Redis (serverless) | [ADR-009](decisions.md#adr-009-hospedagem-e-deploy) |
| Hospedagem / deploy | Vercel (app) + Neon (Postgres) + Upstash (Redis) + Cloudflare R2 (imagens) | [ADR-009](decisions.md#adr-009-hospedagem-e-deploy) |
| Painel administrativo | Route group `/admin` na mesma aplicação | [ADR-010](decisions.md#adr-010-localização-do-painel-administrativo) |
| Estado de cliente | Zustand (carrinho/favoritos client-side) + TanStack Query (cache de dados de servidor no cliente) | Ver seção "Gerenciamento de estado" abaixo |
| Testes | Vitest + React Testing Library (unit/integração) + Playwright (E2E) | Ver [Testing Strategy](#estratégia-de-testes) |
| Observabilidade | Vercel Analytics + Sentry (erros) + logs estruturados | Ver [Observabilidade](#observabilidade) |

## Módulos de domínio (monólito modular)

```
src/
├── modules/
│   ├── catalog/       # produtos, categorias, marcas, variações, estoque
│   ├── cart/          # carrinho (visitante e autenticado)
│   ├── checkout/      # orquestração de endereço, frete, pagamento
│   ├── orders/        # pedidos, itens de pedido, status
│   ├── customers/     # clientes, endereços, favoritos, avaliações
│   ├── payments/      # integração isolada com Mercado Pago
│   ├── shipping/      # integração isolada com Melhor Envio
│   ├── promotions/     # cupons e promoções
│   └── admin/          # camada de orquestração específica do painel
├── app/                 # rotas Next.js (App Router) — storefront + /admin
├── components/           # componentes de UI compartilhados (Design System)
└── lib/                  # infraestrutura transversal (db, auth, cache, email)
```

Cada módulo expõe sua camada de serviço (regras de negócio) e não acessa
diretamente as tabelas de outro módulo — comunicação entre módulos acontece
via funções de serviço explícitas, nunca via query cruzada direta. Isso
mantém o caminho de evolução para extrair um módulo como serviço próprio no
futuro (ver [ADR-002](decisions.md#adr-002-monólito-modular-vs-microsserviços)),
sem que isso seja necessário agora.

## Gerenciamento de estado

| Tipo de estado | Ferramenta | Exemplos |
|---|---|---|
| Estado de servidor (dados remotos) | React Server Components + TanStack Query (nas partes client-side) | Catálogo, detalhes de produto, pedidos |
| Estado de UI/cliente | Zustand | Carrinho local (visitante), favoritos locais, estado de filtros abertos, tema claro/escuro |
| Estado de sessão | Auth.js (cookie de sessão) | Login do cliente/admin |

Estado de servidor e estado de cliente não se misturam na mesma store,
conforme princípio técnico da [Constitution](../constitution.md).

## Fluxo de dados de alto nível

```
Cliente (navegador/mobile)
        ↓
Next.js — Server Components (SSR/ISR) + Client Components (interatividade)
        ↓
Route Handlers (API interna) — camada HTTP fina
        ↓
Camada de serviço por módulo de domínio (regras de negócio)
        ↓
Prisma ORM
        ↓
PostgreSQL (Neon)

Serviços externos isolados atrás da camada de serviço:
  → Mercado Pago (pagamentos)
  → Melhor Envio (frete)
  → Cloudflare R2 (imagens)
  → Upstash Redis (cache/sessão)
  → WhatsApp Business (link direto, sem API neste momento — ver Open Questions)
```

Ver diagrama completo em [diagrams.md](diagrams.md).

## Estratégia de testes

| Nível | Ferramenta | Cobertura mínima exigida |
|---|---|---|
| Unitário | Vitest | Regras de negócio da camada de serviço (cálculo de frete, desconto, estoque) |
| Integração | Vitest + banco de teste | Route handlers críticos (carrinho, checkout, pedidos) |
| E2E | Playwright | Fluxo completo de compra (produto → carrinho → checkout → confirmação), login, fluxo administrativo básico |

Conforme a Constitution: todo fluxo crítico (carrinho, checkout, pagamento,
autenticação) precisa de teste automatizado antes de produção — não é
opcional.

## Observabilidade

- **Erros:** Sentry, capturando tanto client-side quanto server-side
  (route handlers e Server Components).
- **Performance/analytics:** Vercel Analytics (Web Vitals reais de usuários).
- **Logs estruturados:** toda operação sensível (pagamento, criação de
  pedido, alteração de estoque) deve gerar log estruturado com
  correlação por `orderId`/`userId` — mecanismo exato de agregação de logs é
  `TBD`, ver [Open Questions](../open-questions.md).

## Segurança (síntese — detalhamento completo no SDD)

Ver seção 15 do [SDD](../sdd.md) para o detalhamento completo. Pontos que
afetam diretamente a arquitetura:

- Dados de cartão nunca tocam a aplicação diretamente — o Mercado Pago
  (Checkout Pro/Bricks) processa o pagamento, reduzindo escopo de
  compliance PCI.
- Segredos (chaves de API do Mercado Pago, Melhor Envio, banco) vivem
  exclusivamente em variáveis de ambiente geridas pela Vercel, nunca no
  repositório.
- Toda rota de API valida entrada com um schema (ex.: Zod) antes de tocar a
  camada de serviço.

## Performance (síntese — detalhamento completo no SDD)

Ver seção 13 do [SDD](../sdd.md). Decisões que afetam diretamente a
arquitetura:

- Páginas de produto/categoria usam ISR (revalidação incremental), não SSR
  puro, para reduzir tempo de resposta em picos de tráfego.
- Imagens sempre servidas via `next/image` (ADR-007) com lazy loading.
- Cache de sessão/carrinho em Redis evita round-trips desnecessários ao
  Postgres em cada requisição.
