import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Pagination } from "./Pagination";

describe("Pagination", () => {
  it("não renderiza nada quando só existe uma página", () => {
    const { container } = render(
      <Pagination page={1} totalPages={1} basePath="/catalogo" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("marca a página atual com aria-current", () => {
    render(<Pagination page={3} totalPages={10} basePath="/catalogo" />);
    const atual = screen.getByRole("link", { current: "page" });
    expect(atual).toHaveTextContent("3");
  });

  it("oferece links para as páginas vizinhas", () => {
    render(<Pagination page={3} totalPages={10} basePath="/catalogo" />);
    expect(screen.getByRole("link", { name: "Página 2" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Página 4" })).toBeInTheDocument();
  });

  it("esconde o link anterior na primeira página", () => {
    render(<Pagination page={1} totalPages={5} basePath="/catalogo" />);
    expect(screen.queryByRole("link", { name: /anterior/i })).toBeNull();
    expect(screen.getByRole("link", { name: /próxima/i })).toBeInTheDocument();
  });

  it("esconde o link próxima na última página", () => {
    render(<Pagination page={5} totalPages={5} basePath="/catalogo" />);
    expect(screen.getByRole("link", { name: /anterior/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /próxima/i })).toBeNull();
  });

  it("preserva os filtros já aplicados na URL", () => {
    render(
      <Pagination
        page={1}
        totalPages={3}
        basePath="/catalogo"
        params={{ marca: "natura", sort: "menor-preco" }}
      />,
    );
    const proxima = screen.getByRole("link", { name: /próxima/i });
    expect(proxima).toHaveAttribute(
      "href",
      expect.stringContaining("marca=natura"),
    );
    expect(proxima).toHaveAttribute(
      "href",
      expect.stringContaining("sort=menor-preco"),
    );
  });

  it("omite o parâmetro page na primeira página, para manter a URL limpa", () => {
    render(<Pagination page={2} totalPages={5} basePath="/catalogo" />);
    const anterior = screen.getByRole("link", { name: /anterior/i });
    expect(anterior).toHaveAttribute("href", "/catalogo");
  });
});
