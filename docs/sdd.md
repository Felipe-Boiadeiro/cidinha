# Software Design Document (SDD) — Cidinha Multimarcas

> Este documento explica **como** o sistema deve ser construído — sem
> implementar nada ainda. Para os princípios permanentes que orientam estas
> decisões, ver [Constitution](constitution.md). Para o detalhamento técnico
> de cada decisão de arquitetura, ver [Architecture Overview](architecture/overview.md)
> e [ADRs](architecture/decisions.md). Para o visual, ver
> [Design System](design-system/design-system.md). Para a lista rastreável
> de requisitos funcionais e não-funcionais (RF/RNF), ver
> [Requirements](requirements.md).

---

## 1. Visão geral

### Objetivo do sistema

Construir um e-commerce para a Cidinha Multimarcas que venda produtos de
beleza, cosméticos e autocuidado de múltiplas marcas, com uma experiência de
compra que transmita curadoria pessoal, confiança e sofisticação acessível —
alinhada à identidade visual e de marca já definida (ver
[Design System](design-system/design-system.md)).

### Problema que resolve

Hoje a Cidinha Multimarcas tem identidade de marca definida mas não tem um
canal de venda online próprio que reflita essa identidade — o e-commerce
resolve a lacuna entre a marca (já pronta) e a capacidade de vender e
atender clientes digitalmente, incluindo o canal de WhatsApp já valorizado
na comunicação da marca.

### Público-alvo

Inferido da direção visual e de comunicação (feminina sem ser infantil,
premium mas acessível, tom de cuidado pessoal): consumidoras de produtos de
beleza e autocuidado que valorizam curadoria de marca e atendimento
próximo, dispostas a pagar por qualidade. A caracterização original citava
"condições de pagamento acessíveis (parcelamento, frete grátis)" — ambos
foram descartados pela dona em 2026-08-20: a loja não oferece nenhum dos
dois, então isso não é alavanca de conversão aqui. Faixa etária e renda
exatas não estão definidas nos materiais — `TBD`, ver
[Open Questions](open-questions.md).

### Proposta de valor

> "Cuidados que te fazem bem" — curadoria confiável de múltiplas marcas de
> beleza, com a conveniência e segurança de um e-commerce moderno e a
> proximidade de um atendimento via WhatsApp.

### Escopo desta fase (documentação)

Constitution, SDD, arquitetura, modelagem de dados, Design System, roadmap e
registro de decisões técnicas. **Nenhum código de produção.**

### Fora do escopo (deste e-commerce, em qualquer fase)

- Marketplace multi-vendedor (a loja vende produtos curados por ela mesma,
  não permite que terceiros cadastrem produtos diretamente).
- Aplicativo mobile nativo (o requisito é mobile-first **web**, não app).
- Internacionalização/venda para fora do Brasil (frete e pagamento são
  desenhados para o mercado brasileiro — ver ADR-005 e ADR-006).

### Principais funcionalidades

Loja (catálogo, busca, carrinho, checkout, área do cliente) + Administração
(produtos, pedidos, estoque, cupons, banners, relatórios) — detalhadas nas
seções 2 e 3 abaixo.

### Principais usuários

1. **Cliente final** (visitante ou autenticado) — navega, compra,
   acompanha pedidos.
2. **Staff administrativo** — opera o dia a dia (produtos, pedidos,
   estoque).
