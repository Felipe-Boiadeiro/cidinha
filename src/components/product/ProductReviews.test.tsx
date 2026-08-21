import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProductReviews } from "./ProductReviews";
import type { AvaliacaoResumo, Review } from "@/modules/reviews/types";

const avaliacao: Review = {
  id: "r1",
  productSlug: "x",
  authorName: "Marina",
  rating: 5,
  comment: "Fixação ótima, durou o dia todo.",
  createdAt: "2026-08-10",
  status: "approved",
};

const resumoCheio: AvaliacaoResumo = {
  media: 5,
  total: 1,
  distribuicao: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 },
};

/** Texto visível do bloco, com espaços colapsados — atravessa os elementos. */
function textoNormalizado(container: HTMLElement): string {
  return (container.textContent ?? "").replace(/\s+/g, " ");
}

describe("ProductReviews", () => {
  it("sem avaliação, diz isso e não exibe nota nenhuma", () => {
    render(<ProductReviews reviews={[]} resumo={null} />);
    expect(screen.getByText(/ainda não recebeu avaliações/i)).toBeInTheDocument();
    // O erro que este caso previne: renderizar "0,0 de 5" para quem nunca foi
    // avaliado.
    expect(screen.queryByText(/0,0/)).not.toBeInTheDocument();
  });

  it("sem avaliação, não oferece botão que não leva a lugar nenhum", () => {
    render(<ProductReviews reviews={[]} resumo={null} />);
    expect(
      screen.queryByRole("button", { name: /avaliar/i }),
    ).not.toBeInTheDocument();
  });

  it("com avaliações, mostra média, total e o comentário", () => {
    const { container } = render(
      <ProductReviews reviews={[avaliacao]} resumo={resumoCheio} />,
    );

    // O numeral grande é DECORATIVO: quem anuncia a nota é o Rating, que
    // escreve "Avaliação: 5,0 de 5". Sem o aria-hidden, quem usa leitor de
    // tela ouviria a nota duas vezes seguidas.
    const numeralGrande = container.querySelector(".num-forte");
    expect(numeralGrande).toHaveTextContent("5,0");
    expect(numeralGrande).toHaveAttribute("aria-hidden", "true");

    // A nota chega a quem não enxerga por texto real, não pelo numeral.
    expect(textoNormalizado(container)).toContain("Avaliação: 5,0 de 5");

    expect(textoNormalizado(container)).toMatch(/1 avaliação/);
    expect(screen.getByText(/fixação ótima/i)).toBeInTheDocument();
    expect(screen.getByText("Marina")).toBeInTheDocument();
  });

  it("a distribuição comunica o número, não só o comprimento da barra", () => {
    // WCAG 1.4.1: informação não pode depender só de forma ou cor.
    //
    // O rótulo é montado por dois nós — o algarismo em Manrope e a palavra na
    // fonte de corpo —, então a busca precisa olhar o texto já concatenado.
    // Procurar por nó exato daria falso negativo com o conteúdo correto na tela.
    const { container } = render(
      <ProductReviews reviews={[avaliacao]} resumo={resumoCheio} />,
    );
    expect(textoNormalizado(container)).toMatch(/5 estrelas/i);
  });
});
