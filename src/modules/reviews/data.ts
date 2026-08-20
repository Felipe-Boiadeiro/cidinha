import type { AvaliacaoResumo, Review } from "./types";
import { resumirAvaliacoes } from "./summary";
import { reviews } from "./reviews-seed";

/**
 * CAMADA DE DADOS DE AVALIAÇÕES — FASE 1
 *
 * Na Fase 2 o CORPO destas funções passa a consultar Postgres via Prisma; as
 * ASSINATURAS não mudam, então a página de produto não é reescrita. Mesma
 * regra já aplicada em `catalog/data.ts`.
 */

/** Avaliações aprovadas de um produto, das mais recentes para as mais antigas. */
export async function getReviewsByProduct(slug: string): Promise<Review[]> {
  return reviews
    .filter((r) => r.productSlug === slug && r.status === "approved")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Média, contagem e distribuição de um produto — `null` se nunca avaliado. */
export async function getReviewSummary(
  slug: string,
): Promise<AvaliacaoResumo | null> {
  return resumirAvaliacoes(reviews.filter((r) => r.productSlug === slug));
}
