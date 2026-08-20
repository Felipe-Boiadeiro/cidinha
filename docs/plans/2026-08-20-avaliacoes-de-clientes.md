# Avaliações de clientes — Plano de Implementação

> **Para quem executa:** as etapas usam checkbox (`- [ ]`). Cada tarefa termina
> com entregável testável e um commit próprio.

**Objetivo:** entregar o bloco de avaliações na página de produto e remover do
site as notas fictícias, que hoje afirmam avaliações que a loja nunca recebeu.

**Arquitetura:** um módulo `reviews/` separado de `catalog/`, com uma função
pura de resumo como única fonte da média, da contagem e da distribuição. A nota
exibida em qualquer lugar do site passa a ser *derivada* das avaliações, nunca
afirmada no seed. Hoje isso resulta em ausência de nota — que é a verdade de uma
loja que está abrindo.

**Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, Vitest,
Playwright.

## Restrições globais

- **Nenhum número exibido pode existir sem lastro.** Média, contagem e
  distribuição vêm todas do mesmo array de avaliações.
- `resumirAvaliacoes` devolve **`null`**, nunca zeros, quando não há avaliação
  aprovada. Zero é uma nota; ausência não é.
- Apenas avaliações com `status: "approved"` são exibidas ou contadas.
- Nenhum formulário de envio de avaliação nesta fase — o RF25 exige compra
  verificada, que depende de autenticação (Fase 2/3).
- Texto de interface em português do Brasil.
- Estrelas são decorativas (`aria-hidden`); a nota é sempre comunicada por
  texto real (WCAG 1.4.1).

---

### Tarefa 1: Módulo de resumo de avaliações

**Arquivos:**
- Criar: `src/modules/reviews/types.ts`
- Criar: `src/modules/reviews/summary.ts`
- Testar: `src/modules/reviews/summary.test.ts`

**Interfaces:**
- Consome: nada.
- Produz: `Review`, `ReviewStatus`, `AvaliacaoResumo`,
  `resumirAvaliacoes(reviews: Review[]): AvaliacaoResumo | null`.

- [ ] **Passo 1: escrever o teste que falha**

```ts
// src/modules/reviews/summary.test.ts
import { describe, it, expect } from "vitest";
import { resumirAvaliacoes } from "./summary";
import type { Review } from "./types";

function make(over: Partial<Review> = {}): Review {
  return {
    id: "r1",
    productSlug: "produto-x",
    authorName: "Cliente",
    rating: 5,
    createdAt: "2026-08-01",
    status: "approved",
    ...over,
  };
}

describe("resumirAvaliacoes", () => {
  it("devolve null quando não há nenhuma avaliação", () => {
    // Ausência de nota não é nota zero: devolver { media: 0 } deixaria a
    // interface exibir "0,0 de 5" para quem nunca foi avaliado.
    expect(resumirAvaliacoes([])).toBeNull();
  });

  it("devolve null quando nenhuma avaliação está aprovada", () => {
    expect(
      resumirAvaliacoes([
        make({ id: "a", status: "pending" }),
        make({ id: "b", status: "rejected" }),
      ]),
    ).toBeNull();
  });

  it("ignora pendentes e rejeitadas na média e na contagem", () => {
    const resumo = resumirAvaliacoes([
      make({ id: "a", rating: 5 }),
      make({ id: "b", rating: 3 }),
      make({ id: "c", rating: 1, status: "pending" }),
      make({ id: "d", rating: 1, status: "rejected" }),
    ]);
    expect(resumo).not.toBeNull();
    expect(resumo!.total).toBe(2);
    expect(resumo!.media).toBeCloseTo(4, 5);
  });

  it("monta a distribuição com todas as cinco faixas, inclusive as vazias", () => {
    // A barra de 2 estrelas precisa existir mostrando zero — omiti-la faria
    // o gráfico mentir sobre a forma da distribuição.
    const resumo = resumirAvaliacoes([
      make({ id: "a", rating: 5 }),
      make({ id: "b", rating: 5 }),
      make({ id: "c", rating: 3 }),
    ]);
    expect(resumo!.distribuicao).toEqual({ 1: 0, 2: 0, 3: 1, 4: 0, 5: 2 });
  });

  it("a distribuição soma exatamente o total", () => {
    const reviews = ([5, 4, 4, 3, 1] as const).map((rating, i) =>
      make({ id: `r${i}`, rating }),
    );
    const resumo = resumirAvaliacoes(reviews)!;
    const soma = Object.values(resumo.distribuicao).reduce((a, b) => a + b, 0);
    expect(soma).toBe(resumo.total);
  });
});
```

