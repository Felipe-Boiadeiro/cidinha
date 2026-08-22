import { describe, it, expect } from "vitest";
import { filtrarProdutosDoPainel } from "./filtro-produtos";
import type { ProdutoDoPainel } from "@/modules/catalog/repository/write-contract";

/**
 * Busca e filtros da listagem do painel.
 *
 * Diferente da busca da loja em um ponto que importa: aqui a busca VAZIA
 * devolve tudo. Na loja, termo vazio devolve lista vazia — quem não digitou
 * nada não pediu resultado nenhum. No painel é o contrário: a tela abre sem
 * busca e precisa mostrar o catálogo inteiro.
 */

function produto(sobrescrever: Partial<ProdutoDoPainel> = {}): ProdutoDoPainel {
  return {
    id: "p1",
    slug: "serum-facial-noturno",
    nome: "Sérum Facial Noturno",
    status: "active",
    categoriaId: "cat-1",
    categoriaNome: "Skincare",
    marcaNome: "Natura",
    preco: 149.9,
    promocaoAtiva: false,
    emEstoque: true,
    ...sobrescrever,
  };
}

const nomes = (lista: ProdutoDoPainel[]) => lista.map((p) => p.nome);

describe("filtrarProdutosDoPainel — busca", () => {
  const catalogo = [
    produto({ id: "1", nome: "Sérum Facial Noturno", marcaNome: "Natura" }),
    produto({ id: "2", nome: "Base Líquida", marcaNome: "Vult" }),
    produto({ id: "3", nome: "Óleo Corporal", marcaNome: "Natura" }),
  ];

  it("devolve tudo quando a busca está vazia", () => {
    expect(filtrarProdutosDoPainel(catalogo, {})).toHaveLength(3);
    expect(filtrarProdutosDoPainel(catalogo, { busca: "   " })).toHaveLength(3);
  });

  it("encontra ignorando acento", () => {
    // A dona vai digitar "serum", sem acento, porque é mais rápido.
    expect(nomes(filtrarProdutosDoPainel(catalogo, { busca: "serum" }))).toEqual([
      "Sérum Facial Noturno",
    ]);
  });

  it("encontra ignorando maiúscula e minúscula", () => {
    expect(nomes(filtrarProdutosDoPainel(catalogo, { busca: "BASE" }))).toEqual([
      "Base Líquida",
    ]);
  });

  it("encontra pela marca", () => {
    expect(filtrarProdutosDoPainel(catalogo, { busca: "natura" })).toHaveLength(2);
  });

  it("encontra por pedaço do nome", () => {
    expect(nomes(filtrarProdutosDoPainel(catalogo, { busca: "corpor" }))).toEqual([
      "Óleo Corporal",
    ]);
  });

  it("devolve lista vazia quando nada casa", () => {
    expect(filtrarProdutosDoPainel(catalogo, { busca: "zzzz" })).toEqual([]);
  });

  it("preserva a ordem recebida", () => {
    // A listagem chega do mais recente para o mais antigo. Filtrar não pode
    // reordenar, senão o produto recém-criado deixa de aparecer no topo.
    expect(nomes(filtrarProdutosDoPainel(catalogo, { busca: "a" }))).toEqual(
      nomes(catalogo.filter((p) => /a/i.test(p.nome + p.marcaNome))),
    );
  });
});

describe("filtrarProdutosDoPainel — filtros", () => {
  const catalogo = [
    produto({ id: "1", nome: "Publicado", status: "active", categoriaId: "cat-1" }),
    produto({ id: "2", nome: "Rascunho", status: "draft", categoriaId: "cat-1" }),
    produto({ id: "3", nome: "Arquivado", status: "archived", categoriaId: "cat-2" }),
  ];

  it("filtra por situação", () => {
    expect(nomes(filtrarProdutosDoPainel(catalogo, { status: "draft" }))).toEqual([
      "Rascunho",
    ]);
  });

  it("filtra por categoria", () => {
    expect(filtrarProdutosDoPainel(catalogo, { categoriaId: "cat-1" })).toHaveLength(2);
  });

  it("combina os filtros com E, não com OU", () => {
    // Categoria 1 tem dois produtos; só um é rascunho.
    const resultado = filtrarProdutosDoPainel(catalogo, {
      categoriaId: "cat-1",
      status: "draft",
    });
    expect(nomes(resultado)).toEqual(["Rascunho"]);
  });

  it("combina filtro com busca", () => {
    const resultado = filtrarProdutosDoPainel(catalogo, {
      status: "active",
      busca: "publicado",
    });
    expect(nomes(resultado)).toEqual(["Publicado"]);
  });

  it("filtra por estoque", () => {
    const comEstoque = [
      produto({ id: "1", nome: "Tem", emEstoque: true }),
      produto({ id: "2", nome: "Esgotado", emEstoque: false }),
    ];
    expect(nomes(filtrarProdutosDoPainel(comEstoque, { estoque: "sem" }))).toEqual([
      "Esgotado",
    ]);
  });

  it("ignora filtro vazio, em vez de tratá-lo como valor a casar", () => {
    // O seletor manda string vazia na opção "todas". Tratá-la como valor faria
    // a lista aparecer sempre vazia.
    expect(filtrarProdutosDoPainel(catalogo, { categoriaId: "", status: "" })).toHaveLength(3);
  });
});
