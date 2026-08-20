import { describe, it, expect } from "vitest";
import { resumirAvaliacoes } from "./summary";
import type { Review } from "./types";

function make(over: Partial<Review> = {}): Review {
  return {
    id: "r1",
    productSlug: "produto-x",
    authorName: "Cliente",
    rating: 5,
    createdAt: "2026-08-01",
    status: "approved",
    ...over,
  };
}

describe("resumirAvaliacoes", () => {
  it("devolve null quando não há nenhuma avaliação", () => {
    // Ausência de nota não é nota zero: devolver { media: 0 } deixaria a
    // interface exibir "0,0 de 5" para quem nunca foi avaliado.
    expect(resumirAvaliacoes([])).toBeNull();
  });

  it("devolve null quando nenhuma avaliação está aprovada", () => {
    expect(
      resumirAvaliacoes([
        make({ id: "a", status: "pending" }),
        make({ id: "b", status: "rejected" }),
      ]),
    ).toBeNull();
  });

  it("ignora pendentes e rejeitadas na média e na contagem", () => {
    const resumo = resumirAvaliacoes([
      make({ id: "a", rating: 5 }),
      make({ id: "b", rating: 3 }),
      make({ id: "c", rating: 1, status: "pending" }),
      make({ id: "d", rating: 1, status: "rejected" }),
    ]);
    expect(resumo).not.toBeNull();
    expect(resumo!.total).toBe(2);
    expect(resumo!.media).toBeCloseTo(4, 5);
  });

  it("monta a distribuição com todas as cinco faixas, inclusive as vazias", () => {
    // A barra de 2 estrelas precisa existir mostrando zero — omiti-la faria o
    // gráfico mentir sobre a forma da distribuição.
    const resumo = resumirAvaliacoes([
      make({ id: "a", rating: 5 }),
      make({ id: "b", rating: 5 }),
      make({ id: "c", rating: 3 }),
    ]);
    expect(resumo!.distribuicao).toEqual({ 1: 0, 2: 0, 3: 1, 4: 0, 5: 2 });
  });

  it("a distribuição soma exatamente o total", () => {
    const reviews = ([5, 4, 4, 3, 1] as const).map((rating, i) =>
      make({ id: `r${i}`, rating }),
    );
    const resumo = resumirAvaliacoes(reviews)!;
    const soma = Object.values(resumo.distribuicao).reduce((a, b) => a + b, 0);
    expect(soma).toBe(resumo.total);
  });
});
