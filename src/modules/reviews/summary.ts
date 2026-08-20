import type { AvaliacaoResumo, DistribuicaoPorNota, Review } from "./types";

/**
 * Resume um conjunto de avaliações — única fonte da média, da contagem e da
 * distribuição exibidas no site.
 *
 * Devolve `null` quando não há avaliação aprovada, em vez de um resumo zerado.
 * A diferença importa: `{ media: 0 }` faria a interface anunciar "0,0 de 5"
 * para um produto que simplesmente ainda não foi avaliado.
 */
export function resumirAvaliacoes(reviews: Review[]): AvaliacaoResumo | null {
  const aprovadas = reviews.filter((r) => r.status === "approved");
  if (aprovadas.length === 0) return null;

  const distribuicao: DistribuicaoPorNota = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let soma = 0;

  for (const avaliacao of aprovadas) {
    distribuicao[avaliacao.rating] += 1;
    soma += avaliacao.rating;
  }

  return {
    media: soma / aprovadas.length,
    total: aprovadas.length,
    distribuicao,
  };
}