- [ ] **Passo 2: rodar e confirmar que falha**

Rodar: `npm test -- src/modules/reviews/summary.test.ts`
Esperado: FALHA — o módulo `./summary` não existe.

- [ ] **Passo 3: escrever os tipos**

```ts
// src/modules/reviews/types.ts

/**
 * Avaliação de produto — espelha a entidade `Review` do Domain Model.
 *
 * Na camada de seed a avaliação aponta para o produto por `slug` e carrega o
 * nome de quem escreveu, em vez das FKs `productId`/`userId`. É a mesma
 * escolha já feita em `catalog-seed.ts`: o seed não tem tabela de usuários
 * para referenciar. Na Fase 2 estes campos voltam a ser FKs.
 */
export type ReviewStatus = "pending" | "approved" | "rejected";

export interface Review {
  id: string;
  productSlug: string;
  authorName: string;
  /** Nota inteira de 1 a 5. */
  rating: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  /** Data ISO (YYYY-MM-DD). */
  createdAt: string;
  status: ReviewStatus;
}

/** Contagem de avaliações por nota — faixas sem nenhuma avaliação valem 0. */
export type DistribuicaoPorNota = Record<1 | 2 | 3 | 4 | 5, number>;

export interface AvaliacaoResumo {
  media: number;
  total: number;
  distribuicao: DistribuicaoPorNota;
}
```

- [ ] **Passo 4: escrever a implementação mínima**

```ts
// src/modules/reviews/summary.ts
import type { AvaliacaoResumo, DistribuicaoPorNota, Review } from "./types";

/**
 * Resume um conjunto de avaliações — única fonte da média, da contagem e da
 * distribuição exibidas no site.
 *
 * Devolve `null` quando não há avaliação aprovada, em vez de um resumo
 * zerado. A diferença importa: `{ media: 0 }` faria a interface anunciar
 * "0,0 de 5" para um produto que simplesmente ainda não foi avaliado.
 */
export function resumirAvaliacoes(reviews: Review[]): AvaliacaoResumo | null {
  const aprovadas = reviews.filter((r) => r.status === "approved");
  if (aprovadas.length === 0) return null;

  const distribuicao: DistribuicaoPorNota = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let soma = 0;

  for (const avaliacao of aprovadas) {
    distribuicao[avaliacao.rating] += 1;
    soma += avaliacao.rating;
  }

  return {
    media: soma / aprovadas.length,
    total: aprovadas.length,
    distribuicao,
  };
}
```

- [ ] **Passo 5: rodar e confirmar que passa**

Rodar: `npm test -- src/modules/reviews/summary.test.ts`
Esperado: 5 testes PASSAM.

- [ ] **Passo 6: commit**

```bash
git add src/modules/reviews/types.ts src/modules/reviews/summary.ts src/modules/reviews/summary.test.ts
git commit -m "feat: resumo de avaliações como função pura"
```

---

### Tarefa 2: Camada de dados de avaliações

**Arquivos:**
- Criar: `src/modules/reviews/reviews-seed.ts`
- Criar: `src/modules/reviews/data.ts`
- Testar: `src/modules/reviews/data.test.ts`

**Interfaces:**
- Consome: `Review` e `resumirAvaliacoes` da Tarefa 1.
- Produz: `getReviewsByProduct(slug: string): Promise<Review[]>` e
  `getReviewSummary(slug: string): Promise<AvaliacaoResumo | null>`.

- [ ] **Passo 1: escrever o teste que falha**

