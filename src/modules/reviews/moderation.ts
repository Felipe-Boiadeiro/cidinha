import type { Review } from "./types";

export interface FilaDeModeracao {
  /** Aguardando decisão — o que exige ação. */
  pendentes: Review[];
  aprovadas: Review[];
  rejeitadas: Review[];
  total: number;
}

/**
 * Organiza as avaliações para a tela de moderação.
 *
 * Função pura, sem React e sem acesso a dados — mesma escolha de `query.ts` e
 * `navegacao.ts`: a regra fica testável sem DOM e sem banco, e vale igual
 * quando a origem virar Postgres.
 *
 * ORDEM DAS PENDENTES: da mais antiga para a mais nova, porque é fila e não
 * pilha. Quem escreveu primeiro espera resposta há mais tempo; ordenar ao
 * contrário deixaria a avaliação mais antiga no fim para sempre, à medida que
 * novas fossem chegando.
 *
 * ORDEM DAS DECIDIDAS: a inversa. O histórico serve para conferir o que foi
 * decidido há pouco, não para reler o que já foi resolvido meses atrás.
 */
export function filaDeModeracao(avaliacoes: Review[]): FilaDeModeracao {
  const maisAntigaPrimeiro = (a: Review, b: Review) =>
    a.createdAt.localeCompare(b.createdAt);
  const maisRecentePrimeiro = (a: Review, b: Review) =>
    b.createdAt.localeCompare(a.createdAt);

  return {
    pendentes: avaliacoes
      .filter((r) => r.status === "pending")
      .sort(maisAntigaPrimeiro),
    aprovadas: avaliacoes
      .filter((r) => r.status === "approved")
      .sort(maisRecentePrimeiro),
    rejeitadas: avaliacoes
      .filter((r) => r.status === "rejected")
      .sort(maisRecentePrimeiro),
    total: avaliacoes.length,
  };
}
