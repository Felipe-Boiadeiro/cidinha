import { describe, it, expect } from "vitest";
import {
  getAllProducts,
  getProductBySlug,
  getProductsByCategory,
  getProductsByBrand,
  getRelatedProducts,
  getCategoryBySlug,
  getBrandBySlug,
  getPromotionalProducts,
  categories,
  brands,
} from "./data";

describe("catálogo de demonstração", () => {
  it("tem produtos suficientes para exercitar paginação (>12)", async () => {
    const all = await getAllProducts();
    expect(all.length).toBeGreaterThan(12);
  });

  it("não repete slug", async () => {
    const all = await getAllProducts();
    const slugs = all.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("só referencia categorias e marcas que existem", async () => {
    const all = await getAllProducts();
    const catSlugs = new Set(categories.map((c) => c.slug));
    const brandSlugs = new Set(brands.map((b) => b.slug));
    for (const p of all) {
      expect(catSlugs.has(p.categorySlug)).toBe(true);
      expect(brandSlugs.has(p.brandSlug)).toBe(true);
    }
  });

  it("exige alt text em toda imagem de produto QUE EXISTIR", async () => {
    // A foto é opcional desde que o catálogo virou real: o estoque ainda não
    // foi fotografado. O que continua obrigatório é que a foto presente tenha
    // alternativa textual — imagem sem alt é barreira de acessibilidade.
    const all = await getAllProducts();
    for (const p of all) {
      if (!p.image) continue;
      expect(p.image.altText.trim().length).toBeGreaterThan(0);
    }
  });

  it("nunca tem preço promocional maior ou igual ao preço cheio", async () => {
    const all = await getAllProducts();
    for (const p of all) {
      if (p.promotionalPrice !== undefined) {
        expect(p.promotionalPrice).toBeLessThan(p.price);
      }
    }
  });

  it("todo produto em promoção tem desconto coerente", async () => {
    /*
     * HOJE NÃO HÁ NENHUMA PROMOÇÃO: o caderno de estoque não anotou preço
     * promocional em nenhum item. O caso não exige que exista uma — exigir
     * levaria alguém a inventar promoção só para o teste passar.
     *
     * O que ele trava é a coerência: se um produto aparecer na lista de
     * promoções, ele tem preço promocional menor que o normal e desconto
     * positivo. O cálculo em si está coberto em `format.test.ts`.
     */
    const promos = await getPromotionalProducts();
    for (const p of promos) {
      expect(p.promotionalPrice, p.slug).toBeDefined();
      expect(p.promotionalPrice!, p.slug).toBeLessThan(p.price);
      expect(p.discountPercentage, p.slug).toBeGreaterThan(0);
    }
  });
});

describe("getProductBySlug", () => {
  it("devolve null para slug inexistente", async () => {
    expect(await getProductBySlug("nao-existe")).toBeNull();
  });

  it("devolve o detalhe completo de um produto existente", async () => {
    const p = await getProductBySlug("deo-parfum-natura-homem-nos");
    expect(p).not.toBeNull();
    expect(p!.description.length).toBeGreaterThan(0);
    // A galeria pode vir vazia: o catálogo real entrou sem fotografia. O que
    // não pode faltar é a variação, que é o que carrega preço e estoque —
    // sem ela a página de produto não tem o que vender.
    expect(p!.variants.length).toBeGreaterThan(0);
  });

  it("garante ao menos uma variação mesmo sem detalhe próprio no seed", async () => {
    const p = await getProductBySlug("sabonete-em-barra-tododia-macadamia");
    expect(p!.variants).toHaveLength(1);
    expect(p!.variants[0].label).toBe(p!.variantLabel);
  });
});

describe("getRelatedProducts", () => {
  it("nunca inclui o próprio produto", async () => {
    const related = await getRelatedProducts("serum-vitamina-c-iluminador");
    expect(related.some((p) => p.slug === "serum-vitamina-c-iluminador")).toBe(false);
  });

  it("só devolve produtos da mesma categoria", async () => {
    const related = await getRelatedProducts("serum-vitamina-c-iluminador");
    expect(related.every((p) => p.categorySlug === "skincare")).toBe(true);
  });

  it("respeita o limite pedido", async () => {
    const related = await getRelatedProducts("serum-vitamina-c-iluminador", 2);
    expect(related.length).toBeLessThanOrEqual(2);
  });

  it("devolve vazio para produto inexistente", async () => {
    expect(await getRelatedProducts("nao-existe")).toEqual([]);
  });
});

describe("consultas por categoria e marca", () => {
  it("filtra por categoria", async () => {
    const items = await getProductsByCategory("perfumes");
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((p) => p.categorySlug === "perfumes")).toBe(true);
  });

  it("filtra por marca", async () => {
    const items = await getProductsByBrand("natura");
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((p) => p.brandSlug === "natura")).toBe(true);
  });

  it("devolve null para slug de categoria ou marca inexistente", async () => {
    expect(await getCategoryBySlug("nao-existe")).toBeNull();
    expect(await getBrandBySlug("nao-existe")).toBeNull();
  });
});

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
    const relacionados = await getRelatedProducts("deo-parfum-natura-homem-nos");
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
