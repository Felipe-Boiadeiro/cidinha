# Architecture Decision Records (ADR) — Cidinha Multimarcas

Cada decisão relevante de arquitetura segue o formato **Problema → Opções →
Escolha → Justificativa → Trade-offs**, conforme exigido pela
[Constitution](../constitution.md) (regra 7).

**Deciders:** time técnico do projeto Cidinha Multimarcas
**Status geral:** ADR-001 a ADR-010 estão como **Proposed** — decisões
técnicas recomendadas, ainda não validadas com o negócio (custos de
gateway/frete, por exemplo, dependem de contratação real). ADR-011 e ADR-012
estão **Accepted** — foram decididas explicitamente pelo responsável do
projeto na abertura da fase de implementação. Ver
[Open Questions](../open-questions.md).

---

## ADR-001: Estratégia de renderização do frontend

**Status:** Proposed
**Data:** 2026-08-19

### Contexto

O e-commerce precisa de páginas de produto e categoria indexáveis por
buscadores (SEO é requisito explícito), com boa performance percebida, e ao
mesmo tempo de uma experiência interativa rica (carrinho, favoritos, filtros)
tanto para clientes quanto para o painel administrativo.

### Opções consideradas

**A. SPA pura (client-side rendering)**
| Dimensão | Avaliação |
|---|---|
| Complexidade | Baixa |
| SEO | Ruim sem trabalho extra significativo |
| Performance percebida | Ruim em conexões móveis (tela em branco até hidratar) |

Prós: simplicidade de desenvolvimento. Contras: contraria diretamente o
requisito de SEO da Constitution.

**B. SSR/SSG/ISR com Next.js (App Router)**
| Dimensão | Avaliação |
|---|---|
| Complexidade | Média |
| SEO | Excelente (HTML já renderizado, metadata por rota) |
| Performance percebida | Boa (streaming, cache por rota) |
| Familiaridade do ecossistema | Alta — stack dominante em e-commerce React hoje |

Prós: página de produto/categoria pode ser estática ou incrementalmente
revalidada (ISR), carrinho/checkout pode ser client-side onde faz sentido.
Contras: curva de aprendizado de Server Components para quem só conhece SPA.

**C. Framework multi-page tradicional (ex.: Laravel/Django com templates
server-side)**
| Dimensão | Avaliação |
|---|---|
| Complexidade | Média |
| SEO | Excelente |
| Interatividade rica (carrinho, filtros dinâmicos) | Exige JS extra por cima (ex.: htmx/Alpine) |

Prós: simplicidade conceitual. Contras: o time de design já produziu um kit
de UI orientado a componentes reutilizáveis (states, variants) — um stack
de componentização (React) aproveita melhor esse material do que templates
server-side clássicos.

### Decisão

**Next.js (App Router) com TypeScript**, combinando SSG para páginas
institucionais, ISR para catálogo/produto, e Server/Client Components
conforme a necessidade de interatividade de cada parte da tela.

### Justificativa

Atende ao requisito de SEO sem sacrificar interatividade, e o modelo de
componentes mapeia diretamente para o Design System já documentado (Button,
Card, ProductCard etc. como componentes React reutilizáveis).

### Trade-offs

- Ganha: SEO forte, performance, DX moderna, ecossistema maduro para
  e-commerce (pagamento, imagens, i18n).
- Perde: exige que o time entenda a divergência entre Server e Client
  Components — mais complexo que uma SPA simples.

### Consequências

- Todas as rotas públicas (Home, categoria, produto, institucional) devem
  ser Server Components por padrão.
- Interatividade (carrinho, favoritos, filtros client-side) usa Client
  Components isolados, não a árvore inteira.

---

## ADR-002: Monólito modular vs. microsserviços

**Status:** Proposed
**Data:** 2026-08-19

### Contexto

É preciso decidir a granularidade dos serviços de backend (catálogo,
carrinho, pedidos, clientes, administração) para uma loja multimarcas de
porte pequeno/médio, operada por um time enxuto.

### Opções consideradas

