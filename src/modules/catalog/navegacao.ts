import type { Category, ProductListItem } from "./types";

/**
 * Categorias que a VITRINE deve oferecer.
 *
 * Só entram as que têm ao menos um produto. Categoria vazia no menu é caminho
 * que termina em nada: quem clica chega numa página que responde 200 e diz
 * "nenhum produto", e a loja parece quebrada.
 *
 * O PAINEL continua vendo todas — lá a categoria vazia é informação útil, e é
 * inclusive o que sinaliza que falta cadastrar produto nela.
 *
 * Função pura, sem acesso a dados, pelo mesmo motivo de `query.ts`: a regra
 * fica testável sem DOM e sem banco, e vale igual quando a origem virar
 * Postgres.
 */
export function categoriasComProduto(
  categorias: Category[],
  produtos: ProductListItem[],
): Category[] {
  const emUso = new Set(produtos.map((p) => p.categorySlug));
  // `filter` preserva a ordem do cadastro, que é curadoria — não alfabética.
  return categorias.filter((c) => emUso.has(c.slug));
}
