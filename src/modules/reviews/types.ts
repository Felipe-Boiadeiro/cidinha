/**
 * Avaliação de produto — espelha a entidade `Review` do Domain Model.
 *
 * Na camada de seed a avaliação aponta para o produto por `slug` e carrega o
 * nome de quem escreveu, em vez das FKs `productId`/`userId`. É a mesma
 * escolha já feita em `catalog-seed.ts`: o seed não tem tabela de usuários
 * para referenciar. Na Fase 2 estes campos voltam a ser FKs.
 */
export type ReviewStatus = "pending" | "approved" | "rejected";

export interface Review {
  id: string;
  productSlug: string;
  authorName: string;
  /** Nota inteira de 1 a 5. */
  rating: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  /** Data ISO (YYYY-MM-DD). */
  createdAt: string;
  status: ReviewStatus;
}

/** Contagem de avaliações por nota — faixas sem nenhuma avaliação valem 0. */
export type DistribuicaoPorNota = Record<1 | 2 | 3 | 4 | 5, number>;

export interface AvaliacaoResumo {
  media: number;
  total: number;
  distribuicao: DistribuicaoPorNota;
}