```ts
// src/modules/reviews/data.test.ts
import { describe, it, expect } from "vitest";
import { getReviewsByProduct, getReviewSummary } from "./data";

describe("camada de dados de avaliações", () => {
  it("a loja ainda não tem nenhuma avaliação", async () => {
    // Trava a decisão registrada em reviews-seed.ts: enquanto a loja não
    // receber avaliação real, o seed permanece vazio. Se alguém inventar
    // avaliações fictícias, este teste quebra e obriga a discutir.
    await expect(
      getReviewsByProduct("deo-parfum-essencia-ambar"),
    ).resolves.toEqual([]);
  });

  it("produto sem avaliação não tem resumo", async () => {
    await expect(
      getReviewSummary("deo-parfum-essencia-ambar"),
    ).resolves.toBeNull();
  });

  it("produto inexistente devolve lista vazia, não erro", async () => {
    await expect(getReviewsByProduct("nao-existe")).resolves.toEqual([]);
  });
});
```

- [ ] **Passo 2: rodar e confirmar que falha**

Rodar: `npm test -- src/modules/reviews/data.test.ts`
Esperado: FALHA — o módulo `./data` não existe.

- [ ] **Passo 3: escrever o seed vazio**

```ts
// src/modules/reviews/reviews-seed.ts
import type { Review } from "./types";

/**
 * AVALIAÇÕES — VAZIO POR DECISÃO, NÃO POR ESQUECIMENTO.
 *
 * A loja está abrindo e ainda não recebeu nenhuma avaliação. Preencher isto
 * com comentários inventados faria o site afirmar aos clientes dela algo que
 * não aconteceu — e um `aggregateRating` fabricado no JSON-LD é exatamente o
 * que as diretrizes de dados estruturados tratam como spam, com risco para o
 * domínio.
 *
 * O bloco de avaliações da página de produto está construído e testado para
 * os dois estados. Quando as primeiras avaliações reais chegarem, basta
 * populá-las aqui (ou, na Fase 2, no banco) que média, distribuição, estrelas
 * nos cards e dados estruturados voltam sozinhos.
 */
export const reviews: Review[] = [];
```

- [ ] **Passo 4: escrever a camada de consulta**

```ts
// src/modules/reviews/data.ts
import type { AvaliacaoResumo, Review } from "./types";
import { resumirAvaliacoes } from "./summary";
import { reviews } from "./reviews-seed";

/**
 * CAMADA DE DADOS DE AVALIAÇÕES — FASE 1
 *
 * Na Fase 2 o CORPO destas funções passa a consultar Postgres via Prisma; as
 * ASSINATURAS não mudam, então a página de produto não é reescrita. Mesma
 * regra já aplicada em `catalog/data.ts`.
 */

/** Avaliações aprovadas de um produto, das mais recentes para as mais antigas. */
export async function getReviewsByProduct(slug: string): Promise<Review[]> {
  return reviews
    .filter((r) => r.productSlug === slug && r.status === "approved")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Média, contagem e distribuição de um produto — `null` se nunca avaliado. */
export async function getReviewSummary(
  slug: string,
): Promise<AvaliacaoResumo | null> {
  return resumirAvaliacoes(reviews.filter((r) => r.productSlug === slug));
}
```

- [ ] **Passo 5: rodar e confirmar que passa**

Rodar: `npm test -- src/modules/reviews/`
Esperado: 8 testes PASSAM.

- [ ] **Passo 6: commit**

```bash
git add src/modules/reviews/reviews-seed.ts src/modules/reviews/data.ts src/modules/reviews/data.test.ts
git commit -m "feat: camada de consulta de avaliações sobre seed vazio"
```

---

### Tarefa 3: A nota deixa de ser afirmada no seed e passa a ser derivada

**Arquivos:**
- Modificar: `src/modules/catalog/catalog-seed.ts` (remover os 18 campos `rating`)
- Modificar: `src/modules/catalog/data.ts` (derivar a nota; reordenar relacionados)
- Testar: `src/modules/catalog/data.test.ts`

**Interfaces:**
- Consome: `getReviewSummary` da Tarefa 2.
- Produz: `ProductListItem.rating` populado a partir das avaliações. O tipo
  não muda — continua `rating?: { average: number; count: number }`.

- [ ] **Passo 1: escrever o teste que falha**