3. **Admin** — tudo que staff faz, mais gestão de usuários administrativos e
   configurações da loja (ver [ADR-004](architecture/decisions.md#adr-004-autenticação-e-autorização)).

---

## 2. Funcionalidades da loja

### Páginas da loja

| Página | Descrição |
|---|---|
| Home | Ver [estrutura detalhada no Design System](design-system/design-system.md#5-estrutura-da-home-extraída-de-designhomejpg) |
| Catálogo | Listagem de produtos com filtros e ordenação |
| Categoria / Subcategoria | Listagem filtrada por categoria, com breadcrumb |
| Página de produto | Galeria, descrição, variações, preço, avaliações, produtos relacionados |
| Busca | Resultado de busca textual (ver [ADR-008](architecture/decisions.md#adr-008-estratégia-de-busca)) |
| Promoções | Listagem de produtos em `Promotion` ativa |
| Favoritos | Lista de produtos marcados como `Favorite` pelo cliente |
| Carrinho | Revisão de itens antes do checkout |
| Checkout | Fluxo de 4 etapas — ver seção 4 |
| Área do cliente | Dados pessoais, endereços, pedidos |
| Histórico de pedidos | Lista + detalhe de cada `Order` |
| Institucionais | Sobre Nós, Contato, Política de Troca, Política de Privacidade |
| Marcas | Listagem de `Brand`, com página por marca |

### Produtos relacionados

Calculados por: mesma `Category` do produto atual, ordenados por
popularidade (nº de `OrderItem`) — critério exato de "popularidade" a
refinar na implementação (`TBD`).

### Contato / WhatsApp / Instagram

- Botão "Comprar pelo WhatsApp" (visto no Hero da Home) abre uma conversa
  pré-preenchida via link `wa.me`, sem necessidade de API paga nesta fase —
  ver [Open Questions](open-questions.md) sobre automação futura.
- Link de Instagram no footer/header institucional.
- Seção de conteúdo social (grid de posts do Instagram) é citada no escopo
  mas não aparece no mockup da Home fornecido — tratada como bloco
  opcional/futuro na fase de implementação de UI.

---

## 3. Produtos

Ver modelagem completa em [Domain Model](domain/domain-model.md#product).
Cada produto (`Product`) possui:

- Nome, descrição (curta e longa), marca, categoria/subcategoria, status
  (rascunho/ativo/arquivado), atributos dinâmicos (JSONB — ex.: tom, tipo de
  pele), imagens (múltiplas, com `alt text` obrigatório), avaliações.
- Uma ou mais **variações** (`ProductVariant`): SKU, preço, preço
  promocional, peso e dimensões (para frete), estoque próprio.

---

## 4. Carrinho e Checkout

### Carrinho

Ver [Domain Model — Cart/CartItem](domain/domain-model.md#cart--cartitem)
para o modelo de dados. Comportamento:

- **Adicionar produto:** cria `CartItem` (ou incrementa quantidade se a
  mesma `ProductVariant` já estiver no carrinho).
- **Remover:** remove o `CartItem`.
- **Alterar quantidade:** atualiza `CartItem.quantity`, validado contra
  `Inventory.quantityAvailable`.
- **Persistência:** carrinho de **visitante** persiste via `sessionToken`
  (cookie); ao logar, o carrinho do visitante é **mesclado** com o carrinho
  existente do usuário (se houver) somando quantidades da mesma variação,
  respeitando o estoque disponível como teto — ver regra completa em
  [Domain Model — Cart/CartItem](domain/domain-model.md#cart--cartitem).
- **Cálculo:** subtotal = soma de `quantity × unitPriceSnapshot`; desconto
  vem de `Coupon` aplicado; frete é cotado via Melhor Envio (ver
  [ADR-006](architecture/decisions.md#adr-006-cálculo-e-contratação-de-frete))
  a partir do CEP informado; total = subtotal − desconto + frete. Todo esse
  cálculo vive na camada de serviço `cart`, nunca duplicado no frontend.

### Checkout

Fluxo de 4 etapas, conforme a barra de progresso já definida no kit de UI
(Sacola → Entrega → Pagamento → Confirmação):

1. **Identificação do cliente** — login, cadastro rápido, ou checkout como
   visitante (com e-mail obrigatório para confirmação do pedido).
2. **Endereço de entrega** — seleção de `Address` existente ou cadastro de
   novo endereço; CEP dispara a cotação de frete. Os dados do endereço
   escolhido são **copiados (snapshot)** para o `Order` na confirmação, não
   referenciados por FK — ver justificativa em
   [Domain Model — Order](domain/domain-model.md#order--orderitem).
3. **Entrega** — exibição das opções de frete retornadas pelo Melhor Envio
   (preço e prazo por transportadora). Não há regra de frete grátis: a dona
   confirmou em 2026-08-20 que a loja não oferece isenção por valor mínimo.
4. **Pagamento** — Pix, boleto ou cartão **à vista** via Mercado Pago (ver
   [ADR-005](architecture/decisions.md#adr-005-gateway-de-pagamento)). A loja
   não parcela; `Payment.installments` registra o que o provedor devolveu,
   não uma política da loja.
5. **Resumo do pedido** — revisão final antes da confirmação.
6. **Confirmação** — criação do `Order` (com valores congelados),
   `OrderItem`s e `Payment`; baixa da reserva de estoque; e-mail de
   confirmação.

### Estados do pedido

`pending_payment → paid → processing → shipped → delivered`, com desvios
possíveis para `canceled` (antes do pagamento ser confirmado) e `refunded`
(após pagamento). Ver [Domain Model — Order](domain/domain-model.md#order--orderitem).

### Tratamento de erros no checkout

- **Pagamento recusado:** cliente retorna à etapa de pagamento sem perder
  os dados de entrega já preenchidos; um novo `Payment` é criado para a
  mesma `Order` (mantendo histórico de tentativas).
- **Estoque insuficiente no momento da confirmação** (condição de corrida
  entre carrinhos simultâneos): item é sinalizado ao cliente antes da
  cobrança ser efetivada; nenhuma cobrança ocorre sem reserva de estoque
  válida.
- **Falha na cotação de frete:** checkout bloqueia o avanço para pagamento e
  exibe mensagem clara, sem permitir prosseguir sem frete calculado.

---

## 5. Administração

Painel administrativo como parte da mesma aplicação (ver
[ADR-010](architecture/decisions.md#adr-010-localização-do-painel-administrativo)),
sob `/admin`, protegido por RBAC.

| Área | Funcionalidade |
|---|---|
| Dashboard | Visão geral: pedidos recentes, vendas do período, produtos com estoque baixo |
| Produtos | CRUD de `Product`/`ProductVariant`, upload de imagens, gestão de atributos |
| Categorias | CRUD de `Category`, incluindo subcategorias |
| Marcas | CRUD de `Brand` |
| Estoque | Ajuste manual de `Inventory`, alertas de estoque baixo (`lowStockThreshold`) |
| Pedidos | Listagem, filtro por status, atualização de status, código de rastreio |
| Clientes | Visualização de dados e histórico de pedidos (somente leitura para staff) |
| Cupons | CRUD de `Coupon` |
| Promoções | CRUD de `Promotion`, vínculo com produtos |
| Banners | CRUD de `Banner` (posição, período de exibição) |
| Conteúdo | Edição de páginas institucionais (Sobre Nós, Política de Troca etc.) |
| Configurações da loja | `StoreSettings` (frete grátis, contatos, redes sociais) |
| Relatórios | Vendas por período, produtos mais vendidos, ticket médio — métricas exatas a definir (`TBD`) |
| Usuários administrativos | CRUD de `User` com `role IN (staff, admin)` — restrito a `role=admin` |

### Níveis de acesso

| Role | Pode |
|---|---|
| `customer` | Área do cliente, pedidos próprios — sem acesso a `/admin` |
| `staff` | Produtos, categorias, marcas, estoque, pedidos, cupons, promoções, banners, conteúdo, relatórios |
| `admin` | Tudo que `staff` faz + gestão de usuários administrativos + configurações da loja |

Granularidade adicional (ex.: staff só de estoque vs. staff só de
atendimento) não está nos requisitos — `TBD`, ver
[Open Questions](open-questions.md).

---

## 6. Arquitetura

Ver documento dedicado: [Architecture Overview](architecture/overview.md) e
[ADRs completos](architecture/decisions.md).

---

## 7. Modelagem de dados

Ver documento dedicado: [Domain Model](domain/domain-model.md).

---

## 8. Diagramas

Ver documento dedicado: [Diagrams](architecture/diagrams.md).

---

## 9. Design System

Ver documento dedicado: [Design System](design-system/design-system.md).

---

## 10. Design da Home

Ver [Design System §5](design-system/design-system.md#5-estrutura-da-home-extraída-de-designhomejpg).

---

## 11. Responsividade

Ver [Design System §6](design-system/design-system.md#6-responsividade).
Princípio central: mobile não é uma versão reduzida do desktop — componentes
como navegação, filtros e galeria de produto devem ter uma composição
própria para mobile (ex.: drawer de filtros, galeria em swipe), não apenas
reflow do layout desktop.

---

## 12. SEO

| Item | Estratégia |
|---|---|
| URLs | Amigáveis e estáveis, baseadas em `slug` (ex.: `/produto/la-vie-est-belle-50ml`, `/categoria/skincare`) |
| Metadata | `title`/`description` únicos por produto e categoria, gerados a partir dos dados do domínio |
| Open Graph | Imagem principal do produto + título + preço em meta tags OG para compartilhamento social |
| Schema.org | `Product` structured data (preço, disponibilidade, avaliação) em toda página de produto |
| Breadcrumbs | Categoria → Subcategoria → Produto, também como `BreadcrumbList` structured data |
| Sitemap | Gerado dinamicamente a partir de produtos/categorias ativos |
| Robots.txt | Bloqueia rotas de checkout/conta/admin da indexação |
| Canonical | Definido explicitamente em toda página com possível duplicação (ex.: produto acessível por mais de uma categoria) |
| Performance | SEO técnico depende diretamente das metas de Core Web Vitals — ver seção 13 |

---

## 13. Performance

Metas técnicas (Core Web Vitals, alinhado ao princípio de "performance não é
otimização de depois" da Constitution):

| Métrica | Meta |
|---|---|
| LCP (Largest Contentful Paint) | < 2.5s |
| INP (Interaction to Next Paint) | < 200ms |
| CLS (Cumulative Layout Shift) | < 0.1 |

Estratégias:

- Imagens de produto sempre via `next/image` com lazy loading fora da
  dobra e dimensões explícitas (evita CLS).
- Fontes (Playfair Display, Nunito Sans) carregadas com `font-display: swap`
  e subsetting para os caracteres usados.
- Cache: páginas de catálogo/produto em ISR; carrinho/sessão em Redis.
- Bundle: divisão de código por rota (padrão do Next.js App Router);
  dependências de terceiros auditadas antes de adicionar (regra 2 da
  Constitution).
- SSR/SSG conforme definido em [ADR-001](architecture/decisions.md#adr-001-estratégia-de-renderização-do-frontend).
- Mobile: metas acima devem ser atingidas em condição de rede móvel
  simulada (não apenas desktop/fibra).

---

## 14. Acessibilidade

Padrão mínimo: **WCAG 2.1 AA**, conforme Constitution.

| Requisito | Aplicação |
|---|---|
| Contraste | Pares de cor da paleta já validados (WCAG AA, ≥4.5:1 texto normal / ≥3:1 UI não-textual) — ver tabela completa e restrições de uso em [Design System §1](design-system/design-system.md#1-cores) |
| Navegação por teclado | Todo fluxo de compra (produto → carrinho → checkout) deve ser completável sem mouse |
| Foco visível | Estado de foco de input/botão já definido no kit de UI deve ter contraste suficiente e não depender só de cor |
| Labels | Todo input tem `<label>` associado, não apenas placeholder |
| ARIA | Usado onde semântica HTML nativa não é suficiente (ex.: toasts, modais, carrossel de galeria) |
| Alt text | Obrigatório em toda `ProductImage` (já modelado como campo obrigatório — ver Domain Model) |
| Área de toque | Botões e controles com área mínima de 44×44px em mobile |
| Feedback de erro | Mensagens de erro de formulário associadas ao campo via `aria-describedby`, não apenas cor vermelha |
| Leitores de tela | Estrutura de heading (`h1`→`h2`→`h3`) semântica e sequencial em toda página |

---

## 15. Segurança

| Área | Estratégia |
|---|---|
| Autenticação | Auth.js, sessão via cookie `httpOnly` + `secure` — ver [ADR-004](architecture/decisions.md#adr-004-autenticação-e-autorização) |
| Autorização | RBAC por `role`, verificado em middleware para toda rota `/admin` e toda API sensível |
| Gerenciamento de sessão | Expiração de sessão configurável; invalidação de sessão no logout e na troca de senha |
| Proteção de dados | Dados pessoais (endereço, telefone) acessíveis apenas ao próprio usuário e a `staff`/`admin` autorizados |
| Validação | Todo input de API validado por schema (ex.: Zod) antes de chegar à camada de serviço |
| Sanitização | Conteúdo gerado por usuário (ex.: comentário de `Review`) sanitizado antes de renderizar, prevenindo XSS |
| Secrets | Chaves de API (Mercado Pago, Melhor Envio) apenas em variáveis de ambiente da Vercel, nunca no repositório |
| Pagamentos | Dados de cartão nunca tocam o backend da aplicação — processados diretamente pelo Mercado Pago |
| Idempotência de webhook | O handler de webhook do Mercado Pago usa `Payment.externalReferenceId` como chave de idempotência: antes de criar/atualizar um `Payment`, verifica se aquele `externalReferenceId` já foi processado. Evita pedido duplicado ou dupla baixa de estoque quando o provedor reentrega a mesma notificação (comportamento comum e esperado de webhooks) |
| Proteção contra ataques comuns | Proteção contra SQL injection (via Prisma, que usa queries parametrizadas), CSRF (tokens em formulários sensíveis), XSS (sanitização + CSP) |
| Rate limiting | Aplicado a rotas sensíveis (login, checkout, aplicação de cupom) via Redis, para mitigar força bruta/abuso |
| Logs | Ações sensíveis (login, alteração de pedido, alteração de estoque) logadas com identificação de ator e timestamp |
| LGPD | Coleta de dados pessoais limitada ao necessário para a compra e comunicação; política de privacidade acessível; mecanismo de exclusão de conta a definir — ver [Open Questions](open-questions.md) |

---

## 16. Integrações futuras

| Integração | Papel | Status |
|---|---|---|
| Mercado Pago | Gateway de pagamento | Decidido — [ADR-005](architecture/decisions.md#adr-005-gateway-de-pagamento) |
| Melhor Envio | Cálculo/contratação de frete | Decidido — [ADR-006](architecture/decisions.md#adr-006-cálculo-e-contratação-de-frete) |
| WhatsApp Business | Contato direto via link `wa.me` nesta fase; API oficial (mensagens automatizadas, confirmação de pedido) é evolução futura | Parcial — ver [Open Questions](open-questions.md) |
| Instagram | Exibição de posts recentes (Graph API) ou apenas link para o perfil | A definir — ver [Open Questions](open-questions.md) |
| E-mail transacional | Confirmação de pedido, redefinição de senha — provedor a definir (ex.: Resend, SES) | A definir |
| Analytics | Google Analytics / Meta Pixel para métricas de aquisição e conversão | A definir |
| Cloudflare R2 | Armazenamento de imagens | Decidido — [ADR-007](architecture/decisions.md#adr-007-armazenamento-de-imagens) |
| Busca | PostgreSQL full-text, com caminho de upgrade | Decidido — [ADR-008](architecture/decisions.md#adr-008-estratégia-de-busca) |

Nenhuma dessas integrações é implementada nesta fase — apenas documentadas
quanto ao seu encaixe na arquitetura.

---

## 17–19. Roadmap, Decisões Técnicas e Dúvidas Pendentes

Ver documentos dedicados: [Roadmap](roadmap.md),
[ADRs](architecture/decisions.md) e [Open Questions](open-questions.md).
