import { describe, it, expect } from "vitest";
import { calcularMetricas, produtosComEstoqueBaixo } from "./metrics";
import type { ProductListItem } from "@/modules/catalog/types";

const make = (o: Partial<ProductListItem> & { id: string }): ProductListItem => ({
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

describe("calcularMetricas", () => {
  const produtos = [
    make({ id: "a", price: 100 }),
    make({ id: "b", price: 200, promotionalPrice: 150 }),
    make({ id: "c", price: 300, inStock: false }),
    make({ id: "d", price: 400, promotionalPrice: 300, inStock: false }),
  ];

  it("conta o total de produtos", () => {
    expect(calcularMetricas(produtos).total).toBe(4);
  });

  it("conta quantos estão sem estoque", () => {
    expect(calcularMetricas(produtos).semEstoque).toBe(2);
  });

  it("conta quantos estão em promoção", () => {
    expect(calcularMetricas(produtos).emPromocao).toBe(2);
  });

  it("usa o preço efetivo no ticket médio", () => {
    // (100 + 150 + 300 + 300) / 4 = 212.5
    expect(calcularMetricas(produtos).ticketMedio).toBeCloseTo(212.5, 2);
  });

  it("soma o valor parado apenas dos itens sem estoque", () => {
    // 300 (c) + 300 (d, preço promocional) = 600
    expect(calcularMetricas(produtos).valorParado).toBeCloseTo(600, 2);
  });

  it("conta marcas e categorias distintas", () => {
    const variados = [
      make({ id: "a", brandSlug: "natura", categorySlug: "skincare" }),
      make({ id: "b", brandSlug: "avon", categorySlug: "skincare" }),
      make({ id: "c", brandSlug: "avon", categorySlug: "corpo" }),
    ];
    const m = calcularMetricas(variados);
    expect(m.marcasAtivas).toBe(2);
    expect(m.categoriasAtivas).toBe(2);
  });

  it("não divide por zero com catálogo vazio", () => {
    const m = calcularMetricas([]);
    expect(m.total).toBe(0);
    expect(m.ticketMedio).toBe(0);
    expect(m.valorParado).toBe(0);
  });

  it("calcula a média de avaliação ignorando produtos sem nota", () => {
    const comNota = [
      make({ id: "a", rating: { average: 4, count: 10 } }),
      make({ id: "b", rating: { average: 5, count: 10 } }),
      make({ id: "c" }), // sem avaliação: não pode puxar a média para baixo
    ];
    expect(calcularMetricas(comNota).avaliacaoMedia).toBeCloseTo(4.5, 2);
  });

  it("devolve zero de avaliação quando ninguém foi avaliado", () => {
    expect(calcularMetricas([make({ id: "a" })]).avaliacaoMedia).toBe(0);
  });
});

describe("produtosComEstoqueBaixo", () => {
  it("traz primeiro os sem estoque", () => {
    const produtos = [
      make({ id: "disponivel" }),
      make({ id: "esgotado", inStock: false }),
    ];
    const r = produtosComEstoqueBaixo(produtos);
    expect(r[0].id).toBe("esgotado");
  });

  it("não inclui produtos disponíveis", () => {
    const produtos = [make({ id: "a" }), make({ id: "b", inStock: false })];
    expect(produtosComEstoqueBaixo(produtos).map((p) => p.id)).toEqual(["b"]);
  });

  it("respeita o limite pedido", () => {
    const produtos = [
      make({ id: "a", inStock: false }),
      make({ id: "b", inStock: false }),
      make({ id: "c", inStock: false }),
    ];
    expect(produtosComEstoqueBaixo(produtos, 2)).toHaveLength(2);
  });
});