```ts
// acrescentar em src/modules/catalog/data.test.ts
describe("nota derivada de avaliações", () => {
  it("nenhum produto afirma nota, porque não há avaliação", async () => {
    // Enquanto o seed de avaliações estiver vazio, nenhum card pode exibir
    // estrela. Se alguém reintroduzir `rating` no catalog-seed, isto quebra.
    const produtos = await getAllProducts();
    expect(produtos.length).toBeGreaterThan(0);
    expect(produtos.every((p) => p.rating === undefined)).toBe(true);
  });

  it("relacionados continuam vindo da mesma categoria mesmo sem nota", async () => {
    // A ordenação por nota deixou de existir; o critério não pode ter virado
    // ordem arbitrária que devolve produto de outra categoria.
    const relacionados = await getRelatedProducts("deo-parfum-essencia-ambar");
    expect(relacionados.length).toBeGreaterThan(0);
    expect(relacionados.every((p) => p.categorySlug === "perfumes")).toBe(true);
    expect(
      relacionados.every((p) => p.slug !== "deo-parfum-essencia-ambar"),
    ).toBe(true);
  });

  it("relacionados em estoque aparecem antes dos esgotados", async () => {
    const relacionados = await getRelatedProducts("deo-parfum-essencia-ambar", 10);
    const primeiroEsgotado = relacionados.findIndex((p) => !p.inStock);
    if (primeiroEsgotado !== -1) {
      expect(relacionados.slice(primeiroEsgotado).every((p) => !p.inStock)).toBe(
        true,
      );
    }
  });
});
```

> Conferir que `getAllProducts` e `getRelatedProducts` já estão importados no
> topo de `data.test.ts`; acrescentar ao import existente se faltarem.

- [ ] **Passo 2: rodar e confirmar que falha**

Rodar: `npm test -- src/modules/catalog/data.test.ts`
Esperado: FALHA — os produtos ainda afirmam `rating` vindo do seed.

- [ ] **Passo 3: remover os campos `rating` do seed**

```bash
sed -i '/^    rating: { average: [0-9.]*, count: [0-9]* },$/d' src/modules/catalog/catalog-seed.ts
git diff --stat src/modules/catalog/catalog-seed.ts   # deve acusar 18 remoções
grep -c "rating" src/modules/catalog/catalog-seed.ts  # deve imprimir 0
```

- [ ] **Passo 4: derivar a nota e corrigir os relacionados**

Acrescentar o import no topo de `src/modules/catalog/data.ts`:

```ts
import { getReviewSummary } from "@/modules/reviews/data";
```

Acrescentar o helper logo abaixo de `withDiscount`:

```ts
/**
 * Preenche a nota do produto a partir das avaliações.
 *
 * A nota é DERIVADA, nunca afirmada no seed: assim é impossível o card dizer
 * 4,7 enquanto a página de produto lista comentários que dão 4,2. Enquanto
 * não houver avaliação, `rating` fica indefinido e a estrela não aparece —
 * que é o estado real de uma loja que está abrindo.
 */
async function withRating(item: ProductListItem): Promise<ProductListItem> {
  const resumo = await getReviewSummary(item.slug);
  if (!resumo) return item;
  return { ...item, rating: { average: resumo.media, count: resumo.total } };
}
```

Aplicar em cada consulta que devolve `ProductListItem`. Exemplo para
`getAllProducts` — repetir o mesmo padrão em `getFeaturedProducts`,
`getPromotionalProducts`, `getProductsByCategory` e `getProductsByBrand`:

```ts
export async function getAllProducts(): Promise<ProductListItem[]> {
  return Promise.all(catalog.map(withDiscount).map(withRating));
}
```

Substituir o corpo de `getRelatedProducts`:

```ts
/** Mesma categoria, exclui o próprio produto, em estoque primeiro. */
export async function getRelatedProducts(
  slug: string,
  limit = 4,
): Promise<ProductListItem[]> {
  const current = catalog.find((p) => p.slug === slug);
  if (!current) return [];

  const mesmos = catalog
    .filter((p) => p.slug !== slug && p.categorySlug === current.categorySlug)
    // Ordenar por nota deixou de fazer sentido: sem avaliação todos empatam e
    // o resultado vira ordem de inserção disfarçada de ranking. Estoque é o
    // critério que ainda diz algo ao cliente — não adianta sugerir o que ele
    // não pode comprar.
    .sort((a, b) => Number(b.inStock) - Number(a.inStock))
    .slice(0, limit)
    .map(withDiscount);

  return Promise.all(mesmos.map(withRating));
}
```

Em `getProductBySlug`, envolver o retorno:

```ts
  return {
    ...(await withRating(withDiscount(base))),
    description: detail.description,
    images: [base.image, ...extraImages],
    variants,
    attributes: detail.attributes,
  };
```

- [ ] **Passo 5: rodar e confirmar que passa**

Rodar: `npm test -- src/modules/catalog/`
Esperado: toda a suíte de catálogo PASSA, incluindo os 3 casos novos.

- [ ] **Passo 6: commit**

```bash
git add src/modules/catalog/catalog-seed.ts src/modules/catalog/data.ts src/modules/catalog/data.test.ts
git commit -m "refactor: nota do produto derivada de avaliações em vez de afirmada no seed"
```

---

### Tarefa 4: Retirar os controles que dependem de nota

**Arquivos:**
- Modificar: `src/modules/catalog/query.ts` (`SORT_OPTIONS`)
- Modificar: `src/components/catalog/CatalogListing.tsx` (`VALID_SORTS`)
- Modificar: `src/app/(loja)/presentes/page.tsx` (`sort`)
- Modificar: `src/app/admin/page.tsx` (estado vazio de Satisfação)
- Testar: `src/modules/catalog/query.test.ts`

**Interfaces:**
- Consome: nada das tarefas anteriores.
- Produz: `SORT_OPTIONS` sem a entrada `avaliacao`. O tipo `SortKey` **mantém**
  `"avaliacao"` e a ordenação por nota continua implementada e testada — só
  deixa de ser oferecida enquanto não houver nota.

- [ ] **Passo 1: escrever o teste que falha**

```ts
// acrescentar em src/modules/catalog/query.test.ts
describe("opções de ordenação oferecidas", () => {
  it('não oferece "Melhor avaliados" enquanto ninguém foi avaliado', () => {
    // Uma opção que não reordena nada é um controle quebrado. A implementação
    // continua existindo e testada; só não é oferecida.
    expect(SORT_OPTIONS.map((o) => o.value)).not.toContain("avaliacao");
  });

  it("continua sabendo ordenar por nota quando houver nota", () => {
    const produtos = [
      { ...base, id: "a", slug: "a", rating: { average: 3, count: 2 } },
      { ...base, id: "b", slug: "b", rating: { average: 5, count: 9 } },
    ];
    const { items } = applyCatalogQuery(produtos, { sort: "avaliacao" });
    expect(items[0].slug).toBe("b");
  });
});
```

> Reaproveitar o helper de produto já existente no arquivo (`base` ou `make`,
> conforme o nome em uso) em vez de criar outro. Acrescentar `SORT_OPTIONS` ao
> import existente.

- [ ] **Passo 2: rodar e confirmar que falha**

Rodar: `npm test -- src/modules/catalog/query.test.ts`
Esperado: FALHA — `SORT_OPTIONS` ainda contém `avaliacao`.

- [ ] **Passo 3: retirar a opção e ajustar os consumidores**

Em `src/modules/catalog/query.ts`:

```ts
/**
 * Ordenações oferecidas na interface.
 *
 * "Melhor avaliados" está fora enquanto a loja não tiver avaliação: com todos
 * empatados em nada, a opção não reordenaria coisa alguma — um controle que
 * não faz nada é pior que um controle a menos. `sortProducts` continua
 * sabendo ordenar por nota (e testado para isso); basta reintroduzir a
 * entrada aqui quando as primeiras avaliações chegarem.
 */
export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "relevancia", label: "Mais relevantes" },
  { value: "menor-preco", label: "Menor preço" },
  { value: "maior-preco", label: "Maior preço" },
  { value: "novidades", label: "Novidades" },
];
```

Em `src/components/catalog/CatalogListing.tsx`, remover `"avaliacao"` de
`VALID_SORTS` — assim `?sort=avaliacao` numa URL antiga cai no padrão em vez
de selecionar uma opção que não existe mais no `<select>`.

Em `src/app/(loja)/presentes/page.tsx`:

```ts
            // A escolha era "melhor avaliados"; sem avaliação isso virava
            // ordem de inserção fingindo ser curadoria. `relevancia` é a
            // ordem curada do catálogo — honesta sobre o que de fato é.
            sort: "relevancia",
```

Em `src/app/admin/page.tsx`, dar estado vazio à seção Satisfação:

