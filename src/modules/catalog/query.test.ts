import { describe, it, expect } from "vitest";
import { applyCatalogQuery, effectivePrice, searchProducts } from "./query";
import type { ProductListItem } from "./types";

const make = (
  o: Partial<ProductListItem> & { id: string },
): ProductListItem => ({
  slug: o.id,
  name: o.id,
  brandName: "Natura",
  brandSlug: "natura",
  categorySlug: "skincare",
  image: { url: "/x.jpg", altText: "x" },
  price: 100,
  variantLabel: "50ml",
  installments: 6,
  inStock: true,
  ...o,
});

describe("effectivePrice", () => {
  it("usa o preço promocional quando existe", () => {
    expect(
      effectivePrice(make({ id: "a", price: 200, promotionalPrice: 150 })),
    ).toBe(150);
  });

  it("usa o preço cheio quando não há promoção", () => {
    expect(effectivePrice(make({ id: "b", price: 200 }))).toBe(200);
  });
});

describe("applyCatalogQuery", () => {
  const all = [
    make({
      id: "a",
      price: 300,
      brandSlug: "natura",
      rating: { average: 4.9, count: 10 },
    }),
    make({ id: "b", price: 100, brandSlug: "avon", promotionalPrice: 80 }),
    make({ id: "c", price: 200, brandSlug: "natura", inStock: false }),
  ];

  it("ordena por menor preço usando o preço efetivo", () => {
    const r = applyCatalogQuery(all, { sort: "menor-preco" });
    expect(r.items.map((i) => i.id)).toEqual(["b", "c", "a"]);
  });

  it("ordena por maior preço usando o preço efetivo", () => {
    const r = applyCatalogQuery(all, { sort: "maior-preco" });
    expect(r.items.map((i) => i.id)).toEqual(["a", "c", "b"]);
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
    expect(r.total).toBe(2);
  });

  it("filtra somente promocionais", () => {
    const r = applyCatalogQuery(all, { filters: { onlyPromotional: true } });
    expect(r.items.map((i) => i.id)).toEqual(["b"]);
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

  it("devolve tudo quando não recebe consulta", () => {
    const r = applyCatalogQuery(all);
    expect(r.total).toBe(3);
    expect(r.page).toBe(1);
  });

  it("não modifica o array de entrada", () => {
    const antes = all.map((i) => i.id);
    applyCatalogQuery(all, { sort: "maior-preco" });
    expect(all.map((i) => i.id)).toEqual(antes);
  });
});

describe("searchProducts", () => {
  const all = [
    make({ id: "a", name: "Sérum Vitamina C" }),
    make({ id: "b", name: "Creme Hidratante", brandName: "Avon" }),
    make({ id: "c", name: "Batom", shortDescription: "Acabamento matte" }),
  ];

  it("encontra ignorando acento e caixa", () => {
    expect(searchProducts(all, "serum").map((i) => i.id)).toEqual(["a"]);
  });

  it("encontra por marca", () => {
    expect(searchProducts(all, "avon").map((i) => i.id)).toEqual(["b"]);
  });

  it("encontra pela descrição curta", () => {
    expect(searchProducts(all, "matte").map((i) => i.id)).toEqual(["c"]);
  });

  it("devolve vazio para termo em branco", () => {
    expect(searchProducts(all, "   ")).toEqual([]);
  });
});
