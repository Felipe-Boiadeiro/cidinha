"use client";

import { ProductGrid } from "@/components/home/ProductGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFavorites } from "@/modules/favorites/store";
import type { ProductListItem } from "@/modules/catalog/types";

/**
 * Lista de favoritos.
 *
 * Client Component porque os favoritos vivem no `localStorage` do visitante
 * (não há conta ainda). Recebe o catálogo já resolvido pelo servidor e só
 * faz o recorte — assim a página continua sendo renderizada no servidor e
 * apenas este pedaço hidrata.
 */
export function FavoritesList({ products }: { products: ProductListItem[] }) {
  const { ids, count } = useFavorites();

  // Preserva a ordem em que a pessoa favoritou, não a ordem do catálogo.
  const favorites = ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is ProductListItem => Boolean(p));

  if (count === 0) {
    return (
      <EmptyState
        icon="heart"
        title="Você ainda não salvou nada"
        description="Toque no coração de um produto para guardá-lo aqui e decidir depois, sem pressa."
        action={{ label: "Explorar o catálogo", href: "/catalogo" }}
      />
    );
  }

  return (
    <>
      <p className="mb-6 text-sm text-ink-muted" aria-live="polite">
        <strong className="font-semibold text-ink">{count}</strong>{" "}
        {count === 1 ? "produto salvo" : "produtos salvos"}
      </p>
      <ProductGrid products={favorites} priorityCount={4} titleAs="h2" />
    </>
  );
}
