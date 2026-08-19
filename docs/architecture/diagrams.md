# Diagramas de Arquitetura — Cidinha Multimarcas

> Diagramas Mermaid representando a arquitetura **real proposta** para este
> projeto (ver [decisions.md](decisions.md) para a justificativa de cada
> escolha), não exemplos genéricos.

## 1. Arquitetura geral

```mermaid
flowchart TB
    subgraph Client["Cliente"]
        Browser["Navegador / Mobile"]
    end

    subgraph Frontend["Frontend — Next.js (App Router)"]
        SSR["Server Components (SSR / ISR / SSG)"]
        CSR["Client Components (carrinho, filtros, favoritos)"]
    end

    subgraph Backend["Backend — Route Handlers (mesma app)"]
        API["API interna (HTTP fina)"]
        subgraph Services["Camada de serviço por domínio"]
            SvcCatalog["catalog"]
            SvcCart["cart / checkout"]
            SvcOrders["orders"]
            SvcCustomers["customers"]
            SvcPromo["promotions"]
        end
    end

    subgraph Data["Dados"]
        DB[("PostgreSQL — Neon")]
        Cache[("Redis — Upstash")]
    end

    subgraph External["Serviços externos"]
        MP["Mercado Pago"]
        ME["Melhor Envio"]
        R2["Cloudflare R2 (imagens)"]
        WA["WhatsApp Business"]
    end

    Browser --> SSR
    Browser --> CSR
    SSR --> API
    CSR --> API
    API --> Services
    Services --> DB
    Services --> Cache
    SvcCart -->|"cotação de frete"| ME
    SvcOrders -->|"cobrança"| MP
    SSR -->|"imagens otimizadas"| R2
    CSR -.->|"link direto"| WA
```

## 2. Diagrama de entidades

Ver modelo conceitual completo em [Domain Model](../domain/domain-model.md).

```mermaid
erDiagram
    USER ||--o{ ADDRESS : possui
    USER ||--o{ ORDER : realiza
    USER ||--o{ FAVORITE : marca
    USER ||--o{ REVIEW : escreve
    USER ||--o| CART : possui

    CATEGORY ||--o{ CATEGORY : "subcategoria de"
    CATEGORY ||--o{ PRODUCT : classifica
    BRAND ||--o{ PRODUCT : fabrica

    PRODUCT ||--o{ PRODUCT_VARIANT : possui
    PRODUCT ||--o{ PRODUCT_IMAGE : possui
    PRODUCT ||--o{ FAVORITE : "é favoritado em"
    PRODUCT ||--o{ REVIEW : recebe
    PRODUCT_VARIANT ||--|| INVENTORY : "controla estoque via"

    CART ||--o{ CART_ITEM : contém
    CART_ITEM }o--|| PRODUCT_VARIANT : referencia

    ORDER ||--o{ ORDER_ITEM : contém
    ORDER ||--o{ PAYMENT : "tentativas de pagamento"
    ORDER_ITEM }o--|| PRODUCT_VARIANT : referencia

    COUPON ||--o{ ORDER : aplicado_em
    PROMOTION ||--o{ PRODUCT : aplicada_em
```

## 3. Fluxo de compra

```mermaid
flowchart LR
    A["Cliente navega no\ncatálogo / busca"] --> B["Página de Produto"]
    B --> C{"Adicionar\nao carrinho?"}
    C -->|Sim| D["Carrinho"]
    D --> E["Checkout: identificação\n(login ou visitante)"]
    E --> F["Checkout: endereço\nde entrega"]
    F --> G["Checkout: cotação\nde frete (Melhor Envio)"]
    G --> H["Checkout: forma de\npagamento (Mercado Pago)"]
    H --> I["Resumo do pedido"]
    I --> J{"Pagamento\naprovado?"}
    J -->|Sim| K["Pedido confirmado"]
    J -->|Não| L["Erro de pagamento\n— retorna ao checkout"]
    K --> M["Processamento do pedido\n(reserva de estoque baixada)"]
    M --> N["Envio / rastreio"]
    N --> O["Pedido entregue"]
```

## 4. Fluxo de autenticação

```mermaid
flowchart TD
    Start["Cliente acessa área\nrestrita (conta, checkout, pedidos)"] --> Check{"Sessão\nativa?"}
    Check -->|Sim| Role{"Verificar role"}
    Check -->|Não| Login["Tela de login"]

    Login --> Method{"Método"}
    Method -->|"E-mail + senha"| Credentials["Auth.js — Credentials Provider"]
    Method -->|"Cadastro novo"| Register["Criar conta (User, role=customer)"]

    Credentials --> Validate{"Credenciais\nválidas?"}
    Validate -->|Sim| Session["Cria sessão (cookie)"]
    Validate -->|Não| Error["Erro de login"]
    Register --> Session

    Session --> Role
    Role -->|customer| Store["Acesso à loja e\nárea do cliente"]
    Role -->|"staff / admin"| Admin["Acesso ao /admin\n(conforme permissão)"]
    Role -->|"sem permissão suficiente"| Denied["403 — acesso negado"]
```

## 5. Fluxo administrativo

```mermaid
flowchart TD
    A["Usuário admin/staff\nfaz login"] --> B["Middleware verifica\nrole em /admin"]
    B -->|"role insuficiente"| Denied["403 — redireciona"]
    B -->|"role válida"| C["Dashboard administrativo"]

    C --> D["Gestão de Produtos"]
    C --> E["Gestão de Pedidos"]
    C --> F["Gestão de Estoque"]
    C --> G["Gestão de Clientes"]
    C --> H["Cupons e Promoções"]
    C --> I["Banners e Conteúdo"]
    C --> J["Relatórios"]
    C --> K["Configurações da loja"]

    D --> D1["Criar / editar / arquivar\nproduto e variações"]
    E --> E1["Atualizar status do pedido\n(processando → enviado → entregue)"]
    F --> F1["Ajustar estoque manualmente\nou via importação"]
    G --> G1["Visualizar histórico e\ndados do cliente"]
    H --> H1["Criar cupom / definir\nregras de promoção"]
    K --> K1["Gerenciar usuários\nadministrativos e permissões\n(apenas role=admin)"]
```
