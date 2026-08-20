# Domain Model — Cidinha Multimarcas

> Modelagem conceitual do domínio. Ver diagrama ER em
> [architecture/diagrams.md](../architecture/diagrams.md#2-diagrama-de-entidades).
> Nenhuma entidade foi adicionada apenas para aumentar complexidade — cada
> uma existe porque um requisito explícito do escopo (seções 4, 5 e 7 do
> pedido original) a exige.

## Convenções

- Todo identificador primário é `id` (UUID).
- Todo relacionamento obrigatório é modelado com FK não-nula; opcional, com
  FK anulável.
- Campos de auditoria (`createdAt`, `updatedAt`) existem em todas as
  entidades e são omitidos das tabelas abaixo por brevidade.

---

## User

Representa qualquer pessoa com login no sistema — cliente da loja **ou**
usuário administrativo. Um único modelo evita duplicar lógica de
autenticação (ver [ADR-004](../architecture/decisions.md#adr-004-autenticação-e-autorização)).

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `name` | string | |
| `email` | string | único |
| `passwordHash` | string | nulo se login apenas social (futuro) |
| `phone` | string | opcional, usado para contato/WhatsApp |
| `role` | enum(`customer`, `staff`, `admin`) | default `customer` |
| `emailVerifiedAt` | datetime? | |

**Relacionamentos:** possui várias `Address`, várias `Order`, várias
`Favorite`, várias `Review`, um `Cart` (quando autenticado).

---

## Address

Endereço de entrega/cobrança vinculado a um cliente.

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `userId` | UUID | FK → User |
| `label` | string | ex.: "Casa", "Trabalho" |
| `recipientName` | string | |
| `zipCode` | string | CEP, usado para cotação de frete |
| `street`, `number`, `complement`, `neighborhood`, `city`, `state` | string | |
| `isDefault` | boolean | |

---

## Brand

Marca comercializada pela loja (ex.: Lancôme, Natura) — central ao
posicionamento "multimarcas".

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `name` | string | |
| `slug` | string | único, usado em URL |
| `logoImageUrl` | string? | |
| `description` | text? | |

**Relacionamentos:** possui vários `Product`.

---

## Category

Categoria de produto, com suporte a subcategoria via autorreferência (ex.:
Skincare → Hidratantes).

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `name` | string | |
| `slug` | string | único |
| `parentCategoryId` | UUID? | FK → Category (nulo = categoria raiz) |
| `iconKey` | string? | referência ao ícone do Design System (ex.: `perfumes`, `skincare`) |

---

## Product

Produto comercializado — a unidade "conceitual" (ex.: "La Vie Est Belle"),
não a unidade vendível em si (isso é `ProductVariant`).

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `name` | string | |
| `slug` | string | único, usado em URL e SEO |
| `description` | text | descrição longa (página de produto) |
| `shortDescription` | string? | usada em ProductCard |
| `brandId` | UUID | FK → Brand |
| `categoryId` | UUID | FK → Category (subcategoria, se aplicável) |
| `status` | enum(`draft`, `active`, `archived`) | controla visibilidade na loja |
| `attributes` | JSONB | atributos dinâmicos por categoria (ex.: tom, tipo de pele) — ver [ADR-003](../architecture/decisions.md#adr-003-banco-de-dados-e-orm) |
| `searchVector` | tsvector | índice de busca — ver [ADR-008](../architecture/decisions.md#adr-008-estratégia-de-busca) |

**Relacionamentos:** possui várias `ProductVariant`, várias `ProductImage`,
recebe várias `Review`, é alvo de várias `Favorite`.

---

## ProductVariant

Unidade vendível concreta (ex.: "La Vie Est Belle 50ml"). Separar de
`Product` evita duplicar nome/descrição/marca para cada variação — apenas o
que muda (SKU, preço, estoque, tamanho/cor) fica aqui.

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `productId` | UUID | FK → Product |
| `sku` | string | único |
| `variantLabel` | string | ex.: "50ml", "Tom Nude 02" |
| `price` | decimal | preço cheio |
| `promotionalPrice` | decimal? | preço com desconto, se aplicável |
| `weightGrams` | int | usado no cálculo de frete |
| `dimensionsCm` | JSONB | `{ altura, largura, profundidade }`, usado no cálculo de frete |

**Relacionamentos:** possui um `Inventory` (1:1), é referenciada por
`CartItem` e `OrderItem`.

---

## ProductImage

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `productId` | UUID | FK → Product |
| `url` | string | armazenada no Cloudflare R2 — [ADR-007](../architecture/decisions.md#adr-007-armazenamento-de-imagens) |
| `altText` | string | obrigatório — requisito de acessibilidade (ver SDD §14) |
| `position` | int | ordem de exibição na galeria |

---

## Inventory

Estoque, separado de `ProductVariant` para isolar a lógica de
reserva/baixa (relevante durante o checkout, onde há concorrência entre
carrinhos simultâneos).

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `productVariantId` | UUID | FK → ProductVariant, único (1:1) |
| `quantityAvailable` | int | estoque livre para venda |
| `quantityReserved` | int | reservado por carrinhos em checkout ativo |
| `lowStockThreshold` | int | usado para alertas no painel admin |

**Regra de expiração da reserva:** toda reserva criada em `quantityReserved`
tem um tempo de vida de **15 minutos** a partir do início da etapa de
pagamento do checkout. Se o pagamento não for confirmado dentro desse
prazo, a reserva é liberada automaticamente de volta para
`quantityAvailable` — sem isso, carrinhos abandonados travariam estoque
indefinidamente. Mecanismo de expiração (job agendado vs. checagem
sob demanda no momento da baixa) é detalhe de implementação, não de domínio.

---

## Cart / CartItem

Carrinho — existe tanto para visitantes (identificado por cookie/sessão)
quanto para clientes autenticados (vinculado a `User`), conforme requisito
explícito da seção 4 do escopo.

**Cart**

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `userId` | UUID? | nulo para visitante |
| `sessionToken` | string? | usado para carrinho de visitante; migrado para `userId` no login |
| `couponId` | UUID? | FK → Coupon, se cupom aplicado |

**CartItem**

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `cartId` | UUID | FK → Cart |
| `productVariantId` | UUID | FK → ProductVariant |
| `quantity` | int | |
| `unitPriceSnapshot` | decimal | preço no momento da adição (auditoria/consistência de exibição) |

**Regra de merge no login:** se o visitante já tinha um carrinho
(`sessionToken`) e o usuário autenticado também já possuía um `Cart`
próprio, os `CartItem`s são combinados por `productVariantId`: quando a
mesma variação aparece nos dois carrinhos, as quantidades são **somadas**,
respeitando como teto o `Inventory.quantityAvailable` daquela variação;
quando a variação existe em apenas um dos carrinhos, o item é mantido como
está. O carrinho de visitante é descartado após o merge.

**Regra de negócio (não duplicada em outro lugar):** subtotal, desconto,
frete e total do carrinho são **calculados na camada de serviço `cart`**,
nunca persistidos como campo redundante — evita divergência entre dado
armazenado e regra de cálculo.

---

## Order / OrderItem

Pedido — criado a partir do carrinho no momento da confirmação do checkout.

**Order**

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `userId` | UUID? | nulo se pedido de visitante (checkout sem conta) |
| `shippingRecipientName`, `shippingZipCode`, `shippingStreet`, `shippingNumber`, `shippingComplement`, `shippingNeighborhood`, `shippingCity`, `shippingState` | string | **snapshot** do endereço de entrega no momento da compra — copiado de `Address` na confirmação do checkout, não uma FK viva (ver nota abaixo) |
| `status` | enum(`pending_payment`, `paid`, `processing`, `shipped`, `delivered`, `canceled`, `refunded`) | |
| `subtotal`, `shippingCost`, `discountTotal`, `total` | decimal | valores congelados no momento da criação do pedido |
| `couponId` | UUID? | FK → Coupon |
| `shippingMethod` | string | transportadora/serviço escolhido (Melhor Envio) |
| `trackingCode` | string? | preenchido após postagem |

> **Por que não é uma FK para `Address`:** um pedido de visitante não tem
> `User`, então não pode ter um `Address` do livro de endereços (que exige
> `userId`); e mesmo para cliente autenticado, se o endereço original for
> editado ou apagado depois, o histórico do pedido não pode mudar
> retroativamente. Isso segue o mesmo padrão de snapshot já usado em
> `CartItem.unitPriceSnapshot` e `OrderItem.unitPrice` — nada no domínio de
> pedido deve depender de um registro mutável de outra entidade.

**OrderItem**

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `orderId` | UUID | FK → Order |
| `productVariantId` | UUID | FK → ProductVariant |
| `quantity` | int | |
| `unitPrice` | decimal | preço congelado no momento da compra |

**Relacionamentos:** possui um ou mais `Payment` (**1:N** — cada tentativa de
pagamento gera um novo registro; ver critério de "pagamento ativo" abaixo).

---

## Payment

Registro de uma **tentativa** de pagamento associada a um pedido — isolado de
`Order` justamente para suportar múltiplas tentativas (ex.: pagamento
recusado e retentado com outro método). A relação é **1:N** a partir de
`Order`, nunca 1:1.

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `orderId` | UUID | FK → Order |
| `provider` | string | `mercado_pago` — [ADR-005](../architecture/decisions.md#adr-005-gateway-de-pagamento) |
| `method` | enum(`pix`, `boleto`, `credit_card`) | |
| `installments` | int | número de parcelas, quando aplicável |
| `status` | enum(`pending`, `approved`, `rejected`, `refunded`) | |
| `externalReferenceId` | string | ID da transação no Mercado Pago — usado como **chave de idempotência** ao processar webhooks (ver [SDD §15](../sdd.md#15-segurança)) |

**Critério de "pagamento ativo":** o `Payment` mais recente cujo `status` não
seja `rejected` é o que representa o estado real do pedido; tentativas
anteriores rejeitadas permanecem no histórico apenas para auditoria, nunca
são apagadas ou sobrescritas.

---

## Coupon

Cupom de desconto (ex.: `BEMVINDA10`, visto na barra promocional da Home).

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `code` | string | único, ex.: `BEMVINDA10` |
| `discountType` | enum(`percentage`, `fixed`) | |
| `discountValue` | decimal | |
| `minOrderValue` | decimal? | valor mínimo do pedido para aplicar |
| `maxUses` | int? | limite total de usos |
| `maxUsesPerUser` | int? | |
| `validFrom`, `validUntil` | datetime | |

---

## Promotion

Promoção aplicada diretamente a produtos (diferente de `Coupon`, que é
inserido manualmente pelo cliente) — ex.: "24% OFF" visto no ProductCard do
kit de UI.

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `name` | string | |
| `discountPercentage` | decimal | |
| `startsAt`, `endsAt` | datetime | |

**Relacionamentos:** aplicada a vários `Product` (N:N via tabela de junção).

---

## Favorite

Lista de favoritos do cliente (ícone de coração visto no header e no
ProductCard).

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `userId` | UUID | FK → User |
| `productId` | UUID | FK → Product |

Restrição de unicidade: `(userId, productId)`.

---

## Review

Avaliação de produto (estrelas + contagem, visto no kit de UI: "4,2 (128
avaliações)").

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `userId` | UUID | FK → User |
| `productId` | UUID | FK → Product |
| `rating` | int | 1–5 |
| `comment` | text? | |
| `status` | enum(`pending`, `approved`, `rejected`) | moderação antes de publicar publicamente — ver [Open Questions](../open-questions.md) |

---

## Entidades administrativas adicionais

### Banner

Conteúdo do Hero/promoções gerenciável via painel admin (seção 5 do
escopo — "banners").

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | |
| `title`, `subtitle` | string | |
| `imageUrl` | string | |
| `ctaLabel`, `ctaUrl` | string | |
| `position` | enum(`home_hero`, `home_secondary`, `category_top`) | |
| `startsAt`, `endsAt` | datetime? | |

### StoreSettings

Configurações gerais da loja (seção 5 — "configurações da loja"):
informações de contato e redes sociais.

| Campo | Tipo | Observação |
|---|---|---|
| `id` | UUID | linha única (singleton) |
| `whatsappNumber` | string | |
| `instagramHandle` | string | |
| `supportEmail` | string | |

**Removido:** `freeShippingThreshold` (era `decimal`, ex.: 199,00). A dona
confirmou em 2026-08-20 que a loja não oferece frete grátis por valor mínimo.
O campo era obrigatório, então forçaria quem criasse a linha singleton a
inventar um valor — e valor inventado aqui reaparece como promessa na vitrine.
Removido do banco pela migration `20260820125717_remove_free_shipping_threshold`.

## Entidades explicitamente **não criadas** nesta fase

- **`Wishlist` separada de `Favorite`**: não há requisito distinto entre os
  dois conceitos nos materiais — `Favorite` cobre o caso de uso.
- **`Warehouse` (múltiplos depósitos)**: nada nos requisitos indica operação
  multi-depósito; `Inventory` é modelado por variante, não por local. Se
  isso mudar, é uma decisão de arquitetura nova (exige ADR).
- **Entidade dedicada a "Kit"** (visto como categoria de produto na Home):
  tratado como um valor de `Category`, não uma entidade própria — um kit é
  um produto vendável como outro qualquer.
