import type { Review } from "./types";

/**
 * AVALIAÇÕES — VAZIO POR DECISÃO, NÃO POR ESQUECIMENTO.
 *
 * A loja está abrindo e ainda não recebeu nenhuma avaliação. Preencher isto
 * com comentários inventados faria o site afirmar aos clientes dela algo que
 * não aconteceu — e um `aggregateRating` fabricado no JSON-LD é exatamente o
 * que as diretrizes de dados estruturados tratam como spam, com risco para o
 * domínio.
 *
 * O bloco de avaliações da página de produto está construído e testado para
 * os dois estados. Quando as primeiras avaliações reais chegarem, basta
 * populá-las aqui (ou, na Fase 2, no banco) que média, distribuição, estrelas
 * nos cards e dados estruturados voltam sozinhos.
 */
export const reviews: Review[] = [];
