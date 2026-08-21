import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * Paginação.
 *
 * São links reais (`<a href>`), não botões com JavaScript: cada página do
 * catálogo tem URL própria, compartilhável e indexável, e funciona com
 * clique do meio, "abrir em nova aba" e navegação por teclado sem custo
 * extra.
 */

interface PaginationProps {
  page: number;
  totalPages: number;
  basePath: string;
  /** Demais parâmetros da URL (filtros, ordenação) a preservar. */
  params?: Record<string, string | undefined>;
}

function buildHref(
  basePath: string,
  params: Record<string, string | undefined>,
  page: number,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  // Página 1 não entra na URL — evita duas URLs para o mesmo conteúdo.
  if (page > 1) search.set("page", String(page));

  const qs = search.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/** Janela de páginas em volta da atual, com reticências nas pontas. */
function pageWindow(page: number, totalPages: number): (number | "gap")[] {
  const around = 1;
  const pages = new Set<number>([1, totalPages]);
  for (let p = page - around; p <= page + around; p++) {
    if (p >= 1 && p <= totalPages) pages.add(p);
  }

  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  let previous = 0;
  for (const p of sorted) {
    if (previous && p - previous > 1) out.push("gap");
    out.push(p);
    previous = p;
  }
  return out;
}

export function Pagination({
  page,
  totalPages,
  basePath,
  params = {},
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const linkClass =
    "flex size-11 items-center justify-center rounded-sm text-sm transition-colors";

  return (
    <nav aria-label="Paginação" className="mt-10 flex justify-center">
      <ul className="flex items-center gap-1">
        {page > 1 && (
          <li>
            <Link
              href={buildHref(basePath, params, page - 1)}
              aria-label="Página anterior"
              className={cn(linkClass, "text-brand-primary hover:bg-surface-sunken")}
            >
              <Icon name="chevron-right" size={16} className="rotate-180" />
            </Link>
          </li>
        )}

        {pageWindow(page, totalPages).map((entry, index) =>
          entry === "gap" ? (
            <li
              key={`gap-${index}`}
              aria-hidden="true"
              className="px-1 text-sm text-ink-muted"
            >
              …
            </li>
          ) : (
            <li key={entry}>
              <Link
                href={buildHref(basePath, params, entry)}
                aria-label={`Página ${entry}`}
                aria-current={entry === page ? "page" : undefined}
                className={cn(
                  linkClass,
                  "num",
                  entry === page
                    ? "bg-brand-primary font-semibold text-ink-inverse"
                    : "text-ink hover:bg-surface-sunken",
                )}
              >
                {entry}
              </Link>
            </li>
          ),
        )}

        {page < totalPages && (
          <li>
            <Link
              href={buildHref(basePath, params, page + 1)}
              aria-label="Próxima página"
              className={cn(linkClass, "text-brand-primary hover:bg-surface-sunken")}
            >
              <Icon name="chevron-right" size={16} />
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
