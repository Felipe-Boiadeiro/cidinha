import { describe, it, expect } from "vitest";
import { getReviewsByProduct, getReviewSummary } from "./data";

describe("camada de dados de avaliações", () => {
  it("a loja ainda não tem nenhuma avaliação", async () => {
    // Trava a decisão registrada em reviews-seed.ts: enquanto a loja não
    // receber avaliação real, o seed permanece vazio. Se alguém inventar
    // avaliações fictícias, este teste quebra e obriga a discutir.
    await expect(
      getReviewsByProduct("deo-parfum-essencia-ambar"),
    ).resolves.toEqual([]);
  });

  it("produto sem avaliação não tem resumo", async () => {
    await expect(
      getReviewSummary("deo-parfum-essencia-ambar"),
    ).resolves.toBeNull();
  });

  it("produto inexistente devolve lista vazia, não erro", async () => {
    await expect(getReviewsByProduct("nao-existe")).resolves.toEqual([]);
  });
});