**A. Microsserviços** (um serviço por domínio, com banco próprio)
| Dimensão | Avaliação |
|---|---|
| Complexidade operacional | Alta (deploy, observabilidade, comunicação entre serviços) |
| Escalabilidade independente | Alta |
| Adequação ao tamanho do time | Baixa |

Contras diretos: a Constitution proíbe explicitamente introduzir
complexidade não justificada pela escala atual (regra 7). Não há indício nos
requisitos de volume que justifique escalar módulos independentemente.

**B. Monólito modular** (uma aplicação, módulos de domínio com fronteiras
internas claras)
| Dimensão | Avaliação |
|---|---|
| Complexidade operacional | Baixa |
| Escalabilidade independente | Baixa (mas suficiente para o porte da loja) |
| Adequação ao tamanho do time | Alta |
| Caminho de evolução | Módulos bem isolados podem virar serviços depois, se necessário |

**C. Monólito não-modular** (tudo acoplado, sem fronteiras de domínio)

Contras diretos: viola a regra de "não duplicar lógica" e o princípio de
arquitetura modular da Constitution.

### Decisão

**Monólito modular** dentro da mesma aplicação Next.js: módulos de domínio
(`catalog`, `cart`, `orders`, `customers`, `admin`, `payments`, `shipping`)
como pastas com fronteiras de import explícitas, cada um com sua própria
camada de serviço sobre o banco de dados compartilhado.

### Justificativa

Reduz custo operacional e cognitivo para um time pequeno, mantém a
possibilidade de extrair um módulo para serviço próprio no futuro se o
volume justificar, sem pagar o custo de microsserviços agora.

### Trade-offs

- Ganha: deploy único, debugging mais simples, menor custo de
  infraestrutura.
- Perde: não é possível escalar um módulo (ex.: catálogo) independentemente
  do resto sem refatoração futura.

### Consequências

- Toda regra de negócio vive na camada de serviço do módulo correspondente,
  nunca em componentes de UI ou em route handlers diretamente.
- Painel administrativo é parte da mesma aplicação (ver ADR-010), não um
  serviço separado.

---

## ADR-003: Banco de dados e ORM

**Status:** Proposed
**Data:** 2026-08-19

### Contexto

O domínio (produtos, variações, pedidos, estoque, cupons) é fortemente
relacional, com necessidade de transações consistentes (ex.: reserva de
estoque no checkout).

### Opções consideradas

**A. PostgreSQL + Prisma ORM**
| Dimensão | Avaliação |
|---|---|
| Adequação ao domínio relacional | Excelente |
| Suporte a transações | Excelente (ACID) |
| DX com TypeScript | Excelente (tipos gerados automaticamente) |
| Ecossistema gerenciado | Amplo (Neon, Supabase, RDS etc.) |

**B. MongoDB (NoSQL orientado a documentos)**
| Dimensão | Avaliação |
|---|---|
| Adequação ao domínio relacional | Ruim — pedidos/estoque/cupons têm relações e integridade referencial fortes |
| Transações multi-documento | Suportadas, mas não é o caso de uso natural do banco |

Contras diretos: modelagem de e-commerce com estoque/pedidos/promoções é
essencialmente relacional; NoSQL aqui adicionaria complexidade sem benefício
claro.

**C. MySQL + Prisma/TypeORM**

Equivalente tecnicamente ao Postgres para este caso de uso; Postgres foi
preferido pelo suporte superior a full-text search nativo (relevante para
ADR-008) e maior adoção nos provedores serverless modernos.

### Decisão

**PostgreSQL** como banco relacional, acessado via **Prisma ORM**.

### Justificativa

Domínio fortemente relacional, necessidade de integridade referencial e
transações (estoque, pedidos), tipagem ponta-a-ponta com TypeScript via
Prisma, e possibilidade de usar busca full-text nativa do Postgres sem
introduzir outro sistema (ver ADR-008).

### Trade-offs

- Ganha: consistência forte, tipos gerados, migrations versionadas.
- Perde: menos flexível que NoSQL para dados semi-estruturados (ex.: atributos
  de produto muito variáveis por categoria) — mitigado com um campo `JSONB`
  para atributos dinâmicos (ver [Domain Model](../domain/domain-model.md)).

