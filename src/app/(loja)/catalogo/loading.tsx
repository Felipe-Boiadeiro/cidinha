import { Skeleton, ProductGridSkeleton } from "@/components/ui/Skeleton";

/**
 * REGRA: fronteira de carregamento só em rota que NÃO pode dar 404.
 *
 * Com `loading.tsx` no segmento, o Next envia o shell imediatamente e
 * transmite o resto — o status 200 fica comprometido no primeiro byte, antes
 * de o render alcançar um eventual `notFound()`. Numa rota que pode não
 * encontrar o recurso, isso transforma 404 em 200.
 *
 * `/catalogo` nunca chama `notFound()`: sem resultado ele mostra estado
 * vazio, que é resposta 200 legítima. Por isso pode ter esqueleto.
 *
 * Já `/categoria/[slug]` e `/marca/[slug]` chamam `notFound()` e são
 * dinâmicas (leem `searchParams` para os filtros), então `dynamicParams` não
 * as protege — elas ficam deliberadamente SEM `loading.tsx`, e por isso o
 * arquivo de grupo foi removido.
 */

/**
 * Carregamento do catálogo.
 *
 * Reproduz a coluna de filtros à esquerda, não só a grade: quem acabou de
 * clicar num filtro precisa ver que o painel continua ali, senão parece que
 * a página inteira sumiu e voltou.
 */
export default function CatalogoLoading() {
  return (
    <div className="container-brand py-8 lg:py-12">
      <Skeleton className="h-3 w-40" />
      <Skeleton className="mt-6 h-3 w-28" />
      <Skeleton className="mt-3 h-9 w-64" />

      <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:gap-12">
        <div className="hidden w-60 shrink-0 space-y-8 lg:block">
          {Array.from({ length: 4 }, (_, g) => (
            <div key={g}>
              <Skeleton className="h-2.5 w-20" />
              <div className="mt-3 space-y-2.5">
                {Array.from({ length: 4 }, (_, i) => (
                  <Skeleton key={i} className="h-4 w-32" />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-11 w-44" />
          </div>
          <div className="mt-6">
            <ProductGridSkeleton quantidade={12} />
          </div>
        </div>
      </div>
    </div>
  );
}
