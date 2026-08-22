import type { ProductListItem } from "./types";

/**
 * Consulta de catálogo — filtro, ordenação, páginação e busca.
 *
 * Funções puras, sem React e sem acesso a dados: recebem a lista e devolvem
 * o resultado. Isso mantém a regra de negócio testável sem DOM e evita
 * duplicá-la em cada página de listagem (regra 3 da Constitution).
 *
 * Na Fase 2 estas operações migram para o banco (WHERE/ORDER BY/LIMIT e
 * busca full-text — ADR-008). As assinaturas permanecem, então as páginas
 * não mudam.
 */

export type SortKey =
  | "relevancia"
  | "menor-preco"
  | "maior-preco"
  | "avaliacao"
  | "novidades";

/**
 * Ordenações oferecidas na interface.
 *
 * "Melhor avaliados" está fora enquanto a loja não tiver avaliação: com todos
 * empatados em nada, a opção não reordenaria coisa alguma — e um controle que
 * não faz nada é pior que um controle a menos. A ordenação por nota continua
 * implementada e testada abaixo; basta reintroduzir a entrada aqui quando as
 * primeiras avaliações chegarem.
 */
export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "relevancia", label: "Mais relevantes" },
  { value: "menor-preco", label: "Menor preço" },
  { value: "maior-preco", label: "Maior preço" },
  { value: "novidades", label: "Novidades" },
];

export interface CatalogFilters {
  brands?: string[];
  categories?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  onlyInStock?: boolean;
  onlyPromotional?: boolean;
}

export interface CatalogQuery {
  filters?: CatalogFilters;
  sort?: SortKey;
  page?: number;
  perPage?: number;
}

export interface CatalogResult {
  items: ProductListItem[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export const DEFAULT_PER_PAGE = 12;

/** Preço que vale para o cliente: promocional quando existe, senão o cheio. */
export function effectivePrice(product: ProductListItem): number {
  return product.promotionalPrice ?? product.price;
}

/**
 * Remove acentos e caixa, para busca tolerante ao que a pessoa digita.
 *
 * Exportada porque o painel busca pela mesma regra. Duas normalizacoes
 * diferentes fariam "serum" achar o produto na loja e não acha-lo no painel —
 * e ninguém associaria a causa.
 */
export function normalizarBusca(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function matchesFilters(
  product: ProductListItem,
  filters: CatalogFilters,
): boolean {
  const price = effectivePrice(product);

  if (filters.brands?.length && !filters.brands.includes(product.brandSlug)) {
    return false;
  }
  if (
    filters.categories?.length &&
    !filters.categories.includes(product.categorySlug)
  ) {
    return false;
  }
  if (filters.minPrice !== undefined && price < filters.minPrice) return false;
  if (filters.maxPrice !== undefined && price > filters.maxPrice) return false;
  if (
    filters.minRating !== undefined &&
    (product.rating?.average ?? 0) < filters.minRating
  ) {
    return false;
  }
  if (filters.onlyInStock && !product.inStock) return false;
  if (filters.onlyPromotional && product.promotionalPrice === undefined) {
    return false;
  }
  return true;
}

function compare(a: ProductListItem, b: ProductListItem, sort: SortKey): number {
  switch (sort) {
    case "menor-preco":
      return effectivePrice(a) - effectivePrice(b);
    case "maior-preco":
      return effectivePrice(b) - effectivePrice(a);
    case "avaliacao":
      return (b.rating?.average ?? 0) - (a.rating?.average ?? 0);
    case "novidades":
      // Sem campo de data no seed: badge "novo"/"lancamento" sobe primeiro.
      return novelty(b) - novelty(a);
    case "relevancia":
    default:
      return 0;
  }
}

function novelty(product: ProductListItem): number {
  if (product.badge === "novo") return 2;
  if (product.badge === "lancamento") return 1;
  return 0;
}

export function applyCatalogQuery(
  all: ProductListItem[],
  query: CatalogQuery = {},
): CatalogResult {
  const { filters, sort = "relevancia", page = 1, perPage = DEFAULT_PER_PAGE } = query;

  const filtered = filters ? all.filter((p) => matchesFilters(p, filters)) : all;

  // Cópia antes de ordenar: sort() muta o array, e a lista de entrada é
  // compartilhada entre requisições.
  const sorted =
    sort === "relevancia" ? filtered : [...filtered].sort((a, b) => compare(a, b, sort));

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const start = (page - 1) * perPage;

  return {
    items: sorted.slice(start, start + perPage),
    total,
    page,
    perPage,
    totalPages,
  };
}

/**
 * Busca textual em memória sobre nome, marca, descrição curta e categoria.
 * Fase 2 substitui pelo índice `tsvector` do Postgres (ADR-008) — os
 * atributos dinâmicos continuam fora da busca, alimentando só os filtros.
 */
export function searchProducts(
  all: ProductListItem[],
  term: string,
): ProductListItem[] {
  const needle = normalizarBusca(term);
  if (!needle) return [];

  return all.filter((product) => {
    const haystack = normalizarBusca(
      [
        product.name,
        product.brandName,
        product.shortDescription ?? "",
        product.categorySlug,
      ].join(" "),
    );
    return haystack.includes(needle);
  });
}
