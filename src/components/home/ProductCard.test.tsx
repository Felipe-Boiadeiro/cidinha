import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProductCard } from "./ProductCard";
import type { ProductListItem } from "@/modules/catalog/types";

/**
 * Card de produto — o caso SEM FOTO.
 *
 * A loja abriu com um catálogo real cujos produtos ainda não foram
 * fotografados. A alternativa seria pendurar foto de banco de imagens num
 * produto de marca real — exatamente o erro que este projeto já corrigiu uma
 * vez, quando cinco fotos exibiam marcas de terceiros em produtos anunciados
 * como de outra marca.
 *
 * Então a foto passa a ser OPCIONAL, e a ausência é dita na tela em vez de
 * virar imagem quebrada. Estes casos travam esse comportamento.
 */

function produto(sobrescrever: Partial<ProductListItem> = {}): ProductListItem {
  return {
    id: "p1",
    slug: "kaiak-urbe",
    name: "Kaiak Urbe",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 189.9,
    variantLabel: "100 ml",
    inStock: true,
    ...sobrescrever,
  };
}

describe("ProductCard sem foto", () => {
  it("renderiza o produto mesmo sem imagem", () => {
    // O produto continua vendável: nome, preço e link precisam estar lá.
    render(<ProductCard product={produto()} />);

    expect(screen.getByText("Kaiak Urbe")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /kaiak urbe/i })).toBeInTheDocument();
  });

  it("não renderiza nenhuma imagem quando não há foto", () => {
    // Uma `<img>` com src vazio dispara requisição para a própria página e
    // aparece como ícone de imagem quebrada.
    const { container } = render(<ProductCard product={produto()} />);
    expect(container.querySelector("img")).toBeNull();
  });

  it("diz na tela que a foto ainda não foi tirada", () => {
    render(<ProductCard product={produto()} />);
    expect(screen.getByText(/foto em breve/i)).toBeInTheDocument();
  });

  it("o aviso de foto ausente é decorativo para o leitor de tela", () => {
    // Quem usa leitor de tela já ouve o nome do produto no link. Anunciar
    // "foto em breve" a cada card de uma grade de vinte produtos seria ruído.
    render(<ProductCard product={produto()} />);
    const aviso = screen.getByText(/foto em breve/i);
    expect(aviso.closest("[aria-hidden='true']")).not.toBeNull();
  });
});

describe("ProductCard com foto", () => {
  const comFoto = produto({
    image: { url: "https://exemplo.com/kaiak.jpg", altText: "Frasco do Kaiak Urbe" },
  });

  it("renderiza a imagem quando ela existe", () => {
    const { container } = render(<ProductCard product={comFoto} />);
    const img = container.querySelector("img");

    expect(img).not.toBeNull();
    expect(img?.getAttribute("alt")).toBe("Frasco do Kaiak Urbe");
  });

  it("não mostra o aviso de foto ausente", () => {
    render(<ProductCard product={comFoto} />);
    expect(screen.queryByText(/foto em breve/i)).toBeNull();
  });
});
