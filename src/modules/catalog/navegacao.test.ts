import { describe, it, expect } from "vitest";
import { categoriasComProduto } from "./navegacao";
import type { Category, ProductListItem } from "./types";

/**
 * A navegação não pode oferecer caminho que termina em nada.
 *
 * A categoria "Presentes" existia no cadastro sem nenhum produto, e ainda
 * assim aparecia no menu, no filtro do catálogo e na página de categorias.
 * Quem clicava chegava numa página que responde 200 e diz "nenhum produto".
 *
 * Escolher uma categoria da navegação e cair no vazio faz a loja parecer
 * quebrada — e é pior que a categoria simplesmente não estar lá.
 */

const cat = (slug: string): Category => ({ id: slug, name: slug, slug });

const prod = (categorySlug: string): ProductListItem => ({
  id: categorySlug,
  slug: categorySlug,
  name: "Produto",
  brandName: "Natura",
  brandSlug: "natura",
  categorySlug,
  image: { url: "u", altText: "a" },
  price: 100,
  variantLabel: "50ml",
  inStock: true,
});

describe("categoriasComProduto", () => {
  it("remove da navegação a categoria sem nenhum produto", () => {
    const r = categoriasComProduto(
      [cat("perfumes"), cat("presentes"), cat("skincare")],
      [prod("perfumes"), prod("skincare")],
    );
    expect(r.map((c) => c.slug)).toEqual(["perfumes", "skincare"]);
  });

  it("preserva a ordem do cadastro", () => {
    // A ordem das categorias é curadoria, não alfabética: reordenar aqui
    // mudaria o menu sem ninguém pedir.
    const r = categoriasComProduto(
      [cat("c"), cat("a"), cat("b")],
      [prod("a"), prod("b"), prod("c")],
    );
    expect(r.map((x) => x.slug)).toEqual(["c", "a", "b"]);
  });

  it("sem produto nenhum, devolve lista vazia em vez de lançar", () => {
    expect(categoriasComProduto([cat("perfumes")], [])).toEqual([]);
  });

  it("produto em categoria que não existe no cadastro não inventa entrada", () => {
    const r = categoriasComProduto([cat("perfumes")], [prod("fantasma")]);
    expect(r).toEqual([]);
  });
});
