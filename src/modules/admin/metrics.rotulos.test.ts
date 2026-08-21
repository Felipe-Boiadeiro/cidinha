import { describe, it, expect } from "vitest";
import { calcularMetricas } from "./metrics";
import type { ProductListItem } from "@/modules/catalog/types";

/**
 * O painel não pode se contradizer.
 *
 * A visão geral exibia "6 categorias" enquanto a página de Categorias listava
 * 7. Os dois números estavam certos para definições diferentes — a métrica
 * conta categorias COM PRODUTO, o cadastro conta todas —, mas o rótulo omitia
 * a diferença. Quem lê o card conclui que a loja tem 6 categorias.
 *
 * O que este caso trava é a definição, para que ninguém a mude achando que
 * corrige a divergência: `categoriasAtivas` conta categorias em uso, e o
 * rótulo na tela é que precisa dizer isso.
 */

function produto(over: Partial<ProductListItem> = {}): ProductListItem {
  return {
    id: "p",
    slug: "p",
    name: "Produto",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    image: { url: "u", altText: "a" },
    price: 100,
    variantLabel: "50ml",
    inStock: true,
    ...over,
  };
}

describe("métricas: categorias e marcas em uso", () => {
  it("conta apenas categorias que têm produto", () => {
    const m = calcularMetricas([
      produto({ id: "a", categorySlug: "perfumes" }),
      produto({ id: "b", categorySlug: "perfumes" }),
      produto({ id: "c", categorySlug: "skincare" }),
    ]);
    // Duas categorias em uso, mesmo que o cadastro tenha mais.
    expect(m.categoriasAtivas).toBe(2);
  });

  it("conta apenas marcas que têm produto", () => {
    const m = calcularMetricas([
      produto({ id: "a", brandSlug: "natura" }),
      produto({ id: "b", brandSlug: "natura" }),
      produto({ id: "c", brandSlug: "avon" }),
    ]);
    expect(m.marcasAtivas).toBe(2);
  });
});
