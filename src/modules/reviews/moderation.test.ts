import { describe, it, expect } from "vitest";
import { filaDeModeracao } from "./moderation";
import type { Review } from "./types";

/**
 * Fila de moderação.
 *
 * O campo `status` existe no schema e no seed desde o começo, mas nunca teve
 * tela. Estes casos definem a regra da fila antes de existir interface, para
 * a ordem não ser decidida por acidente de renderização.
 */

function avaliacao(over: Partial<Review> = {}): Review {
  return {
    id: "r1",
    productSlug: "deo-parfum-essencia-ambar",
    authorName: "Marina",
    rating: 5,
    createdAt: "2026-08-01",
    status: "pending",
    ...over,
  };
}

describe("filaDeModeracao", () => {
  it("separa as avaliações por status", () => {
    const r = filaDeModeracao([
      avaliacao({ id: "a", status: "pending" }),
      avaliacao({ id: "b", status: "approved" }),
      avaliacao({ id: "c", status: "rejected" }),
    ]);

    expect(r.pendentes.map((x) => x.id)).toEqual(["a"]);
    expect(r.aprovadas.map((x) => x.id)).toEqual(["b"]);
    expect(r.rejeitadas.map((x) => x.id)).toEqual(["c"]);
    expect(r.total).toBe(3);
  });

  it("atende as pendentes da mais antiga para a mais nova", () => {
    // É fila, não pilha: quem esperou mais tempo por uma resposta vem
    // primeiro. Ordenar ao contrário deixaria a avaliação mais antiga no fim
    // para sempre, à medida que novas chegassem.
    const r = filaDeModeracao([
      avaliacao({ id: "nova", createdAt: "2026-08-20" }),
      avaliacao({ id: "antiga", createdAt: "2026-08-01" }),
      avaliacao({ id: "meio", createdAt: "2026-08-10" }),
    ]);

    expect(r.pendentes.map((x) => x.id)).toEqual(["antiga", "meio", "nova"]);
  });

  it("mostra as já decididas da mais recente para a mais antiga", () => {
    // O histórico serve para conferir o que foi decidido há pouco, então a
    // ordem é a inversa da fila.
    const r = filaDeModeracao([
      avaliacao({ id: "antiga", status: "approved", createdAt: "2026-08-01" }),
      avaliacao({ id: "nova", status: "approved", createdAt: "2026-08-20" }),
    ]);

    expect(r.aprovadas.map((x) => x.id)).toEqual(["nova", "antiga"]);
  });

  it("sem avaliação nenhuma, devolve filas vazias em vez de lançar", () => {
    const r = filaDeModeracao([]);

    expect(r.pendentes).toEqual([]);
    expect(r.aprovadas).toEqual([]);
    expect(r.rejeitadas).toEqual([]);
    expect(r.total).toBe(0);
  });

  it("não perde avaliação: as três filas somam o total", () => {
    const entrada = [
      avaliacao({ id: "a", status: "pending" }),
      avaliacao({ id: "b", status: "pending" }),
      avaliacao({ id: "c", status: "approved" }),
      avaliacao({ id: "d", status: "rejected" }),
    ];
    const r = filaDeModeracao(entrada);

    const somadas =
      r.pendentes.length + r.aprovadas.length + r.rejeitadas.length;
    expect(somadas).toBe(entrada.length);
  });
});
