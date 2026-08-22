import { describe, it, expect } from "vitest";
import {
  validarProduto,
  validarCategoria,
  type EntradaProduto,
  type EntradaCategoria,
} from "./validacao";

/**
 * Regras de cadastro de produto e categoria.
 *
 * Funções PURAS: não tocam banco e não sabem o que é FormData. É o que permite
 * travar cada regra num caso pequeno, e é onde as regras de negócio ficam
 * quando a Server Action for reescrita.
 *
 * Devolvem LISTA de erros, nunca lançam na primeira falha: quem cadastrou um
 * produto com três campos errados merece ver os três de uma vez, em vez de
 * descobrir um por envio.
 */

const CATEGORIAS = ["cat-1", "cat-2"];
const MARCAS = ["brd-1"];

function produtoValido(sobrescrever: Partial<EntradaProduto> = {}): EntradaProduto {
  return {
    nome: "Sérum Facial Noturno",
    slug: "serum-facial-noturno",
    descricao: "Sérum com ativos de uso noturno.",
    categoriaId: "cat-1",
    marcaId: "brd-1",
    preco: 149.9,
    promocaoAtiva: false,
    status: "draft",
    imagens: [
      { url: "https://exemplo.com/foto.jpg", altText: "Frasco de sérum sobre mármore" },
    ],
    ...sobrescrever,
  };
}

const campos = (erros: { campo: string }[]) => erros.map((e) => e.campo);

describe("validarProduto — o caminho feliz", () => {
  it("não acusa nada num produto bem preenchido", () => {
    expect(validarProduto(produtoValido(), CATEGORIAS, MARCAS)).toEqual([]);
  });
});

describe("validarProduto — preço e promoção", () => {
  it("recusa preço promocional MAIOR que o original", () => {
    // Sem esta regra, discountPercentage sai negativo e a vitrine anuncia
    // "-20% OFF" num produto que ficou mais caro.
    const erros = validarProduto(
      produtoValido({ preco: 100, precoPromocional: 120, promocaoAtiva: true }),
      CATEGORIAS,
      MARCAS,
    );
    expect(campos(erros)).toContain("precoPromocional");
  });

  it("recusa preço promocional IGUAL ao original", () => {
    // Desconto de zero por cento não é promoção: é um selo mentindo na vitrine.
    const erros = validarProduto(
      produtoValido({ preco: 100, precoPromocional: 100, promocaoAtiva: true }),
      CATEGORIAS,
      MARCAS,
    );
    expect(campos(erros)).toContain("precoPromocional");
  });

  it("recusa promoção ligada sem preço promocional preenchido", () => {
    const erros = validarProduto(
      produtoValido({ promocaoAtiva: true, precoPromocional: undefined }),
      CATEGORIAS,
      MARCAS,
    );
    expect(campos(erros)).toContain("precoPromocional");
  });

  it("aceita promoção DESLIGADA com preço promocional guardado", () => {
    // É o ponto do booleano: desligar preserva o valor digitado para a próxima
    // campanha, em vez de obrigar a dona a redigitá-lo.
    const erros = validarProduto(
      produtoValido({ preco: 100, precoPromocional: 80, promocaoAtiva: false }),
      CATEGORIAS,
      MARCAS,
    );
    expect(erros).toEqual([]);
  });

  it("aceita promoção desligada com preço promocional incoerente", () => {
    // Desligada, o número não chega à vitrine. Recusar aqui impediria a dona
    // de salvar o resto do cadastro por causa de um campo fora de uso.
    const erros = validarProduto(
      produtoValido({ preco: 100, precoPromocional: 150, promocaoAtiva: false }),
      CATEGORIAS,
      MARCAS,
    );
    expect(erros).toEqual([]);
  });

  it("recusa preço zero ou negativo", () => {
    expect(campos(validarProduto(produtoValido({ preco: 0 }), CATEGORIAS, MARCAS))).toContain("preco");
    expect(campos(validarProduto(produtoValido({ preco: -5 }), CATEGORIAS, MARCAS))).toContain("preco");
  });

  it("recusa preço que não é número", () => {
    const erros = validarProduto(produtoValido({ preco: Number.NaN }), CATEGORIAS, MARCAS);
    expect(campos(erros)).toContain("preco");
  });
});