### Consequências

- Toda alteração de schema passa por migration versionada (Prisma Migrate).
- Hospedagem gerenciada recomendada: **Neon** (Postgres serverless, branching
  de banco para ambientes de preview) — ver ADR-009.

---

## ADR-004: Autenticação e autorização

**Status:** Proposed
**Data:** 2026-08-19

### Contexto

O sistema precisa autenticar clientes (loja) e usuários administrativos
(painel), com níveis de permissão distintos para o admin (seção 5 do SDD).

### Opções consideradas

**A. Auth.js (NextAuth) com papéis (roles)**
| Dimensão | Avaliação |
|---|---|
| Integração com Next.js | Nativa |
| Suporte a múltiplos provedores (credenciais, e-mail, social) | Sim |
| Custo | Gratuito (self-hosted) |
| RBAC | Precisa ser modelado manualmente (campo `role` no usuário) |

**B. Serviço de auth gerenciado (ex.: Clerk, Auth0)**
| Dimensão | Avaliação |
|---|---|
| Velocidade de implementação | Alta |
| Custo | Recorrente, escala com número de usuários |
| Controle sobre dados de usuário | Menor (dados ficam no provedor terceiro) |

**C. Dois sistemas de autenticação separados** (um para loja, outro para admin)

Contras diretos: duplica lógica de sessão/autenticação, violando a regra de
"não duplicar lógica" da Constitution.

### Decisão

**Auth.js (NextAuth v5)** com um único sistema de autenticação e um campo
`role` (`customer`, `staff`, `admin`) no modelo `User`, controlando acesso
via middleware de rota.

### Justificativa

Evita duplicação de lógica de autenticação, integra nativamente com o
App Router, e não introduz custo recorrente por usuário — adequado a uma
loja de porte pequeno/médio.

### Trade-offs

- Ganha: um único fluxo de login/sessão, controle total sobre dados de
  usuário, custo zero de licenciamento.
- Perde: funcionalidades prontas de provedores gerenciados (ex.: MFA nativo,
  detecção de fraude) precisam ser adicionadas manualmente se necessárias no
  futuro.

### Consequências

- Rotas sob `/admin` exigem `role IN (staff, admin)` no middleware.
- Login social (Google) é opcional/futuro — ver
  [Open Questions](../open-questions.md).

---

## ADR-005: Gateway de pagamento

**Status:** Proposed
**Data:** 2026-08-19

### Contexto

O checkout precisa processar pagamentos no mercado brasileiro, com os métodos
que a cliente espera: **Pix, boleto e cartão à vista**.

A dona confirmou em 2026-08-20 que **a loja não parcela**. O contexto original
deste ADR dizia "cartão parcelado" e foi corrigido — a promessa de "6x sem
juros" que estava na Home foi removida do site.

### Opções consideradas

**A. Mercado Pago**
| Dimensão | Avaliação |
|---|---|
| Suporte a Pix/boleto | Nativo |
| Taxas (agosto/2026) | Pix 0,99% · boleto ≈ R$ 3,49 · cartão 3,03%–4,98% conforme prazo |
| Adoção no Brasil | Muito alta — reconhecido pelo consumidor final |
| Documentação/SDK para Node.js | Madura |

**B. Stripe**
| Dimensão | Avaliação |
|---|---|
| Suporte a Pix | **Só por convite**, e exige 60 dias de processamento prévio |
| Adoção no Brasil | Menor reconhecimento pelo consumidor final de e-commerce popular |
| Experiência de integração | A melhor do mercado |

Contras diretos: **não dá para começar com ele.** O Pix depende de convite e
de histórico de processamento que uma loja nova não tem — ou seja, o método
mais usado no varejo online brasileiro estaria indisponível no lançamento.
Eliminado nesta fase apesar da qualidade da documentação.

**C. PagSeguro / PagBank**
| Dimensão | Avaliação |
|---|---|
| Pix | **Grátis** para recebimento |
| Adoção no Brasil | Alta |
| Ecossistema de desenvolvedor | Menor que o do Mercado Pago |

