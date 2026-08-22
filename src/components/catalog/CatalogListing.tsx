import { ProductGrid } from "@/components/home/ProductGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { CatalogToolbar } from "./CatalogToolbar";
import { ProductFilters } from "./ProductFilters";
import { Pagination } from "./Pagination";
import { applyCatalogQuery, type SortKey } from "@/modules/catalog/query";
import { priceRangeToBounds } from "@/modules/catalog/filters";
import type { Brand, Category, ProductListItem } from "@/modules/catalog/types";

/**
 * Listagem de produtos com filtros, ordenação e páginação.
 *
 * Usada por catálogo, categoria, marca e promoções — as quatro têm a mesma
 * mecânica e só mudam a origem dos produtos e o caminho base da URL.
 * Centralizar aqui evita repetir a leitura de searchParams em cada página
 * (regra 3 da Constitution).
 *
 * Server Component: a consulta roda no servidor e o HTML já chega filtrado,
 * o que mantém a listagem indexável (RNF03).
 */

export interface CatalogSearchParams {
  sort?: string;
  page?: string;
  marca?: string | string[];
  categoria?: string | string[];
  preco?: string;
  disponivel?: string;
}

// "avaliacao" está fora enquanto a loja não tiver avaliação (ver SORT_OPTIONS):
// assim uma URL antiga com ?sort=avaliacao cai no padrão, em vez de tentar
// selecionar uma opção que não existe mais no <select>.
const VALID_SORTS: SortKey[] = [
  "relevancia",
  "menor-preco",
  "maior-preco",
  "novidades",
];

function toArray(value: string | string[] | undefined): string[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export function CatalogListing({
  products,
  brands,
  categories,
  basePath,
  searchParams,
  hideCategories,
  emptyAction,
}: {
  products: ProductListItem[];
  brands: Brand[];
  categories: Category[];
  basePath: string;
  searchParams: CatalogSearchParams;
  hideCategories?: boolean;
  emptyAction?: { label: string; href: string };
}) {
  const sort: SortKey = VALID_SORTS.includes(searchParams.sort as SortKey)
    ? (searchParams.sort as SortKey)
    : "relevancia";

  const page = Math.max(1, Number(searchParams.page) || 1);
  const { minPrice, maxPrice } = priceRangeToBounds(searchParams.preco);

  const result = applyCatalogQuery(products, {
    sort,
    page,
    filters: {
      brands: toArray(searchParams.marca),
      categories: toArray(searchParams.categoria),
      minPrice,
      maxPrice,
      onlyInStock: searchParams.disponivel === "1",
    },
  });

  // Parâmetros repassados aos links de páginação, para o filtro não sumir
  // ao trocar de página.
  const paginationParams: Record<string, string | undefined> = {
    sort: sort === "relevancia" ? undefined : sort,
    preco: searchParams.preco,
    disponivel: searchParams.disponivel,
  };
  const marcas = toArray(searchParams.marca);
  if (marcas.length === 1) paginationParams.marca = marcas[0];
  const cats = toArray(searchParams.categoria);
  if (cats.length === 1) paginationParams.categoria = cats[0];

  return (
    <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:gap-12">
      <ProductFilters
        brands={brands}
        categories={categories}
        hideCategories={hideCategories}
      />

      <div className="min-w-0 flex-1">
        <CatalogToolbar total={result.total} sort={sort} />

        <div className="mt-6">
          {result.items.length > 0 ? (
            <ProductGrid products={result.items} priorityCount={4} titleAs="h2" />
          ) : (
            <EmptyState
              icon="search"
              title="Nenhum produto com esses filtros"
              description="Tente remover algum filtro ou ampliar a faixa de preço — nossa curadoria muda com frequência."
              action={emptyAction ?? { label: "Ver todo o catálogo", href: "/catalogo" }}
            />
          )}
        </div>

        <Pagination
          page={result.page}
          totalPages={result.totalPages}
          basePath={basePath}
          params={paginationParams}
        />
      </div>
    </div>
  );
}
