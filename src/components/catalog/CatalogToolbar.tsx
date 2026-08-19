import { SortSelect } from "./SortSelect";
import type { SortKey } from "@/modules/catalog/query";

/**
 * Barra acima da grade: contagem de resultados à esquerda, ordenação à
 * direita, com espaço para o botão de filtros (que o pai injeta como
 * `children`, já que ele é um Client Component com estado próprio).
 *
 * A contagem é anunciada com `aria-live` porque muda sem recarregar a
 * página quando a pessoa filtra — sem isso, quem usa leitor de tela não
 * saberia que o resultado mudou.
 */
export function CatalogToolbar({
  total,
  sort,
  children,
}: {
  total: number;
  sort: SortKey;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
      <div className="flex items-center gap-4">
        {children}
        <p aria-live="polite" className="text-sm text-ink-muted">
          <strong className="font-semibold text-ink">{total}</strong>{" "}
          {total === 1 ? "produto" : "produtos"}
        </p>
      </div>
      <SortSelect value={sort} />
    </div>
  );
}