O Pix gratuito é o diferencial mais forte da lista e pesa em catálogo de
ticket baixo. Fica como segunda opção real.

**D. Pagar.me (Stone)**

Taxa de cartão negociável por volume (~3,19% de partida) e split nativo. O
split é irrelevante aqui — não há vendedores terceiros. A marca não aparece
para quem compra, então não ajuda na confiança do primeiro checkout. Vira
candidata forte **se o volume crescer** a ponto de a taxa de cartão pesar.

**E. Plataformas de checkout completo (CartPanda, Appmax, Yampi)**

Contras diretos: **resolvem um problema que este projeto já não tem.**
Substituem catálogo e checkout inteiros, para quem monta página de venda do
zero mirando tráfego pago (dropshipping, infoproduto). A loja já existe com
catálogo, carrinho e identidade próprios. Além disso cobram o cartão mais
caro do levantamento — CartPanda entre 4,99% e 5,99% conforme prazo.

**F. Gateway próprio direto com adquirentes (ex.: Cielo, Rede)**

Contras diretos: exige certificação PCI mais complexa e integração
individual por adquirente — complexidade desproporcional ao porte do
projeto.

**G. Tornar-se instituição de pagamento**

Descartado. Exige autorização prévia do Banco Central, **capital mínimo de
R$ 15 milhões** para prestador de tecnologia no sistema de pagamentos,
certificação PCI DSS independente e plano de negócios com três anos de
projeção. Não é opção nem de médio prazo para o porte da loja.

### Decisão

**Mercado Pago** (Checkout Pro ou Payment Bricks) como gateway primário.

### Justificativa

> **Revisada em 2026-08-21.** A justificativa original apoiava-se em
> "parcelamento nativo", citando a promessa de "6x sem juros" que estava na
> Home. Essa promessa foi **removida do site** a pedido da dona, que
> confirmou que a loja não parcela. O argumento caiu, mas a decisão se
> sustenta por outros dois motivos — mais fortes para uma loja que está
> abrindo.

1. **Reconhecimento pelo consumidor.** É a marca que a cliente brasileira já
   reconhece na hora de pagar. Numa loja nova, sem histórico e sem avaliações,
   isso reduz abandono de carrinho — que é o maior risco do primeiro checkout.
2. **Pix a 0,99%**, a menor taxa do levantamento, para o método hoje dominante
   no varejo online brasileiro.
3. SDK maduro para integração server-side sem expor dados de cartão à
   aplicação, o que reduz o escopo de compliance PCI.

Sem parcelamento, a taxa de cartão do Mercado Pago (mais alta que a da
Pagar.me) pesa menos na conta.

### Trade-offs

- Ganha: confiança no checkout, Pix mais barato, menor esforço de compliance.
- Perde: taxa de cartão à vista maior que a da Pagar.me — aceitável enquanto o
  volume for baixo e não houver parcelamento.
- Perde: dependência de um único gateway (mitigado ao isolar a integração
  atrás de uma camada de serviço de pagamento — ver ADR-002).

### Consequências

- **Esta escolha depende de validação comercial** (taxas, prazo de
  repasse, contrato) — está registrada aqui como decisão técnica
  recomendada, não como contrato fechado. Ver
  [Open Questions](../open-questions.md).
- A camada de serviço de pagamento deve ser desenhada para permitir troca de
  gateway sem alterar o domínio de `Order`/`Payment`.

---

## ADR-006: Cálculo e contratação de frete

**Status:** Proposed
**Data:** 2026-08-19

### Contexto

O checkout precisa calcular frete por CEP, peso e dimensões, com opções de
transportadora, e a Home já promete "frete grátis acima de R$199" e "envio
rápido para todo o Brasil".

### Opções consideradas

**A. Melhor Envio (agregador de transportadoras)**
| Dimensão | Avaliação |
|---|---|
| Cobertura de transportadoras | Múltiplas (Correios + privadas) na mesma API |
| Custo de integração | Baixo — uma única API |
| Comparação de preço/prazo | Nativa |

**B. Integração direta com Correios**
| Dimensão | Avaliação |
|---|---|
| Cobertura | Apenas Correios |
| Custo de integração | Médio, API própria mais antiga |
| Flexibilidade de transportadora | Baixa |

