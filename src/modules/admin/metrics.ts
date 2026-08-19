import type { ProductListItem } from "@/modules/catalog/types";
import { effectivePrice } from "@/modules/catalog/query";

/**
 * Métricas do painel administrativo.
 *
 * Funções puras sobre a lista de produtos, no mesmo padrão de `query.ts` —
 * testáveis sem React e sem acesso a dados.
 *
 * Na Fase 2 estas contas migram para agregações no banco (COUNT, AVG, SUM).
 * As assinaturas permanecem, então o painel não é reescrito.
 */

export interface MetricasCatalogo {
  total: number;
  semEstoque: number;
  emPromocao: number;
  /** Média do preço efetivo — o que o cliente de fato paga. */
  ticketMedio: number;
  /** Soma do preço efetivo dos itens indisponíveis: receita que não entra. */
  valorParado: number;
  marcasAtivas: number;
  categoriasAtivas: number;
  /** Média das notas, ignorando quem ainda não foi avaliado. */
  avaliacaoMedia: number;
}

export function calcularMetricas(
  produtos: ProductListItem[],
): MetricasCatalogo {
  const total = produtos.length;

  if (total === 0) {
    return {
      total: 0,
      semEstoque: 0,
      emPromocao: 0,
      ticketMedio: 0,
      valorParado: 0,
      marcasAtivas: 0,
      categoriasAtivas: 0,
      avaliacaoMedia: 0,
    };
  }

  const semEstoqueLista = produtos.filter((p) => !p.inStock);
  const somaPrecos = produtos.reduce((s, p) => s + effectivePrice(p), 0);

  // Produtos sem avaliação ficam de fora da média — incluí-los como zero
  // puxaria a nota para baixo e daria uma leitura falsa da qualidade.
  const avaliados = produtos.filter((p) => p.rating);
  const somaNotas = avaliados.reduce((s, p) => s + (p.rating?.average ?? 0), 0);

  return {
    total,
    semEstoque: semEstoqueLista.length,
    emPromocao: produtos.filter((p) => p.promotionalPrice !== undefined).length,
    ticketMedio: somaPrecos / total,
    valorParado: semEstoqueLista.reduce((s, p) => s + effectivePrice(p), 0),
    marcasAtivas: new Set(produtos.map((p) => p.brandSlug)).size,
    categoriasAtivas: new Set(produtos.map((p) => p.categorySlug)).size,
    avaliacaoMedia: avaliados.length > 0 ? somaNotas / avaliados.length : 0,
  };
}

/**
 * Produtos que exigem atenção de reposição.
 *
 * Hoje só há o sinal binário `inStock` no seed. Quando `Inventory` existir no
 * banco (Fase 2), esta função passa a considerar `quantityAvailable` contra
 * `lowStockThreshold` — por isso o nome já fala em "estoque baixo", não
 * apenas em "esgotado".
 */
export function produtosComEstoqueBaixo(
  produtos: ProductListItem[],
  limite = 10,
): ProductListItem[] {
  return produtos.filter((p) => !p.inStock).slice(0, limite);
}
