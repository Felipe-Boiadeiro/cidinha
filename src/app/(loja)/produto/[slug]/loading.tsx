import { Skeleton } from "@/components/ui/Skeleton";

/** Carregamento da página de produto: galeria à esquerda, compra à direita. */
export default function ProdutoLoading() {
  return (
    <div className="container-brand py-8 lg:py-12">
      <Skeleton className="h-3 w-56" />

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-4">
          <Skeleton className="aspect-square w-full rounded-lg" />
          <div className="flex gap-3">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="size-20" />
            ))}
          </div>
        </div>

        <div>
          <Skeleton className="h-5 w-20" />
          <Skeleton className="mt-4 h-9 w-4/5" />
          <Skeleton className="mt-3 h-3 w-40" />
          <Skeleton className="mt-5 h-4 w-48" />
          <Skeleton className="mt-8 h-11 w-44" />
          <Skeleton className="mt-3 h-3 w-56" />
          <Skeleton className="mt-8 h-14 w-full" />
          <Skeleton className="mt-3 h-12 w-full" />
        </div>
      </div>
    </div>
  );
}