Contras diretos: limita a loja a uma única transportadora, reduzindo opções
de prazo/preço para o cliente.

### Decisão

**Melhor Envio** como camada de cálculo e contratação de frete, com Correios
incluído como uma das transportadoras disponíveis.

### Justificativa

Uma única integração cobre múltiplas transportadoras, permitindo comparar
preço e prazo automaticamente e simplificando a manutenção.

### Trade-offs

- Ganha: flexibilidade de transportadora, menor esforço de integração.
- Perde: dependência de um agregador terceiro (mitigado pela mesma camada de
  serviço isolada de ADR-002).

### Consequências

- A regra "frete grátis acima de R$199" é lógica de negócio no módulo
  `shipping`, aplicada sobre o resultado da cotação, não uma configuração do
  provedor externo.

---

## ADR-007: Armazenamento de imagens

**Status:** Proposed
**Data:** 2026-08-19

### Contexto

O catálogo depende fortemente de imagens de produto de alta qualidade
(fotografia still-life, conforme visto em `Home.jpg`), além das imagens de
marca (logo, ícones, padrão floral).

### Opções consideradas

**A. Cloudflare R2 (armazenamento compatível com S3) + Next/Image**
| Dimensão | Avaliação |
|---|---|
| Custo de egress | Zero (diferencial do R2 frente a S3) |
| Compatibilidade | API compatível com S3, ferramentas maduras |
| Otimização de entrega | Via Next/Image + CDN |

**B. AWS S3 + CloudFront**
| Dimensão | Avaliação |
|---|---|
| Custo de egress | Cobrado por GB transferido |
| Maturidade | Altíssima |

**C. Armazenamento no próprio banco de dados**

Contras diretos: antipadrão para arquivos binários grandes, degrada
performance do banco relacional usado para o domínio transacional.

### Decisão

**Cloudflare R2** para armazenamento de imagens, servidas com otimização via
`next/image`.

### Justificativa

Catálogo de e-commerce com fotografia de produto gera tráfego de imagem
significativo; o custo zero de egress do R2 é economicamente mais previsível
que S3 para esse padrão de uso, mantendo compatibilidade de API S3 (baixo
custo de troca futura).

### Trade-offs

- Ganha: custo previsível, boa integração com pipeline de imagem do Next.js.
- Perde: ecossistema de ferramentas de terceiros ligeiramente menor que o do
  S3 (mitigado pela compatibilidade de API).

### Consequências

- Toda URL de imagem de produto é resolvida através do componente
  `next/image`, nunca `<img>` cru, para herdar lazy-loading e otimização de
  formato.

---

## ADR-008: Estratégia de busca

**Status:** Proposed
**Data:** 2026-08-19

### Contexto

A Home expõe uma busca central proeminente. O catálogo inicial é de porte
pequeno/médio (loja multimarcas, não um marketplace massivo).

### Opções consideradas

**A. Busca nativa do PostgreSQL (tsvector + pg_trgm)**
| Dimensão | Avaliação |
|---|---|
| Custo adicional de infraestrutura | Zero — usa o banco já escolhido (ADR-003) |
| Qualidade de relevância | Boa para catálogos pequenos/médios |
| Tolerância a erro de digitação | Suportada via `pg_trgm` (similaridade) |
| Escalabilidade para catálogos muito grandes | Limitada |

**B. Motor de busca dedicado (Meilisearch, Algolia, Elasticsearch)**
| Dimensão | Avaliação |
|---|---|
| Custo adicional de infraestrutura | Novo serviço a operar (ou custo recorrente, no caso de Algolia) |
| Qualidade de relevância | Superior em catálogos grandes |
| Adequação à escala atual | Desproporcional — a Constitution proíbe complexidade não justificada |

### Decisão

**Busca full-text nativa do PostgreSQL** (`tsvector` + `pg_trgm`) na fase
inicial, com **caminho de upgrade documentado** para Meilisearch caso o
catálogo ou o volume de busca cresçam a ponto de justificar.

### Justificativa

