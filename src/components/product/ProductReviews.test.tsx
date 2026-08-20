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
    render(<ProductReviews reviews={[avaliacao]} resumo={resumoCheio} />);
    // A nota aparece uma vez só para quem usa leitor de tela: o numeral grande
    // é decorativo, e quem anuncia é o Rating. Se alguém remover o
    // aria-hidden do numeral, esta query encontra dois nós e o teste quebra.
    expect(
      screen.getByText("5,0", { ignore: "[aria-hidden='true'],script,style" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/1 avaliação/)).toBeInTheDocument();
    expect(screen.getByText(/fixação ótima/i)).toBeInTheDocument();
    expect(screen.getByText("Marina")).toBeInTheDocument();
  });

  it("a distribuição comunica o número, não só o comprimento da barra", () => {
    // WCAG 1.4.1: informação não pode depender só de forma ou cor.
    render(<ProductReviews reviews={[avaliacao]} resumo={resumoCheio} />);
    expect(screen.getByText(/5 estrelas/i)).toBeInTheDocument();
  });
});