```tsx
        <p className="mt-3 rounded-lg border border-border bg-surface-raised p-6 text-sm leading-relaxed text-ink-muted">
          {m.avaliacaoMedia > 0 ? (
            <>
              Nota média de{" "}
              <strong className="font-display text-lg text-brand-primary">
                {m.avaliacaoMedia.toFixed(1).replace(".", ",")}
              </strong>{" "}
              entre os produtos já avaliados. Produtos sem nenhuma avaliação
              ficam de fora da média — incluí-los como zero daria uma leitura
              falsa.
            </>
          ) : (
            <>
              Nenhum produto recebeu avaliação ainda. Assim que os primeiros
              clientes avaliarem, a nota média aparece aqui.
            </>
          )}
        </p>
```

- [ ] **Passo 4: rodar e confirmar que passa**

Rodar: `npm test`
Esperado: toda a suíte unitária PASSA.

- [ ] **Passo 5: commit**

```bash
git add src/modules/catalog/query.ts src/modules/catalog/query.test.ts src/components/catalog/CatalogListing.tsx "src/app/(loja)/presentes/page.tsx" src/app/admin/page.tsx
git commit -m "refactor: retira controles que dependiam de nota inexistente"
```

---

### Tarefa 5: Componente do bloco de avaliações

**Arquivos:**
- Criar: `src/components/product/ProductReviews.tsx`
- Testar: `src/components/product/ProductReviews.test.tsx`

**Interfaces:**
- Consome: `Review` e `AvaliacaoResumo` da Tarefa 1.
- Produz: `<ProductReviews reviews={Review[]} resumo={AvaliacaoResumo | null} />`.

- [ ] **Passo 1: escrever o teste que falha**

```tsx
// src/components/product/ProductReviews.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { ProductReviews } from "./ProductReviews";
import type { Review } from "@/modules/reviews/types";

const avaliacao: Review = {
  id: "r1",
  productSlug: "x",
  authorName: "Marina",
  rating: 5,
  comment: "Fixação ótima, durou o dia todo.",
  createdAt: "2026-08-10",
  status: "approved",
};

const resumoCheio = {
  media: 5,
  total: 1,
  distribuicao: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 },
} as const;

describe("ProductReviews", () => {
  it("sem avaliação, diz isso e não exibe nota nenhuma", () => {
    render(<ProductReviews reviews={[]} resumo={null} />);
    expect(screen.getByText(/ainda não recebeu avaliações/i)).toBeInTheDocument();
    // O erro que este caso previne: renderizar "0,0 de 5" para quem nunca foi
    // avaliado.
    expect(screen.queryByText(/0,0/)).not.toBeInTheDocument();
  });

  it("sem avaliação, não oferece botão que não leva a lugar nenhum", () => {
    render(<ProductReviews reviews={[]} resumo={null} />);
    expect(screen.queryByRole("button", { name: /avaliar/i })).not.toBeInTheDocument();
  });

  it("com avaliações, mostra média, total e o comentário", () => {
    render(<ProductReviews reviews={[avaliacao]} resumo={resumoCheio} />);
    expect(screen.getByText("5,0")).toBeInTheDocument();
    expect(screen.getByText(/1 avaliação/)).toBeInTheDocument();
    expect(screen.getByText(/fixação ótima/i)).toBeInTheDocument();
    expect(screen.getByText("Marina")).toBeInTheDocument();
  });

  it("a distribuição comunica o número, não só o comprimento da barra", () => {
    // WCAG 1.4.1: informação não pode depender só de forma ou cor.
    render(<ProductReviews reviews={[avaliacao]} resumo={resumoCheio} />);
    expect(screen.getByText(/5 estrelas/i)).toBeInTheDocument();
  });
});
```

- [ ] **Passo 2: rodar e confirmar que falha**

Rodar: `npm test -- src/components/product/ProductReviews.test.tsx`
Esperado: FALHA — o componente não existe.

- [ ] **Passo 3: escrever o componente**

