import { cn } from "@/lib/cn";

/**
 * Blocos de carregamento.
 *
 * O esqueleto imita a FORMA do conteúdo que vai chegar — mesma proporção de
 * imagem, mesma altura de linha, mesmo número de colunas. Um spinner genérico
 * no lugar disso provocaria salto de layout quando o conteúdo real entrasse,
 * justamente o CLS que a auditoria de performance mediu em 0.000.
 *
 * `aria-hidden` porque o estado de carregamento é anunciado uma vez pelo
 * contêiner (`aria-busy`), não por cada retângulo cinza.
 */

export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block animate-pulse rounded-sm bg-surface-sunken",
        className,
      )}
    />
  );
}

/** Esqueleto de um card de produto, na mesma estrutura do ProductCard. */
export function ProductCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="flex h-full w-full flex-col overflow-hidden rounded-lg border border-border bg-surface-raised"
    >
      <Skeleton className="aspect-square shrink-0 rounded-none" />
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Skeleton className="h-2.5 w-16" />
        <Skeleton className="mt-3 h-4 w-4/5" />
        <Skeleton className="mt-2 h-3 w-1/2" />
        <Skeleton className="mt-3 h-3 w-24" />
        <div className="mt-auto pt-4">
          <Skeleton className="h-6 w-28" />
          <Skeleton className="mt-2 h-3 w-36" />
        </div>
        <Skeleton className="mt-4 h-12 w-full" />
      </div>
    </article>
  );
}

/** Grade de esqueletos, com a mesma quebra de colunas do ProductGrid. */
export function ProductGridSkeleton({ quantidade = 8 }: { quantidade?: number }) {
  return (
    <ul
      aria-busy="true"
      aria-label="Carregando produtos"
      className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: quantidade }, (_, i) => (
        <li key={i} className="flex">
          <ProductCardSkeleton />
        </li>
      ))}
    </ul>
  );
}
