import { describe, it, expect } from "vitest";
import { formatPrice, percentualDeDesconto, comDesconto } from "./format";
import type { ProductListItem } from "./types";

/**
 * Preço e desconto.
 *
 * `percentualDeDesconto` e `comDesconto` viviam DUPLICADOS — uma cópia em
 * `seed-repository.ts` chamada `withDiscount`, outra em `prisma-repository.ts`
 * chamada `comDesconto`, idênticas. Duas cópias de uma regra divergem com o
 * tempo, e o resultado seria a mesma promoção exibindo percentuais diferentes
 * conforme a origem dos dados estivesse em memória ou no Postgres.
 *
 * Agora é uma só, e estes casos são o que impede a duplicação de voltar sem
 * ninguém perceber.
 */

function item(sobrescrever: Partial<ProductListItem> = {}): ProductListItem {
  return {
    id: "p1",
    slug: "produto",
    name: "Produto",
    brandName: "Marca",
    brandSlug: "marca",
    categorySlug: "categoria",
    image: { url: "https://exemplo.com/a.jpg", altText: "Foto" },
    price: 100,
    variantLabel: "50ml",
    inStock: true,
    ...sobrescrever,
  };
}

describe("percentualDeDesconto", () => {
  it("calcula a queda em pontos percentuais inteiros", () => {
    expect(percentualDeDesconto(100, 80)).toBe(20);
  });

  it("arredonda para o inteiro mais próximo", () => {
    // 149,90 -> 99,90 é 33,35%. A vitrine mostra "33% OFF", não "33,35%".
    expect(percentualDeDesconto(149.9, 99.9)).toBe(33);
  });

  it("devolve indefinido quando não há promoção", () => {
    expect(percentualDeDesconto(100, undefined)).toBeUndefined();
  });

  it("devolve indefinido quando o promocional não é menor que o normal", () => {
    // Desconto zero ou negativo não é desconto. A validação já recusa isso no
    // cadastro; aqui é a segunda barreira, para dado que já esteja no banco.
    expect(percentualDeDesconto(100, 100)).toBeUndefined();
    expect(percentualDeDesconto(100, 120)).toBeUndefined();
  });

  it("devolve indefinido quando o preço normal é zero", () => {
    // Dividir por zero daria Infinity, e a vitrine anunciaria "Infinity% OFF".
    expect(percentualDeDesconto(0, 0)).toBeUndefined();
  });
});

describe("comDesconto", () => {
  it("acrescenta o percentual quando há preço promocional", () => {
    const resultado = comDesconto(item({ price: 100, promotionalPrice: 75 }));
    expect(resultado.discountPercentage).toBe(25);
  });

  it("devolve o item intacto quando não há promoção", () => {
    const original = item();
    const resultado = comDesconto(original);
    expect(resultado.discountPercentage).toBeUndefined();
    expect(resultado).toEqual(original);
  });

  it("não acrescenta percentual quando o promocional é maior que o normal", () => {
    const resultado = comDesconto(item({ price: 100, promotionalPrice: 150 }));
    expect(resultado.discountPercentage).toBeUndefined();
  });
});

describe("formatPrice", () => {
  it("formata em Real brasileiro", () => {
    //   é o espaço não separável que o Intl insere entre R$ e o número.
    expect(formatPrice(149.9).replace(/ /g, " ")).toBe("R$ 149,90");
  });

  it("mostra sempre duas casas decimais", () => {
    expect(formatPrice(10).replace(/ /g, " ")).toBe("R$ 10,00");
  });
});