describe("validarProduto — identidade", () => {
  it("exige nome", () => {
    expect(campos(validarProduto(produtoValido({ nome: "" }), CATEGORIAS, MARCAS))).toContain("nome");
    expect(campos(validarProduto(produtoValido({ nome: "   " }), CATEGORIAS, MARCAS))).toContain("nome");
  });

  it("exige slug — nome só de símbolos não gera slug aproveitável", () => {
    expect(campos(validarProduto(produtoValido({ slug: "" }), CATEGORIAS, MARCAS))).toContain("slug");
  });

  it("exige descrição", () => {
    expect(campos(validarProduto(produtoValido({ descricao: "" }), CATEGORIAS, MARCAS))).toContain("descricao");
  });

  it("recusa categoria que não existe", () => {
    const erros = validarProduto(
      produtoValido({ categoriaId: "cat-inexistente" }),
      CATEGORIAS,
      MARCAS,
    );
    expect(campos(erros)).toContain("categoriaId");
  });

  it("recusa marca que não existe", () => {
    const erros = validarProduto(
      produtoValido({ marcaId: "brd-inexistente" }),
      CATEGORIAS,
      MARCAS,
    );
    expect(campos(erros)).toContain("marcaId");
  });
});

describe("validarProduto — imagens", () => {
  it("exige ao menos uma imagem", () => {
    // paraListItem no repositório Prisma LANÇA em produto sem imagem, e o erro
    // derruba a vitrine inteira, não só o produto.
    const erros = validarProduto(produtoValido({ imagens: [] }), CATEGORIAS, MARCAS);
    expect(campos(erros)).toContain("imagens");
  });

  it("exige texto alternativo em toda imagem", () => {
    // RNF05: imagem sem alternativa textual é barreira de acessibilidade, e o
    // schema já declara a coluna como NOT NULL.
    const erros = validarProduto(
      produtoValido({
        imagens: [
          { url: "https://exemplo.com/a.jpg", altText: "Frasco sobre mármore" },
          { url: "https://exemplo.com/b.jpg", altText: "" },
        ],
      }),
      CATEGORIAS,
      MARCAS,
    );
    expect(campos(erros)).toContain("imagens.1.altText");
  });

  it("aponta a imagem certa quando há várias", () => {
    const erros = validarProduto(
      produtoValido({
        imagens: [
          { url: "https://exemplo.com/a.jpg", altText: "" },
          { url: "https://exemplo.com/b.jpg", altText: "Tampa dourada" },
          { url: "https://exemplo.com/c.jpg", altText: "" },
        ],
      }),
      CATEGORIAS,
      MARCAS,
    );
    expect(campos(erros)).toContain("imagens.0.altText");
    expect(campos(erros)).toContain("imagens.2.altText");
    expect(campos(erros)).not.toContain("imagens.1.altText");
  });

  it("recusa URL que não seja https", () => {
    // http puro seria bloqueado pela CSP e quebraria o cadeado da loja.
    const erros = validarProduto(
      produtoValido({ imagens: [{ url: "http://exemplo.com/a.jpg", altText: "Frasco" }] }),
      CATEGORIAS,
      MARCAS,
    );
    expect(campos(erros)).toContain("imagens.0.url");
  });

  it("recusa URL malformada, caminho relativo e javascript:", () => {
    for (const url of ["", "nao e url", "/local/foto.jpg", "javascript:alert(1)"]) {
      const erros = validarProduto(
        produtoValido({ imagens: [{ url, altText: "Frasco" }] }),
        CATEGORIAS,
        MARCAS,
      );
      expect(campos(erros), "deveria recusar: " + url).toContain("imagens.0.url");
    }
  });
});

describe("validarCategoria", () => {
  const outras = [
    { id: "cat-1", slug: "perfumes" },
    { id: "cat-2", slug: "maquiagem" },
  ];

  function categoriaValida(s: Partial<EntradaCategoria> = {}): EntradaCategoria {
    return { nome: "Cabelos", slug: "cabelos", iconKey: "hair", ...s };
  }

  it("não acusa nada numa categoria bem preenchida", () => {
    expect(validarCategoria(categoriaValida(), outras)).toEqual([]);
  });

  it("exige nome", () => {
    expect(campos(validarCategoria(categoriaValida({ nome: "  " }), outras))).toContain("nome");
  });

  it("recusa slug já usado por OUTRA categoria", () => {
    expect(campos(validarCategoria(categoriaValida({ slug: "perfumes" }), outras))).toContain("slug");
  });

  it("permite manter o próprio slug ao editar", () => {
    // Sem o id, editar o nome de "Perfumes" acusaria colisão consigo mesma.
    const erros = validarCategoria(categoriaValida({ slug: "perfumes", id: "cat-1" }), outras);
    expect(erros).toEqual([]);
  });

  it("recusa ícone que não existe no design system", () => {
    // O componente Icon recebe o nome e renderiza nada quando não conhece — a
    // categoria apareceria sem ícone, sem ninguém entender por quê.
    expect(campos(validarCategoria(categoriaValida({ iconKey: "unicornio" }), outras))).toContain("iconKey");
  });

  it("aceita categoria sem ícone", () => {
    expect(validarCategoria(categoriaValida({ iconKey: undefined }), outras)).toEqual([]);
  });
});
