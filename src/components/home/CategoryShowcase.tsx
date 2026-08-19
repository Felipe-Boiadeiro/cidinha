import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Category } from "@/modules/catalog/types";

/**
 * Vitrine de categorias — ícone em círculo, como no kit de UI oficial
 * (seção "Categorias").
 *
 * Em mobile a lista rola horizontalmente com scroll-snap: mostra que há mais
 * conteúdo à direita sem empilhar 7 blocos na vertical. Em telas maiores vira
 * uma grade estática.
 */
export function CategoryShowcase({ categories }: { categories: Category[] }) {
  return (
    <section
      aria-labelledby="categorias-titulo"
      className="container-brand py-14 lg:py-20"
    >
      <SectionHeading
        id="categorias-titulo"
        eyebrow="Navegue por"
        title="Categorias"
        description="Encontre o que você procura entre nossas seleções de beleza e autocuidado."
        action={{ label: "Ver catálogo", href: "/catalogo" }}
      />

      <ul
        className="
          mt-9 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3
          [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
          sm:grid sm:grid-cols-4 sm:gap-4 sm:overflow-visible lg:grid-cols-7
        "
      >
        {categories.map((category) => (
          <li key={category.id} className="min-w-28 shrink-0 snap-start sm:min-w-0">
            <Link
              href={`/categoria/${category.slug}`}
              className="
                group flex h-full flex-col items-center gap-3 rounded-lg border border-border
                bg-surface-raised px-3 py-6 text-center transition-colors
                hover:border-brand-accent hover:bg-surface-sunken
              "
            >
              <span
                className="
                  flex size-14 items-center justify-center rounded-full border
                  border-brand-secondary/40 text-brand-primary transition-colors
                  group-hover:border-brand-accent group-hover:bg-surface-raised
                "
              >
                <Icon name={category.iconKey as IconName} size={24} />
              </span>
              <span className="text-xs font-semibold text-ink sm:text-sm">
                {category.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
