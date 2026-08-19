# Catálogo e Rotas — Plano de Implementação

> **Para quem executa:** implementar tarefa a tarefa, em ordem. Cada tarefa
> termina com entregável testável e commit próprio. Passos usam checkbox
> (`- [ ]`) para acompanhamento.

**Goal:** Tornar a loja navegável de ponta a ponta — eliminar as ~20 rotas
que hoje retornam 404 e entregar catálogo, categoria, marca, produto, busca
e favoritos sobre a camada de seed, sem banco de dados.

**Architecture:** Continua o monólito modular do
[ADR-002](../architecture/decisions.md#adr-002-monólito-modular-vs-microsserviços).
Header/Footer sobem para um layout compartilhado; a camada
`src/modules/catalog/data.ts` ganha funções de consulta novas mantendo o
contrato de tipos do [Domain Model](../domain/domain-model.md), de modo que
a Fase 2 troque o corpo por Prisma sem tocar na UI
([ADR-011](../architecture/decisions.md#adr-011-redefinição-do-escopo-da-fase-1-fundação--vitrine)).

**Tech Stack:** Next.js 16 (App Router) · TypeScript · Tailwind v4 · Vitest +
React Testing Library (novo)

## Global Constraints

- Paleta oficial imutável; `olive-600` e `rose-600` nunca como cor de texto
  normal (falham WCAG AA) — ver [Design System](../design-system/design-system.md#validação-de-contraste).
- Playfair Display nos títulos, Nunito Sans no corpo. Sem exceção.
- Mobile-first; mobile não é o desktop reduzido (RNF06).
- Área de toque mínima 44×44px; foco visível; `alt` obrigatório em imagem.
- Nenhuma dependência nova além de Vitest/RTL (regra 2 da Constitution).
- Toda rota pública é Server Component por padrão; interatividade isolada em
  Client Components ([ADR-001](../architecture/decisions.md#adr-001-estratégia-de-renderização-do-frontend)).
- Nenhuma regra de negócio duplicada na UI — cálculo vive em `data.ts`.
- Assinaturas de consulta não mudam quando o Prisma entrar na Fase 2.

---

## Estrutura de arquivos

| Arquivo | Responsabilidade |
|---|---|
| `src/app/(loja)/layout.tsx` | Layout compartilhado: AnnouncementBar + Header + main + Footer |
| `src/app/(loja)/page.tsx` | Home (movida) |
| `src/app/(loja)/catalogo/page.tsx` | Listagem geral com filtros, ordenação e paginação |
| `src/app/(loja)/categoria/[slug]/page.tsx` | Listagem por categoria |
| `src/app/(loja)/marca/[slug]/page.tsx` | Listagem por marca |
| `src/app/(loja)/marcas/page.tsx` | Índice de marcas |
| `src/app/(loja)/categorias/page.tsx` | Índice de categorias |
| `src/app/(loja)/produto/[slug]/page.tsx` | Página de produto |
| `src/app/(loja)/promocoes/page.tsx` | Produtos com preço promocional |
| `src/app/(loja)/presentes/page.tsx` | Curadoria de presentes |
| `src/app/(loja)/busca/page.tsx` | Resultado de busca |
| `src/app/(loja)/favoritos/page.tsx` | Favoritos (estado local) |
| `src/app/(loja)/(institucional)/*/page.tsx` | sobre, contato, entrega, trocas, faq, privacidade, termos |
| `src/app/(loja)/carrinho/page.tsx` · `conta/page.tsx` | Estado "em breve" com identidade da marca |
| `src/app/not-found.tsx` | 404 na identidade |
| `src/components/catalog/ProductFilters.tsx` | Filtros (client) |
| `src/components/catalog/SortSelect.tsx` | Ordenação (client) |
| `src/components/catalog/Pagination.tsx` | Paginação |
| `src/components/catalog/CatalogToolbar.tsx` | Barra: contagem + ordenação + abrir filtros |
| `src/components/ui/Breadcrumb.tsx` | Trilha + JSON-LD BreadcrumbList |
| `src/components/ui/EmptyState.tsx` | Estado vazio reutilizável |
| `src/components/product/ProductGallery.tsx` | Galeria (client) |
| `src/components/product/VariantPicker.tsx` | Seleção de variação (client) |
| `src/modules/catalog/data.ts` | Seed ampliado + novas consultas |
| `src/modules/catalog/query.ts` | Filtro/ordenação/paginação puros (testáveis) |
| `src/modules/favorites/store.ts` | Favoritos em `localStorage` (client) |

---

## Task 1: Infraestrutura de testes

**Files:**
- Modify: `package.json`
- Create: `vitest.config.ts`, `vitest.setup.ts`
- Test: `src/modules/catalog/query.test.ts` (na Task 2)

**Interfaces:**
- Produces: script `npm test`; `describe/it/expect` globais.

- [ ] **Step 1:** Instalar dependências de desenvolvimento

```bash
npm i -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom
```

- [ ] **Step 2:** Criar `vitest.config.ts`

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
});
```

- [ ] **Step 3:** Criar `vitest.setup.ts` com `import "@testing-library/jest-dom/vitest";`

- [ ] **Step 4:** Adicionar scripts em `package.json`: `"test": "vitest run"`, `"test:watch": "vitest"`

- [ ] **Step 5:** Rodar `npm test` — esperado: "No test files found" (sucesso, sem erro de config)

- [ ] **Step 6:** Commit `chore: configura Vitest e Testing Library`

---

## Task 2: Módulo de consulta puro (TDD)

Filtro, ordenação e paginação isolados de React, para serem testados sem DOM
e reaproveitados por todas as listagens.

**Files:**
- Create: `src/modules/catalog/query.ts`
- Test: `src/modules/catalog/query.test.ts`

**Interfaces:**
- Consumes: `ProductListItem` de `./types`.
- Produces:

```ts
export type SortKey = "relevancia" | "menor-preco" | "maior-preco" | "avaliacao" | "novidades";
export interface CatalogFilters {
  brands?: string[];      // brandSlug
  categories?: string[];  // categorySlug
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  onlyInStock?: boolean;
  onlyPromotional?: boolean;
}
export interface CatalogQuery { filters?: CatalogFilters; sort?: SortKey; page?: number; perPage?: number; }
export interface CatalogResult {
  items: ProductListItem[]; total: number; page: number; perPage: number; totalPages: number;
}
export function effectivePrice(p: ProductListItem): number;
export function applyCatalogQuery(all: ProductListItem[], q?: CatalogQuery): CatalogResult;
export function searchProducts(all: ProductListItem[], term: string): ProductListItem[];
```

- [ ] **Step 1: Escrever os testes que falham**

```ts
import { describe, it, expect } from "vitest";
import { applyCatalogQuery, effectivePrice, searchProducts } from "./query";
import type { ProductListItem } from "./types";

const make = (o: Partial<ProductListItem> & { id: string }): ProductListItem => ({
  slug: o.id, name: o.id, brandName: "Natura", brandSlug: "natura",
  categorySlug: "skincare", image: { url: "/x.jpg", altText: "x" },
  price: 100, variantLabel: "50ml", installments: 6, inStock: true, ...o,
});

describe("effectivePrice", () => {
  it("usa o preço promocional quando existe", () => {
    expect(effectivePrice(make({ id: "a", price: 200, promotionalPrice: 150 }))).toBe(150);
  });
  it("usa o preço cheio quando não há promoção", () => {
    expect(effectivePrice(make({ id: "b", price: 200 }))).toBe(200);
  });
});

describe("applyCatalogQuery", () => {
  const all = [
    make({ id: "a", price: 300, brandSlug: "natura", rating: { average: 4.9, count: 10 } }),
    make({ id: "b", price: 100, brandSlug: "avon", promotionalPrice: 80 }),
    make({ id: "c", price: 200, brandSlug: "natura", inStock: false }),
  ];

  it("ordena por menor preço usando o preço efetivo", () => {
    const r = applyCatalogQuery(all, { sort: "menor-preco" });
    expect(r.items.map((i) => i.id)).toEqual(["b", "c", "a"]);
  });

  it("filtra por marca", () => {
    const r = applyCatalogQuery(all, { filters: { brands: ["natura"] } });
    expect(r.total).toBe(2);
  });

  it("filtra por faixa de preço usando o preço efetivo", () => {
    const r = applyCatalogQuery(all, { filters: { maxPrice: 90 } });
    expect(r.items.map((i) => i.id)).toEqual(["b"]);
  });

  it("filtra somente disponíveis", () => {
    const r = applyCatalogQuery(all, { filters: { onlyInStock: true } });
    expect(r.items.every((i) => i.inStock)).toBe(true);
  });

  it("pagina e reporta o total antes da paginação", () => {
    const r = applyCatalogQuery(all, { page: 2, perPage: 2 });
    expect(r.total).toBe(3);
    expect(r.totalPages).toBe(2);
    expect(r.items).toHaveLength(1);
  });

  it("não estoura quando a página pedida não existe", () => {
    const r = applyCatalogQuery(all, { page: 99, perPage: 2 });
    expect(r.items).toEqual([]);
  });
});

describe("searchProducts", () => {
  const all = [
    make({ id: "a", name: "Sérum Vitamina C" }),
    make({ id: "b", name: "Creme Hidratante", brandName: "Avon" }),
  ];
  it("encontra ignorando acento e caixa", () => {
    expect(searchProducts(all, "serum").map((i) => i.id)).toEqual(["a"]);
  });
  it("encontra por marca", () => {
    expect(searchProducts(all, "avon").map((i) => i.id)).toEqual(["b"]);
  });
  it("devolve vazio para termo em branco", () => {
    expect(searchProducts(all, "   ")).toEqual([]);
  });
});
```

- [ ] **Step 2:** `npm test` — esperado FAIL (`query.ts` não existe)
- [ ] **Step 3:** Implementar `query.ts`. Normalização de busca:
  `s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()`.
  Busca cobre nome, marca, descrição curta e categoria.
- [ ] **Step 4:** `npm test` — esperado PASS
- [ ] **Step 5:** Commit `feat: módulo de consulta de catálogo com testes`

---

## Task 3: Ampliar seed e consultas de dados

8 produtos não exercitam filtro nem paginação.

**Files:**
- Modify: `src/modules/catalog/data.ts`
- Test: `src/modules/catalog/data.test.ts`

**Interfaces:**
- Produces:

```ts
export async function getAllProducts(): Promise<ProductListItem[]>;
export async function getProductBySlug(slug: string): Promise<ProductDetail | null>;
export async function getProductsByCategory(slug: string): Promise<ProductListItem[]>;
export async function getProductsByBrand(slug: string): Promise<ProductListItem[]>;
export async function getRelatedProducts(slug: string, limit?: number): Promise<ProductListItem[]>;
export async function getCategoryBySlug(slug: string): Promise<Category | null>;
export async function getBrandBySlug(slug: string): Promise<Brand | null>;
```

`ProductDetail` (novo em `types.ts`) = `ProductListItem` + `description:
string`, `images: {url, altText}[]`, `variants: {id, label, price,
promotionalPrice?, inStock}[]`, `attributes: Record<string,string>`.

- [ ] **Step 1:** Escrever testes: `getProductBySlug` devolve `null` para slug
  inexistente; `getRelatedProducts` nunca inclui o próprio produto e respeita
  o limite; `getProductsByCategory` só devolve a categoria pedida.
- [ ] **Step 2:** `npm test` — FAIL
- [ ] **Step 3:** Ampliar catálogo para **24 produtos** cobrindo as 7
  categorias e as 6 marcas, com variação de preço (R$39–R$529), alguns sem
  estoque, alguns promocionais, alguns sem avaliação. Reaproveitar as fotos
  já verificadas em `ASSETS.md`; ao reutilizar uma foto, o `altText` deve
  descrever o que a foto realmente mostra.
- [ ] **Step 4:** Implementar as consultas. Relacionados = mesma categoria,
  exclui o próprio, ordena por avaliação.
- [ ] **Step 5:** `npm test` — PASS
- [ ] **Step 6:** Atualizar `ASSETS.md` com as fotos reutilizadas
- [ ] **Step 7:** Commit `feat: amplia catálogo de demonstração e consultas`

---

## Task 4: Layout compartilhado e 404

Hoje `page.tsx` monta AnnouncementBar/Header/Footer manualmente; com 20
páginas isso duplicaria em todas.

**Files:**
- Create: `src/app/(loja)/layout.tsx`, `src/app/not-found.tsx`
- Move: `src/app/page.tsx` → `src/app/(loja)/page.tsx`

- [ ] **Step 1:** Criar o route group `(loja)` com layout que renderiza
  `<AnnouncementBar /> <Header /> <main id="conteudo">{children}</main> <Footer />`
- [ ] **Step 2:** Mover a Home e remover dela os três componentes de moldura
- [ ] **Step 3:** Criar `not-found.tsx` na identidade: símbolo oficial,
  título em Playfair, texto acolhedor, CTA para a Home e para o catálogo
- [ ] **Step 4:** `npm run build` — as rotas `/` e `/_not-found` continuam
  estáticas; console sem erro
- [ ] **Step 5:** Commit `refactor: layout compartilhado da loja e 404 da marca`

---

## Task 5: Componentes compartilhados de listagem

**Files:**
- Create: `src/components/ui/Breadcrumb.tsx`, `src/components/ui/EmptyState.tsx`,
  `src/components/catalog/SortSelect.tsx`, `src/components/catalog/Pagination.tsx`,
  `src/components/catalog/ProductFilters.tsx`, `src/components/catalog/CatalogToolbar.tsx`
- Test: `src/components/catalog/Pagination.test.tsx`

**Interfaces:**

```ts
Breadcrumb({ items }: { items: { label: string; href?: string }[] })   // último sem href = atual
EmptyState({ icon, title, description, action })
SortSelect({ value }: { value: SortKey })                              // client, atualiza ?sort=
Pagination({ page, totalPages, baseParams }: {...})                    // links reais, não botões
ProductFilters({ brands, categories, active })                         // client, drawer no mobile
CatalogToolbar({ total, sort }: { total: number; sort: SortKey })      // contagem + ordenação
```

- [ ] **Step 1:** Teste de `Pagination`: com `totalPages=1` não renderiza
  nada; com `page=3, totalPages=10` renderiza links para 2 e 4 e marca a 3
  com `aria-current="page"`.
- [ ] **Step 2:** `npm test` — FAIL
- [ ] **Step 3:** Implementar os seis componentes. Filtros e ordenação
  atualizam a URL (`searchParams`) — estado compartilhável e navegável,
  em vez de estado local invisível.
- [ ] **Step 4:** `npm test` — PASS
- [ ] **Step 5:** Commit `feat: componentes de listagem de catálogo`

---

## Task 6: Catálogo, categoria, marca e índices

**Files:**
- Create: `catalogo/page.tsx`, `categoria/[slug]/page.tsx`,
  `marca/[slug]/page.tsx`, `marcas/page.tsx`, `categorias/page.tsx`,
  `promocoes/page.tsx`, `presentes/page.tsx`

- [ ] **Step 1:** `/catalogo` — lê `searchParams` (`sort`, `page`, `marca`,
  `categoria`, `preco`), chama `applyCatalogQuery`, renderiza toolbar +
  filtros + grid + paginação. Estado vazio quando o filtro não casa.
- [ ] **Step 2:** `/categoria/[slug]` e `/marca/[slug]` — `notFound()` se o
  slug não existir; breadcrumb; `generateMetadata` com título/descrição
  próprios; `generateStaticParams` a partir do seed.
- [ ] **Step 3:** `/marcas` e `/categorias` — índices navegáveis
- [ ] **Step 4:** `/promocoes` — só itens com `promotionalPrice`
- [ ] **Step 5:** `/presentes` — curadoria por faixa de preço (até R$100,
  R$100–200, acima de R$200), usando `applyCatalogQuery`
- [ ] **Step 6:** `npm run build` + conferir no navegador que nenhuma rota
  do header/footer dá 404
- [ ] **Step 7:** Commit `feat: páginas de catálogo, categoria e marca`

---

## Task 7: Página de produto

**Files:**
- Create: `produto/[slug]/page.tsx`, `src/components/product/ProductGallery.tsx`,
  `src/components/product/VariantPicker.tsx`

- [ ] **Step 1:** Galeria (client): imagem principal + miniaturas, navegação
  por teclado, `alt` real em cada imagem
- [ ] **Step 2:** Seletor de variação (client): muda preço exibido; variação
  sem estoque fica desabilitada e anunciada
- [ ] **Step 3:** Página: breadcrumb, marca, nome, avaliação, preço com
  parcelamento, seletor, botão de sacola, descrição, atributos, selos de
  confiança, relacionados
- [ ] **Step 4:** JSON-LD `Product` com `offers` (preço, moeda BRL,
  disponibilidade) e `aggregateRating` quando houver avaliação — SDD §12
- [ ] **Step 5:** `generateMetadata` com Open Graph usando a imagem do produto
- [ ] **Step 6:** `npm run build`; validar que o JSON-LD sai no HTML
- [ ] **Step 7:** Commit `feat: página de produto com dados estruturados`

---

## Task 8: Busca e favoritos

**Files:**
- Create: `busca/page.tsx`, `favoritos/page.tsx`,
  `src/modules/favorites/store.ts`
- Modify: `src/components/home/ProductCard.tsx` (usar o store)

- [ ] **Step 1:** `/busca?q=` usa `searchProducts`; estado vazio explica o
  que fazer e sugere categorias; a busca do Header já aponta para cá
- [ ] **Step 2:** Store de favoritos em `localStorage`, com hook
  `useFavorites()` expondo `{ ids, toggle, has, count }`; tolerar
  `localStorage` indisponível (SSR e modo privado) sem quebrar
- [ ] **Step 3:** `ProductCard` passa a ler/escrever no store; o contador do
  Header reflete o total real
- [ ] **Step 4:** `/favoritos` lista os itens salvos, com estado vazio próprio
- [ ] **Step 5:** `npm test` e `npm run build`
- [ ] **Step 6:** Commit `feat: busca e favoritos persistentes`

---

## Task 9: Páginas institucionais e estados "em breve"

**Files:**
- Create: `sobre`, `contato`, `entrega`, `trocas`, `faq`, `privacidade`,
  `termos`, `carrinho`, `conta` (todas `page.tsx` sob `(loja)`)

- [ ] **Step 1:** Componente de casca institucional (título + prosa legível,
  largura de leitura ~65ch)
- [ ] **Step 2:** `/sobre` com a narrativa de curadoria da marca; `/contato`
  com WhatsApp, e-mail e Instagram reais de `storeSettings`
- [ ] **Step 3:** `/entrega`, `/trocas`, `/faq`, `/privacidade`, `/termos` —
  conteúdo redigido de forma genérica e **marcado no topo como texto
  provisório a validar juridicamente**, já que a política real não existe
  ([Open Questions](../open-questions.md) #6)
- [ ] **Step 4:** `/carrinho` e `/conta` — estado "em breve" na identidade,
  explicando que a etapa entra na Fase 3 / Fase 2; melhor que 404 numa demo
- [ ] **Step 5:** `npm run build`; conferir que os links do rodapé resolvem
- [ ] **Step 6:** Commit `feat: páginas institucionais e estados em breve`

---

## Task 10: Verificação final e documentação

- [ ] **Step 1:** `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run build`
- [ ] **Step 2:** Varredura de links: nenhuma rota interna referenciada pode
  faltar (repetir o `grep` de `href` e comparar com as rotas existentes)
- [ ] **Step 3:** Conferir no navegador em 375 / 768 / 1440 e ler o console
- [ ] **Step 4:** Rodar o detector do impeccable sobre as telas alteradas
- [ ] **Step 5:** Atualizar `roadmap.md` (o que da Fase 2 saiu sobre seed) e
  `ASSETS.md`
- [ ] **Step 6:** Commit `docs: sincroniza roadmap e assets`

---

## Fora de escopo (explícito)

- Banco de dados, Prisma, autenticação real — Fase 2 com infraestrutura
- Carrinho funcional, checkout, pagamento, frete — Fase 3
- Painel administrativo — Fase 4
- Busca com Postgres full-text — entra junto com o banco ([ADR-008](../architecture/decisions.md#adr-008-estratégia-de-busca));
  aqui a busca roda em memória sobre o seed, com a mesma assinatura