```tsx
// src/components/product/ProductReviews.tsx
import { Rating } from "@/components/ui/Rating";
import type { AvaliacaoResumo, Review } from "@/modules/reviews/types";

/**
 * Bloco de avaliações da página de produto.
 *
 * Dois estados, ambos reais: com avaliações mostra média, distribuição e
 * comentários; sem avaliações diz que ainda não houve nenhuma. Não existe
 * formulário de envio aqui — o RF25 pede avaliação de produto COMPRADO, o que
 * exige login e verificação de compra (Fase 2/3). Um formulário aberto agora
 * seria um caminho que a documentação não autoriza.
 */

const NOTAS = [5, 4, 3, 2, 1] as const;

function formatarData(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function ProductReviews({
  reviews,
  resumo,
}: {
  reviews: Review[];
  resumo: AvaliacaoResumo | null;
}) {
  return (
    <section
      aria-labelledby="avaliacoes-titulo"
      className="mt-16 border-t border-border pt-12"
    >
      <h2 id="avaliacoes-titulo" className="font-display text-2xl">
        Avaliações
      </h2>

      {resumo === null ? (
        <div className="mt-6 rounded-lg border border-border bg-surface-raised p-8 text-center">
          <p className="text-sm text-ink">
            Este produto ainda não recebeu avaliações.
          </p>
          <p className="mx-auto mt-2 max-w-prose text-sm leading-relaxed text-ink-muted">
            As avaliações ficam disponíveis para quem comprou o produto. Assim
            que as primeiras chegarem, elas aparecem aqui.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,20rem)_1fr] lg:gap-16">
          <div>
            <p className="font-display text-5xl text-brand-primary">
              {resumo.media.toFixed(1).replace(".", ",")}
            </p>
            <Rating average={resumo.media} count={resumo.total} className="mt-2" />

            <ul className="mt-6 space-y-2">
              {NOTAS.map((nota) => {
                const quantidade = resumo.distribuicao[nota];
                const porcentagem =
                  resumo.total > 0 ? (quantidade / resumo.total) * 100 : 0;
                return (
                  <li key={nota} className="flex items-center gap-3 text-xs">
                    <span className="w-20 shrink-0 text-ink-muted">
                      {nota} {nota === 1 ? "estrela" : "estrelas"}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-2 flex-1 overflow-hidden rounded-full bg-surface-sunken"
                    >
                      <span
                        className="block h-full rounded-full bg-brand-accent"
                        style={{ width: `${porcentagem}%` }}
                      />
                    </span>
                    <span className="w-8 shrink-0 text-right text-ink-muted">
                      {quantidade}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <ul className="divide-y divide-border">
            {reviews.map((review) => (
              <li key={review.id} className="py-6 first:pt-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">
                    {review.authorName}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {formatarData(review.createdAt)}
                  </p>
                </div>
                <Rating average={review.rating} count={1} compact className="mt-2" />
                {review.comment && (
                  <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-muted">
                    {review.comment}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
```

- [ ] **Passo 4: rodar e confirmar que passa**

Rodar: `npm test -- src/components/product/ProductReviews.test.tsx`
Esperado: 4 testes PASSAM.

- [ ] **Passo 5: commit**

```bash
git add src/components/product/ProductReviews.tsx src/components/product/ProductReviews.test.tsx
git commit -m "feat: bloco de avaliações com estado vazio honesto"
```

---

### Tarefa 6: Ligar o bloco à página de produto

**Arquivos:**
- Modificar: `src/app/(loja)/produto/[slug]/page.tsx`
- Testar: `e2e/produto.spec.ts`

**Interfaces:**
- Consome: `getReviewsByProduct` e `getReviewSummary` (Tarefa 2);
  `<ProductReviews>` (Tarefa 5).
- Produz: nada para tarefas seguintes.

- [ ] **Passo 1: escrever o teste E2E que falha**

```ts
// acrescentar em e2e/produto.spec.ts
test.describe("avaliações", () => {
  test("produto sem avaliação mostra o estado vazio, não nota zerada", async ({
    page,
  }) => {
    await page.goto("/produto/deo-parfum-essencia-ambar");
    await expect(page.getByRole("heading", { name: "Avaliações" })).toBeVisible();
    await expect(page.getByText(/ainda não recebeu avaliações/i)).toBeVisible();
  });

  test("o JSON-LD não afirma avaliação que não existe", async ({ page }) => {
    // aggregateRating fabricado é tratado como spam pelas diretrizes de dados
    // estruturados e põe o domínio da loja em risco.
    await page.goto("/produto/deo-parfum-essencia-ambar");
    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .first()
      .textContent();
    expect(jsonLd).not.toContain("aggregateRating");
  });

  test("nenhum card do catálogo exibe estrela enquanto não houver avaliação", async ({
    page,
  }) => {
    await page.goto("/catalogo");
    await expect(page.getByRole("article").first()).toBeVisible();
    await expect(page.getByText(/\d,\d\s*·\s*\d+ avaliaç/)).toHaveCount(0);
  });
});
```