Evita adicionar um novo serviço de infraestrutura sem necessidade
comprovada, conforme regra de escalabilidade da Constitution. Postgres já
está no stack (ADR-003).

### Trade-offs

- Ganha: zero custo/infraestrutura adicional, simplicidade operacional.
- Perde: relevância de busca inferior a um motor dedicado em catálogos muito
  grandes — aceitável para o porte inicial da loja.

### Consequências

- Índice `tsvector` sobre nome, descrição, marca e categoria do produto —
  **não** sobre o campo `attributes` (JSONB, ver
  [Domain Model — Product](../domain/domain-model.md#product)). Atributos
  dinâmicos (tom, tipo de pele etc.) alimentam **filtros estruturados**, não
  a busca textual livre; misturar os dois exigiria indexação adicional não
  justificada nesta fase.
- Critério objetivo de migração para motor dedicado deve ser definido antes
  do lançamento (ex.: número de produtos ou latência de busca) — ver
  [Open Questions](../open-questions.md).

---

## ADR-009: Hospedagem e deploy

**Status:** Proposed
**Data:** 2026-08-19

### Contexto

Time pequeno, necessidade de deploy simples, preview de branches, e stack
já centrada em Next.js.

### Opções consideradas

**A. Vercel (frontend + API) + Neon (Postgres) + Upstash (Redis) + Cloudflare R2**
| Dimensão | Avaliação |
|---|---|
| Integração com Next.js | Nativa (mesmo criador) |
| Preview deployments | Automático por PR |
| Operação para time pequeno | Baixíssima |

**B. Infraestrutura própria em VPS/containers (ex.: AWS ECS, Docker em VPS)**
| Dimensão | Avaliação |
|---|---|
| Controle | Total |
| Esforço operacional | Alto — exige gerenciar deploy, scaling, certificados |

Contras diretos: desproporcional a um time pequeno sem necessidade de
customização de infraestrutura comprovada.

### Decisão

**Vercel** para frontend/API, **Neon** para Postgres, **Upstash** para
Redis, **Cloudflare R2** para imagens — todos serviços gerenciados
serverless-friendly.

### Justificativa

Minimiza esforço operacional para um time pequeno, com preview automático
por pull request (alinhado ao princípio de manutenção da Constitution:
preferir managed services quando o custo/benefício favorecer).

### Trade-offs

- Ganha: menor esforço operacional, deploy contínuo simples, escalabilidade
  automática dentro dos limites do plano contratado.
- Perde: menor controle fino sobre infraestrutura que uma solução
  self-hosted — aceitável dado o porte do projeto.

### Consequências

- Variáveis de ambiente/segredos geridos via painel da Vercel, nunca
  commitados no repositório.
- Custos de cada serviço gerenciado devem ser monitorados conforme o
  catálogo/tráfego crescem.

---

## ADR-010: Localização do painel administrativo

**Status:** Proposed
**Data:** 2026-08-19

### Contexto

É preciso decidir se o painel administrativo (seção 5 do SDD) é uma
aplicação separada ou parte da mesma aplicação da loja.

### Opções consideradas

**A. Mesma aplicação Next.js, sob grupo de rotas `/admin`**
| Dimensão | Avaliação |
|---|---|
| Reuso de código (componentes, camada de serviço) | Alto |
| Complexidade operacional | Baixa (um único deploy) |

**B. Aplicação separada (outro projeto Next.js ou SPA)**
| Dimensão | Avaliação |
|---|---|
| Isolamento | Alto |
| Duplicação de lógica/tipos | Alta — precisa replicar client de API, tipos de domínio |

Contras diretos: viola a regra de "não duplicar lógica" da Constitution.

### Decisão

Painel administrativo como **route group `/admin`** dentro da mesma
aplicação Next.js, protegido por RBAC (ADR-004), reutilizando a mesma camada
de serviço de domínio do storefront.

### Justificativa

Elimina duplicação de tipos e lógica de negócio entre loja e admin,
consistente com a decisão de monólito modular (ADR-002).

### Trade-offs

- Ganha: reuso total de camada de domínio, deploy único.
- Perde: mudanças no admin exigem o mesmo pipeline de build/deploy da loja
  (aceitável para o porte do time).

### Consequências

- Componentes de UI do admin podem divergir visualmente do storefront (não
  precisam seguir 1:1 o Design System do cliente final), mas devem seguir os
  mesmos princípios técnicos da Constitution.

---

## ADR-011: Redefinição do escopo da Fase 1 (Fundação + Vitrine)

**Status:** Accepted
**Data:** 2026-08-19
**Decidido por:** responsável do projeto, na abertura da fase de implementação

### Contexto

O [Roadmap](../roadmap.md) original definiu a Fase 1 como puramente
infraestrutural (setup, provisionamento de Neon/Upstash/R2, schema Prisma,
Auth.js, tokens), deixando toda a interface da loja — inclusive a Home —
para a Fase 2.

Ao abrir a implementação, o responsável do projeto estabeleceu como
prioridade da primeira entrega uma **Home completa e visualmente
convincente**, que demonstre a identidade da marca e sirva como validação
concreta do Design System. Há, portanto, um conflito entre a ordem
documentada e a prioridade real do negócio.

Além disso, a Fase 1 original exige provisionar três serviços externos pagos
(Neon, Upstash, Cloudflare R2) antes de existir qualquer tela — o que
antecipa custo e dependência de contratação sem entregar nada verificável
visualmente.

### Opções consideradas

**A. Manter o roadmap como está (infra primeiro)**
| Dimensão | Avaliação |
|---|---|
| Entrega verificável na Fase 1 | Nenhuma tela — apenas schema e configuração |
| Dependência externa antecipada | Alta (3 serviços a contratar antes da primeira tela) |
| Validação do Design System | Adiada para a Fase 2 |
| Aderência à prioridade do negócio | Baixa |

**B. Implementar a Home antes da infra, sem alterar o documento**
| Dimensão | Avaliação |
|---|---|
| Entrega verificável | Alta |
| Sincronia entre documentação e código | **Quebrada** — viola a regra 6 da Constitution e a regra de sincronia documental do projeto |

Descartada por criar divergência silenciosa entre o que está escrito e o que
está implementado.

**C. Redefinir a Fase 1 como "Fundação + Vitrine"**
| Dimensão | Avaliação |
|---|---|
| Entrega verificável na Fase 1 | Home completa, responsiva, navegável |
| Dependência externa antecipada | Nenhuma — banco, cache e storage entram na Fase 2, quando o catálogo dinâmico os exigir |
| Validação do Design System | Imediata — os tokens são exercitados por componentes reais |
| Sincronia documental | Preservada (esta ADR + roadmap atualizado) |

### Decisão

A **Fase 1 passa a ser "Fundação + Vitrine"**: setup do projeto, tokens do
Design System aplicados ao Tailwind, biblioteca de componentes base e a
**Home completa e responsiva**, alimentada por dados de seed tipados em
memória (não por banco de dados).

Provisionamento de Neon (Postgres), Upstash (Redis) e Cloudflare R2, schema
Prisma e autenticação Auth.js **migram para a Fase 2**, onde passam a ser
pré-requisito do catálogo dinâmico.

### Justificativa

Entrega valor visível e verificável já na primeira fase, valida o Design
System contra componentes reais em vez de contra tokens abstratos, e evita
antecipar custo e contratação de serviços externos antes que sejam
tecnicamente necessários. O contrato de dados definido no
[Domain Model](../domain/domain-model.md) permanece a fonte de verdade: os
dados de seed usam exatamente as mesmas formas (`Product`,
`ProductVariant`, `Brand`, `Category`), de modo que a troca de seed por
Prisma na Fase 2 não altera a camada de apresentação.

### Trade-offs

- Ganha: primeira entrega demonstrável, validação antecipada da identidade
  visual, zero dependência de contratação para começar.
- Perde: os dados de seed precisarão ser substituídos por consultas reais na
  Fase 2 — custo mitigado por manter os tipos idênticos aos do Domain Model
  desde o início.

### Consequências

- Nenhum componente da Fase 1 pode acessar banco diretamente; todos consomem
  uma camada de dados tipada que será reimplementada sobre Prisma na Fase 2
  **sem alterar as assinaturas** consumidas pela UI.
- O [Roadmap](../roadmap.md) foi atualizado para refletir esta ordem.
- As entidades do Domain Model continuam sendo a única fonte de verdade para
  a forma dos dados de seed.

---

## ADR-012: Estratégia de assets visuais na fase inicial

**Status:** Accepted
**Data:** 2026-08-19
**Decidido por:** responsável do projeto, na abertura da fase de implementação

### Contexto

A implementação da Home depende de dois conjuntos de assets que **não
existem** nos materiais fornecidos:

1. **Logo em formato utilizável na web.** Os três arquivos em
   `D:\projeto_cidinha\logos` são JPG com fundo creme sólido (1254×1254 e
   1600×900), sem versão vetorial nem transparência. Isso impede aplicar a
   logo sobre fundos escuros (ex.: footer vinho) e compromete a nitidez em
   telas de alta densidade.
2. **Fotografia de produto e do hero.** As imagens da referência
   (`design/Home.jpg`) exibem produtos de marcas de terceiros dentro de um
   mockup, e não constituem assets licenciados para produção.

A regra de identidade do projeto determina que a identidade visual oficial
prevalece sobre qualquer aproximação criada pela implementação — o que
proíbe recriar a logo por conta própria sem autorização explícita.

### Opções consideradas

**Para a logo:**

| Opção | Fidelidade à marca | Viabilidade técnica |
|---|---|---|
| A. Receber SVG/PNG transparente do responsável | Total — é o arquivo oficial | Total (resolve fundo escuro e retina) |
| B. Usar os JPG como estão | Total | Limitada — apenas sobre fundo creme, sem nitidez em retina |
| C. Vetorizar o símbolo a partir do JPG | Aproximação feita pela implementação | Total, mas exigiria autorização e validação visual |

**Para a fotografia:**

| Opção | Convicção visual | Risco de direitos |
|---|---|---|
| A. Placeholders neutros na paleta da marca | Baixa | Nenhum |
| B. Fotografia de banco de imagens com licença livre (Unsplash/Pexels) | Alta | Nenhum, dentro da licença |
| C. Fotografia real do catálogo da Cidinha | Máxima | Nenhum — mas o material ainda não existe |

### Decisão

**Logo:** opção A — o responsável do projeto fornecerá a logo em SVG ou PNG
com fundo transparente. Até o arquivo ser entregue, **nenhuma reprodução da
logo será criada pela implementação**; o header usa um espaço reservado com
as dimensões e a área de proteção corretas, trocado pelo arquivo oficial
assim que disponível.

**Fotografia:** opção B — imagens de banco com licença livre (Unsplash /
Pexels), selecionadas para corresponder à direção fotográfica extraída da
referência: still-life, luz quente difusa, composição com superfícies
naturais, fundo claro e neutro.

### Justificativa

A logo é o elemento onde a fidelidade à identidade oficial é inegociável —
por isso depende do arquivo original, não de reprodução. A fotografia, por
outro lado, é substituível sem prejuízo de identidade, e imagens de banco
com a direção estética correta entregam a "sensação premium" exigida sem
risco de uso indevido de material de terceiros.

### Trade-offs

- Ganha: identidade da marca preservada sem reprodução não autorizada;
  fotografia com qualidade convincente e licenciamento seguro.
- Perde: a Home fica com um espaço reservado no lugar da logo até o arquivo
  oficial chegar (bloqueio parcial, não total); as fotos de banco não são os
  produtos reais do catálogo e deverão ser substituídas quando a fotografia
  própria existir.

### Consequências

- Todo asset não-definitivo deve ser registrado em um manifesto
  `ASSETS.md` na raiz do projeto, indicando origem, licença e se é
  placeholder — nenhum asset provisório pode entrar no código sem esse
  registro.
- A substituição da fotografia de banco pela fotografia própria não deve
  exigir alteração de layout: componentes de imagem devem usar proporção
  fixa (`aspect-ratio`) definida no Design System, conforme
  [SDD §13](../sdd.md#13-performance) (prevenção de CLS).
