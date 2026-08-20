import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProductGridSkeleton, ProductCardSkeleton, Skeleton } from "./Skeleton";

/**
 * Testes do esqueleto de carregamento.
 *
 * Não testo o TEMPO em que ele aparece: o Next faz prefetch dos links
 * visíveis, então numa navegação normal o payload já está em cache e o
 * estado de carregamento nem chega a pintar. Um teste E2E baseado nisso
 * seria instável por natureza.
 *
 * O que importa e é estável: o esqueleto anuncia o carregamento a leitores
 * de tela, e reproduz a forma da grade real — que é o que impede o salto de
 * layout quando o conteúdo entra.
 */

describe("ProductGridSkeleton", () => {
  it("anuncia o carregamento a leitores de tela", () => {
    render(<ProductGridSkeleton />);
    const grade = screen.getByLabelText("Carregando produtos");
    expect(grade).toHaveAttribute("aria-busy", "true");
  });

  it("usa a mesma quebra de colunas do ProductGrid real", () => {
    const { container } = render(<ProductGridSkeleton />);
    const grade = container.querySelector("ul")!;
    // Mesmas classes do ProductGrid: 2 colunas no mobile, 3 no lg, 4 no xl.
    expect(grade.className).toContain("grid-cols-2");
    expect(grade.className).toContain("lg:grid-cols-3");
    expect(grade.className).toContain("xl:grid-cols-4");
  });

  it("renderiza a quantidade pedida de cards", () => {
    const { container } = render(<ProductGridSkeleton quantidade={12} />);
    expect(container.querySelectorAll("article")).toHaveLength(12);
  });
});

describe("ProductCardSkeleton", () => {
  it("mantém a proporção quadrada da imagem, que é o que evita o salto", () => {
    const { container } = render(<ProductCardSkeleton />);
    const imagem = container.querySelector(".aspect-square");
    expect(imagem).not.toBeNull();
  });

  it("fica fora da árvore de acessibilidade", () => {
    const { container } = render(<ProductCardSkeleton />);
    // O card em si é decorativo: quem anuncia o estado é o contêiner da grade.
    expect(container.querySelector("article")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});

describe("Skeleton", () => {
  it("é decorativo e aceita classe de dimensão", () => {
    const { container } = render(<Skeleton className="h-4 w-32" />);
    const bloco = container.firstElementChild!;
    expect(bloco).toHaveAttribute("aria-hidden", "true");
    expect(bloco.className).toContain("h-4");
    expect(bloco.className).toContain("animate-pulse");
  });
});
