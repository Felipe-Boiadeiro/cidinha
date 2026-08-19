"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { SORT_OPTIONS, type SortKey } from "@/modules/catalog/query";

/**
 * Ordenação.
 *
 * Escreve na URL em vez de guardar estado local: o resultado ordenado fica
 * compartilhável, sobrevive ao recarregar e ao botão voltar. Client Component
 * porque precisa reagir ao `change` — é o menor pedaço possível de
 * interatividade, o resto da listagem continua no servidor.
 */
export function SortSelect({ value }: { value: SortKey }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "relevancia") {
      params.delete("sort");
    } else {
      params.set("sort", next);
    }
    // Trocar a ordenação sempre volta para a primeira página: manter a
    // página anterior mostraria um recorte arbitrário da nova ordem.
    params.delete("page");

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="ordenacao"
        className="whitespace-nowrap text-xs text-ink-muted"
      >
        Ordenar por
      </label>
      <select
        id="ordenacao"
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        className="min-h-11 rounded-sm border border-border bg-surface-raised px-3 text-sm text-ink focus:border-brand-primary focus:outline-none"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
