"use client";

import { useState, useEffect, useId, useTransition, useOptimistic } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import type { Brand, Category } from "@/modules/catalog/types";
import { PRICE_RANGES } from "@/modules/catalog/filters";

/**
 * Filtros de catálogo.
 *
 * Assim como a ordenação, o estado vive na URL — um filtro aplicado é
 * compartilhável e volta ao usar o botão "voltar".
 *
 * Em mobile os filtros abrem num drawer de tela cheia: em telas pequenas uma
 * coluna lateral fixa comeria o espaço dos produtos, que é o conteúdo que
 * importa. Em desktop viram coluna fixa à esquerda.
 */

interface ProductFiltersProps {
  brands: Brand[];
  categories: Category[];
  /** Oculta o grupo de categorias (numa página de categoria já é redundante). */
  hideCategories?: boolean;
}

export function ProductFilters({
  brands,
  categories,
  hideCategories,
}: ProductFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const [, startTransition] = useTransition();

  /**
   * Estado otimista.
   *
   * A URL é a fonte da verdade, mas atualizá-la exige ida ao servidor. Sem
   * isto, o checkbox só marcaria depois da resposta — em conexão lenta o
   * clique parece não ter funcionado. O valor otimista responde na hora e é
   * substituído pelo real assim que a navegação conclui.
   */
  const [otimista, aplicarOtimista] = useOptimistic(
    searchParams.toString(),
    (_atual: string, novo: string) => novo,
  );
  const params = new URLSearchParams(otimista);

  const activeBrands = params.getAll("marca");
  const activeCategories = params.getAll("categoria");
  const activePrice = params.get("preco");
  const onlyInStock = params.get("disponivel") === "1";

  const activeCount =
    activeBrands.length +
    activeCategories.length +
    (activePrice ? 1 : 0) +
    (onlyInStock ? 1 : 0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  function update(mutate: (params: URLSearchParams) => void) {
    const proximos = new URLSearchParams(otimista);
    mutate(proximos);
    proximos.delete("page"); // filtrar sempre reinicia a paginação
    const qs = proximos.toString();

    startTransition(() => {
      aplicarOtimista(qs);
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  function toggleMulti(key: string, value: string) {
    update((proximos) => {
      const current = proximos.getAll(key);
      proximos.delete(key);
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      next.forEach((v) => proximos.append(key, v));
    });
  }

  const panel = (
    <div className="space-y-8">
      {!hideCategories && (
        <FilterGroup title="Categoria">
          {categories.map((category) => (
            <CheckboxRow
              key={category.id}
              label={category.name}
              checked={activeCategories.includes(category.slug)}
              onChange={() => toggleMulti("categoria", category.slug)}
            />
          ))}
        </FilterGroup>
      )}

      <FilterGroup title="Marca">
        {brands.map((brand) => (
          <CheckboxRow
            key={brand.id}
            label={brand.name}
            checked={activeBrands.includes(brand.slug)}
            onChange={() => toggleMulti("marca", brand.slug)}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Preço">
        {PRICE_RANGES.map((range) => (
          <CheckboxRow
            key={range.id}
            label={range.label}
            type="radio"
            name="faixa-de-preco"
            checked={activePrice === range.id}
            onChange={() =>
              update((params) => {
                if (activePrice === range.id) params.delete("preco");
                else params.set("preco", range.id);
              })
            }
          />
        ))}
      </FilterGroup>

      <FilterGroup title="Disponibilidade">
        <CheckboxRow
          label="Somente em estoque"
          checked={onlyInStock}
          onChange={() =>
            update((params) => {
              if (onlyInStock) params.delete("disponivel");
              else params.set("disponivel", "1");
            })
          }
        />
      </FilterGroup>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={() =>
            startTransition(() => {
              aplicarOtimista("");
              router.push(pathname, { scroll: false });
            })
          }
          className="min-h-11 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary underline decoration-brand-accent underline-offset-4"
        >
          Limpar filtros ({activeCount})
        </button>
      )}
    </div>
  );

  return (
    <>
      {/* Gatilho — só existe em mobile/tablet */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex min-h-11 items-center gap-2 rounded-sm border border-brand-primary px-4 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary lg:hidden"
      >
        <Icon name="menu" size={16} />
        Filtros
        {activeCount > 0 && (
          <span className="rounded-full bg-brand-accent px-2 text-[0.625rem] font-bold text-brand-primary">
            {activeCount}
          </span>
        )}
      </button>

      {/* Coluna fixa — desktop */}
      <aside
        aria-label="Filtros"
        className="hidden w-60 shrink-0 lg:block"
      >
        {panel}
      </aside>

      {/* Drawer — mobile */}
      <div
        className={cn("fixed inset-0 z-50 lg:hidden", open ? "visible" : "invisible")}
        aria-hidden={!open}
      >
        <div
          className={cn(
            "absolute inset-0 bg-brown-900/40 transition-opacity duration-300",
            open ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setOpen(false)}
        />
        <div
          id={panelId}
          role="dialog"
          aria-modal="true"
          aria-label="Filtros"
          className={cn(
            "absolute inset-y-0 right-0 flex w-[min(22rem,90vw)] flex-col bg-surface shadow-raised transition-transform duration-300",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-display text-xl">Filtros</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex size-11 items-center justify-center rounded-sm text-brand-primary hover:bg-surface-sunken"
            >
              <Icon name="close" title="Fechar filtros" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-6">{panel}</div>
        </div>
      </div>
    </>
  );
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="text-eyebrow text-brand-secondary-text">{title}</legend>
      <div className="mt-3 space-y-0.5">{children}</div>
    </fieldset>
  );
}

function CheckboxRow({
  label,
  checked,
  onChange,
  type = "checkbox",
  name,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
  type?: "checkbox" | "radio";
  /** Obrigatório em radios: sem `name` eles não formam um grupo. */
  name?: string;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink">
      <input
        type={type}
        name={name}
        checked={checked}
        onChange={onChange}
        className="size-4 accent-[var(--color-brand-primary)]"
      />
      {label}
    </label>
  );
}