> Se `e2e/produto.spec.ts` não existir, criar o arquivo com o import padrão
> `import { test, expect } from "@playwright/test";` no topo.

- [ ] **Passo 2: rodar e confirmar que falha**

Rodar: `npm run e2e -- e2e/produto.spec.ts`
Esperado: FALHA — a seção "Avaliações" ainda não existe na página.

- [ ] **Passo 3: ligar na página**

Acrescentar aos imports de `src/app/(loja)/produto/[slug]/page.tsx`:

```ts
import { ProductReviews } from "@/components/product/ProductReviews";
import { getReviewsByProduct, getReviewSummary } from "@/modules/reviews/data";
```

Ampliar o `Promise.all` já existente:

```ts
  const [related, categories, reviews, resumoAvaliacoes] = await Promise.all([
    getRelatedProducts(slug),
    getCategories(),
    getReviewsByProduct(slug),
    getReviewSummary(slug),
  ]);
```

Inserir o bloco entre a seção "Detalhes" e a de relacionados:

```tsx
      <ProductReviews reviews={reviews} resumo={resumoAvaliacoes} />
```

- [ ] **Passo 4: rodar e confirmar que passa**

Rodar: `npm run e2e -- e2e/produto.spec.ts`
Esperado: os 3 casos novos PASSAM.

- [ ] **Passo 5: commit**

```bash
git add "src/app/(loja)/produto/[slug]/page.tsx" e2e/produto.spec.ts
git commit -m "feat: avaliações na página de produto"
```

---

### Tarefa 7: Verificação completa e sincronização da documentação

**Arquivos:**
- Modificar: `docs/roadmap.md`

- [ ] **Passo 1: rodar a verificação inteira**

```bash
npm run lint && npx tsc --noEmit && npm run build && npm test && npm run e2e
```

Esperado: todos passam. **Nenhuma afirmação de conclusão antes de ver esta
saída** — regra de qualidade do projeto: "o código funciona" não basta.

- [ ] **Passo 2: conferir acessibilidade do bloco novo**

Rodar: `npm run e2e -- e2e/acessibilidade.spec.ts`
Esperado: zero violações axe, incluindo a página de produto com o bloco novo.

- [ ] **Passo 3: atualizar o roadmap**

Na Fase 2:

```markdown
- [x] Página de produto (galeria, variações, avaliações) — avaliações
  entregues com estado vazio: a loja está abrindo e ainda não recebeu
  nenhuma. As notas fictícias do seed foram removidas por não terem lastro.
```

Na Fase 4:

```markdown
- [ ] Moderação de avaliações (aprovar/rejeitar) — o campo `status` já existe
  no modelo e a consulta já filtra por `approved`; falta a tela, que depende
  do banco
```

- [ ] **Passo 4: commit**

```bash
git add docs/
git commit -m "docs: sincroniza roadmap com a entrega de avaliações"
```

---

## Auto-revisão do plano

**Cobertura do desenho:** módulo `reviews/` (T1, T2) · nota derivada (T3) ·
bloco com dois estados (T5, T6) · remoção das notas fictícias (T3) ·
consequências em ordenação, `/presentes`, relacionados e admin (T3, T4) ·
testes unitários e E2E (T1–T6) · verificação (T7). Sem lacunas.

**Placeholders:** nenhum "TBD" ou "tratar erros adequadamente" — todo passo de
código traz o código.

**Consistência de tipos:** `resumirAvaliacoes` devolve `AvaliacaoResumo | null`
em T1 e é consumida com esse tipo em T2, T5 e T6. `getReviewsByProduct` e
`getReviewSummary` mantêm o nome em T2, T3 e T6. `ProductListItem.rating`
conserva a forma `{ average, count }` em todo o plano.

**Ponto de atenção:** o `sed` do Passo 3 da Tarefa 3 depende do formato exato
das linhas do seed. Conferir com `git diff --stat` que saíram 18 linhas antes
de seguir.
