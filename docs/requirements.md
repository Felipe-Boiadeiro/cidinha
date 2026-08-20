# Requisitos Funcionais e Não-Funcionais — Cidinha Multimarcas

> Consolidação em formato RF/RNF do que já está descrito em
> [SDD](sdd.md), [Domain Model](domain/domain-model.md) e
> [Design System](design-system/design-system.md) — nenhum requisito novo
> foi introduzido aqui, apenas reorganizado para rastreabilidade. Cada linha
> aponta para a seção-fonte.

## Requisitos Funcionais (RF)

### Loja — catálogo e descoberta

| ID | Requisito | Fonte |
|---|---|---|
| RF01 | Home com barra promocional, header, hero, barra de confiança, categorias, produtos em destaque, promoções, marcas, conteúdo institucional e footer | [SDD §2](sdd.md#2-funcionalidades-da-loja), [Design System §5](design-system/design-system.md#5-estrutura-da-home-extraída-de-designhomejpg) |
| RF02 | Listagem de catálogo com filtros (categoria, marca, preço, avaliação, disponibilidade) e ordenação | [SDD §2](sdd.md#2-funcionalidades-da-loja) |
| RF03 | Navegação por categoria/subcategoria com breadcrumb | [SDD §2](sdd.md#2-funcionalidades-da-loja), [SDD §12](sdd.md#12-seo) |
| RF04 | Página de produto: galeria de imagens, variações, descrição, avaliações (estrelas + comentários), produtos relacionados | [SDD §2](sdd.md#2-funcionalidades-da-loja), [Domain Model — Product](domain/domain-model.md#product) |
| RF05 | Busca textual de produtos por nome/descrição/marca/categoria | [SDD §2](sdd.md#2-funcionalidades-da-loja), [ADR-008](architecture/decisions.md#adr-008-estratégia-de-busca) |
| RF06 | Listagem de produtos em promoção ativa | [SDD §2](sdd.md#2-funcionalidades-da-loja), [Domain Model — Promotion](domain/domain-model.md#promotion) |
| RF07 | Lista de produtos favoritos do cliente | [SDD §2](sdd.md#2-funcionalidades-da-loja), [Domain Model — Favorite](domain/domain-model.md#favorite) |
| RF08 | Páginas institucionais: Sobre Nós, Contato, Política de Troca, Política de Privacidade | [SDD §2](sdd.md#2-funcionalidades-da-loja) |
| RF09 | Listagem de marcas, com página dedicada por marca | [SDD §2](sdd.md#2-funcionalidades-da-loja), [Domain Model — Brand](domain/domain-model.md#brand) |
| RF10 | Contato direto via WhatsApp (link `wa.me`) e link para Instagram | [SDD §2](sdd.md#2-funcionalidades-da-loja) |

### Carrinho e checkout

| ID | Requisito | Fonte |
|---|---|---|
| RF11 | Adicionar, remover e alterar quantidade de item no carrinho, validado contra estoque | [SDD §4](sdd.md#4-carrinho-e-checkout) |
| RF12 | Persistência de carrinho para visitante (cookie) e cliente autenticado, com merge automático no login | [SDD §4](sdd.md#4-carrinho-e-checkout), [Domain Model — Cart](domain/domain-model.md#cart--cartitem) |
| RF13 | Checkout em 4 etapas: identificação → endereço/entrega → pagamento → confirmação | [SDD §4](sdd.md#4-carrinho-e-checkout) |
| RF14 | Checkout como visitante (sem conta), com e-mail obrigatório | [SDD §4](sdd.md#4-carrinho-e-checkout) |
| RF15 | Cálculo de frete por CEP com múltiplas transportadoras | [SDD §4](sdd.md#4-carrinho-e-checkout), [ADR-006](architecture/decisions.md#adr-006-cálculo-e-contratação-de-frete) |
| RF16 | Aplicação automática de frete grátis acima de valor configurável | [SDD §4](sdd.md#4-carrinho-e-checkout), [Domain Model — StoreSettings](domain/domain-model.md#storesettings) |
| RF17 | Aplicação de cupom de desconto (percentual ou fixo) | [SDD §4](sdd.md#4-carrinho-e-checkout), [Domain Model — Coupon](domain/domain-model.md#coupon) |
| RF18 | Pagamento via Pix, boleto ou cartão **à vista** — a dona confirmou em 2026-08-20 que a loja não oferece parcelamento | [SDD §4](sdd.md#4-carrinho-e-checkout), [ADR-005](architecture/decisions.md#adr-005-gateway-de-pagamento) |
| RF19 | Nova tentativa de pagamento em caso de recusa, sem perda dos dados já preenchidos | [SDD §4](sdd.md#4-carrinho-e-checkout), [Domain Model — Payment](domain/domain-model.md#payment) |
| RF20 | Acompanhamento de status do pedido (`pending_payment → paid → processing → shipped → delivered`, com `canceled`/`refunded`) | [SDD §4](sdd.md#estados-do-pedido) |
| RF21 | E-mail de confirmação de pedido | [SDD §4](sdd.md#4-carrinho-e-checkout), [SDD §16](sdd.md#16-integrações-futuras) |

### Conta do cliente

| ID | Requisito | Fonte |
|---|---|---|
| RF22 | Cadastro, login e logout de cliente | [ADR-004](architecture/decisions.md#adr-004-autenticação-e-autorização) |
| RF23 | Gestão de endereços do cliente (múltiplos, com padrão) | [Domain Model — Address](domain/domain-model.md#address) |
| RF24 | Histórico de pedidos do cliente | [SDD §2](sdd.md#2-funcionalidades-da-loja) |
| RF25 | Avaliação de produtos comprados (nota + comentário) | [Domain Model — Review](domain/domain-model.md#review) |

### Administração

| ID | Requisito | Fonte |
|---|---|---|
| RF26 | Dashboard com visão geral de pedidos recentes, vendas e estoque baixo | [SDD §5](sdd.md#5-administração) |
| RF27 | CRUD de produtos e variações (com upload de imagem) | [SDD §5](sdd.md#5-administração) |
| RF28 | CRUD de categorias e subcategorias | [SDD §5](sdd.md#5-administração) |
| RF29 | CRUD de marcas | [SDD §5](sdd.md#5-administração) |
| RF30 | Ajuste manual de estoque e alerta de estoque baixo | [SDD §5](sdd.md#5-administração) |
| RF31 | Gestão de pedidos: listagem, filtro por status, atualização de status e rastreio | [SDD §5](sdd.md#5-administração) |
| RF32 | Visualização de clientes e histórico (somente leitura para staff) | [SDD §5](sdd.md#5-administração) |
| RF33 | CRUD de cupons | [SDD §5](sdd.md#5-administração) |
| RF34 | CRUD de promoções, vinculadas a produtos | [SDD §5](sdd.md#5-administração) |
| RF35 | CRUD de banners (posição, período de exibição) | [SDD §5](sdd.md#5-administração) |
| RF36 | Edição de páginas institucionais | [SDD §5](sdd.md#5-administração) |
| RF37 | Configurações gerais da loja (frete grátis, contatos, redes sociais) | [SDD §5](sdd.md#5-administração) |
| RF38 | Relatórios de vendas e produtos mais vendidos | [SDD §5](sdd.md#5-administração) |
| RF39 | Gestão de usuários administrativos e permissões (`staff`/`admin`) | [SDD §5](sdd.md#níveis-de-acesso) |

---

## Requisitos Não-Funcionais (RNF)

| ID | Categoria | Requisito | Fonte |
|---|---|---|---|
| RNF01 | Performance | LCP < 2.5s, INP < 200ms, CLS < 0.1 (Core Web Vitals) | [SDD §13](sdd.md#13-performance) |
| RNF02 | Performance | Imagens sempre via `next/image` com lazy loading e dimensões declaradas | [SDD §13](sdd.md#13-performance), [ADR-007](architecture/decisions.md#adr-007-armazenamento-de-imagens) |
| RNF03 | SEO | Renderização indexável (SSR/SSG/ISR) para toda rota pública | [SDD §12](sdd.md#12-seo), [ADR-001](architecture/decisions.md#adr-001-estratégia-de-renderização-do-frontend) |
| RNF04 | SEO | URLs amigáveis, metadata única por página, Schema.org `Product`, sitemap, robots.txt, canonical | [SDD §12](sdd.md#12-seo) |
| RNF05 | Acessibilidade | Conformidade WCAG 2.1 AA (contraste, teclado, foco, labels, ARIA, alt text, área de toque ≥44×44px) | [SDD §14](sdd.md#14-acessibilidade), [Design System — Validação de contraste](design-system/design-system.md#validação-de-contraste) |
| RNF06 | Responsividade | Mobile-first; composição própria por breakpoint (não apenas reflow) | [SDD §11](sdd.md#11-responsividade), [Design System §6](design-system/design-system.md#6-responsividade) |
| RNF07 | Segurança | RBAC (`customer`/`staff`/`admin`) verificado em middleware para toda rota sensível | [SDD §15](sdd.md#15-segurança), [ADR-004](architecture/decisions.md#adr-004-autenticação-e-autorização) |
| RNF08 | Segurança | Validação de schema em toda entrada de API; sanitização de conteúdo gerado por usuário | [SDD §15](sdd.md#15-segurança) |
| RNF09 | Segurança | Dados de cartão nunca tocam o backend da aplicação (processados pelo gateway) | [SDD §15](sdd.md#15-segurança), [ADR-005](architecture/decisions.md#adr-005-gateway-de-pagamento) |
| RNF10 | Segurança | Idempotência de webhook de pagamento via `externalReferenceId` | [SDD §15](sdd.md#15-segurança), [Domain Model — Payment](domain/domain-model.md#payment) |
| RNF11 | Segurança | Rate limiting em rotas sensíveis (login, checkout, cupom) | [SDD §15](sdd.md#15-segurança) |
| RNF12 | Segurança | Segredos apenas em variáveis de ambiente, nunca no repositório | [SDD §15](sdd.md#15-segurança), [ADR-009](architecture/decisions.md#adr-009-hospedagem-e-deploy) |
| RNF13 | Conformidade | LGPD — coleta mínima de dados, política de privacidade acessível, exclusão de conta (`TBD`, ver [Open Questions](open-questions.md)) | [SDD §15](sdd.md#15-segurança) |
| RNF14 | Escalabilidade | Arquitetura de monólito modular, sem complexidade (microsserviços, filas) não justificada pela escala atual | [ADR-002](architecture/decisions.md#adr-002-monólito-modular-vs-microsserviços) |
| RNF15 | Escalabilidade | Caminho de migração documentado para busca dedicada (Postgres → Meilisearch) se o catálogo crescer | [ADR-008](architecture/decisions.md#adr-008-estratégia-de-busca) |
| RNF16 | Consistência de domínio | Reserva de estoque expira em 15 min se checkout não for concluído | [Domain Model — Inventory](domain/domain-model.md#inventory) |
| RNF17 | Manutenibilidade | TypeScript obrigatório; regra de negócio isolada na camada de serviço por módulo, nunca duplicada | [Constitution §4](constitution.md#4-princípios-técnicos) |
| RNF18 | Testabilidade | Cobertura automatizada obrigatória em fluxos críticos (carrinho, checkout, pagamento, autenticação) — unitário, integração e E2E | [Architecture Overview — Estratégia de testes](architecture/overview.md#estratégia-de-testes) |
| RNF19 | Observabilidade | Erros de produção (Sentry) e métricas de performance real (Vercel Analytics) visíveis sem reprodução manual | [Architecture Overview — Observabilidade](architecture/overview.md#observabilidade) |
| RNF20 | Consistência visual | Todo componente visível ao cliente usa os tokens do Design System — nenhum componente visualmente genérico onde houver exigência de identidade de marca | [Constitution §5](constitution.md#5-regras) |
| RNF21 | Disponibilidade de dados | Migrations de schema sempre versionadas (Prisma Migrate) | [ADR-003](architecture/decisions.md#adr-003-banco-de-dados-e-orm) |

---

## Cobertura

Todo RF mapeia para pelo menos uma fase do [Roadmap](roadmap.md) (Fases 2–5).
Todo RNF é transversal e se aplica desde a Fase 1. Nenhum requisito aqui é
novo — esta tabela existe apenas para dar aos RFs/RNFs IDs rastreáveis, já
que o SDD original os descreve em prosa/seções temáticas, não como lista
numerada.
