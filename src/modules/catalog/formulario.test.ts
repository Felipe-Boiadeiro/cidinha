import { describe, it, expect } from "vitest";
import { lerPreco, lerEntradaProduto, lerEntradaCategoria } from "./formulario";

/**
 * Tradução do formulário para as formas que a validação entende.
 *
 * O caso que justifica este arquivo existir: no Brasil se digita `149,90`, e
 * `Number("149,90")` é `NaN`. Sem tratar a vírgula, todo preço que a dona
 * digitar do jeito natural seria recusado como "preço inválido" — e ela não
 * teria como adivinhar que o problema era a vírgula.
 *
 * `FormData` é padrão do runtime, então estes casos usam o objeto de verdade,
 * sem simulação.
 */

function formulario(campos: Record<string, string | string[]>): FormData {
  const fd = new FormData();
  for (const [chave, valor] of Object.entries(campos)) {
    if (Array.isArray(valor)) valor.forEach((v) => fd.append(chave, v));
    else fd.set(chave, valor);
  }
  return fd;
}

describe("lerPreco", () => {
  it("aceita a vírgula decimal brasileira", () => {
    expect(lerPreco("149,90")).toBe(149.9);
  });

  it("aceita ponto decimal, para quem digita do jeito do teclado numérico", () => {
    expect(lerPreco("149.90")).toBe(149.9);
  });

  it("entende ponto de milhar junto com vírgula decimal", () => {
    expect(lerPreco("1.234,56")).toBe(1234.56);
  });

  it("ignora o símbolo da moeda e espaços", () => {
    expect(lerPreco("R$ 89,90")).toBe(89.9);
    expect(lerPreco("  45,00  ")).toBe(45);
  });

  it("devolve indefinido para campo vazio", () => {
    // Vazio é ausência, não zero: o preço promocional em branco significa
    // "não tem", e zero significaria "de graça".
    expect(lerPreco("")).toBeUndefined();
    expect(lerPreco("   ")).toBeUndefined();
    expect(lerPreco(null)).toBeUndefined();
  });

  it("devolve NaN para texto que não é número", () => {
    // NaN em vez de indefinido: quem digitou "abc" cometeu um erro, e a
    // validação precisa acusar em vez de tratar como campo não preenchido.
    expect(lerPreco("abc")).toBeNaN();
  });
});

describe("lerEntradaProduto", () => {
  const base = {
    nome: "Sérum Facial Noturno",
    descricao: "Com ativos de uso noturno.",
    categoriaId: "cat-1",
    marcaId: "brd-1",
    preco: "149,90",
    status: "draft",
  };

  it("lê os campos e converte o preço", () => {
    const entrada = lerEntradaProduto(formulario(base));
    expect(entrada.nome).toBe("Sérum Facial Noturno");
    expect(entrada.preco).toBe(149.9);
    expect(entrada.status).toBe("draft");
  });

  it("gera o slug a partir do nome quando o campo vem vazio", () => {
    const entrada = lerEntradaProduto(formulario(base));
    expect(entrada.slug).toBe("serum-facial-noturno");
  });

  it("respeita o slug informado, quando alguém o edita de propósito", () => {
    const entrada = lerEntradaProduto(formulario({ ...base, slug: "outro-endereco" }));
    expect(entrada.slug).toBe("outro-endereco");
  });

  it("normaliza o slug informado, em vez de confiar no que foi digitado", () => {
    // Sem isto, digitar "Meu Produto" no campo de endereço geraria uma URL
    // com espaço e maiúscula.
    const entrada = lerEntradaProduto(formulario({ ...base, slug: "Meu Endereço" }));
    expect(entrada.slug).toBe("meu-endereco");
  });

  it("trata a caixa de promoção ausente como desligada", () => {
    // Caixa de seleção desmarcada simplesmente NÃO é enviada pelo navegador.
    // Ler o campo sem tratar a ausência daria `undefined`, que não é `false`.
    const entrada = lerEntradaProduto(formulario(base));
    expect(entrada.promocaoAtiva).toBe(false);
  });

  it("trata a caixa marcada como ligada", () => {
    const entrada = lerEntradaProduto(
      formulario({ ...base, promocaoAtiva: "on", precoPromocional: "99,90" }),
    );
    expect(entrada.promocaoAtiva).toBe(true);
    expect(entrada.precoPromocional).toBe(99.9);
  });

  it("monta as imagens na ordem em que vieram", () => {
    const entrada = lerEntradaProduto(
      formulario({
        ...base,
        imagemUrl: ["https://a.com/1.jpg", "https://a.com/2.jpg"],
        imagemAlt: ["Primeira", "Segunda"],
      }),
    );
    expect(entrada.imagens).toEqual([
      { url: "https://a.com/1.jpg", altText: "Primeira" },
      { url: "https://a.com/2.jpg", altText: "Segunda" },
    ]);
  });

  it("descarta linha de imagem totalmente em branco", () => {
    // O formulário mantém uma linha vazia no fim para facilitar acrescentar.
    // Enviá-la como imagem faria a validação acusar erro numa linha que a dona
    // nem preencheu.
    const entrada = lerEntradaProduto(
      formulario({
        ...base,
        imagemUrl: ["https://a.com/1.jpg", "", ""],
        imagemAlt: ["Primeira", "", ""],
      }),
    );
    expect(entrada.imagens).toHaveLength(1);
  });

  it("mantém linha com URL preenchida e texto alternativo faltando", () => {
    // Esta NÃO pode ser descartada: é justamente o erro que a validação existe
    // para apontar.
    const entrada = lerEntradaProduto(
      formulario({
        ...base,
        imagemUrl: ["https://a.com/1.jpg", "https://a.com/2.jpg"],
        imagemAlt: ["Primeira", ""],
      }),
    );
    expect(entrada.imagens).toHaveLength(2);
    expect(entrada.imagens[1]!.altText).toBe("");
  });

  it("descarta espaço em volta dos textos", () => {
    const entrada = lerEntradaProduto(formulario({ ...base, nome: "  Base Líquida  " }));
    expect(entrada.nome).toBe("Base Líquida");
  });
});

describe("lerEntradaCategoria", () => {
  it("lê nome e gera o slug", () => {
    const entrada = lerEntradaCategoria(formulario({ nome: "Cuidados com o Cabelo" }));
    expect(entrada.nome).toBe("Cuidados com o Cabelo");
    expect(entrada.slug).toBe("cuidados-com-o-cabelo");
  });

  it("carrega o id quando está editando", () => {
    const entrada = lerEntradaCategoria(formulario({ id: "cat-9", nome: "Cabelos" }));
    expect(entrada.id).toBe("cat-9");
  });

  it("trata ícone vazio como ausente", () => {
    // A opção "sem ícone" do seletor manda string vazia. Passá-la adiante
    // faria a validação recusar "" como ícone inexistente.
    const entrada = lerEntradaCategoria(formulario({ nome: "Cabelos", iconKey: "" }));
    expect(entrada.iconKey).toBeUndefined();
  });
});
