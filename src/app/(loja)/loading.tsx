import { Skeleton, ProductGridSkeleton } from "@/components/ui/Skeleton";

/**
 * Carregamento padrão da loja.
 *
 * Vale para qualquer rota do grupo que não tenha um `loading.tsx` mais
 * específico. Reproduz a forma de uma página de listagem, que é o caso mais
 * comum — cabeçalho de seção seguido de grade.
 */
export default function LojaLoading() {
  return (
    <div className="container-brand py-8 lg:py-12">
      <Skeleton className="h-3 w-48" />
      <Skeleton className="mt-6 h-3 w-24" />
      <Skeleton className="mt-3 h-9 w-72" />
      <Skeleton className="mt-3 h-3 w-96 max-w-full" />

      <div className="mt-10">
        <ProductGridSkeleton />
      </div>
    </div>
  );
}
