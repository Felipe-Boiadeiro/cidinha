import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Brand } from "@/modules/catalog/types";

/**
 * Seção de marcas — central ao posicionamento "multimarcas".
 *
 * As marcas ainda não têm logotipo disponível (ver ASSETS.md), então cada
 * uma é apresentada como um cartão tipográfico em Playfair Display. Isso é
 * deliberado, não um placeholder disfarçado: mantém a página coerente e
 * elegante, e a troca por logotipo real não altera o layout.
 */
export function BrandSection({ brands }: { brands: Brand[] }) {
  return (
    <section
      aria-labelledby="marcas-titulo"
      className="border-y border-border bg-surface-sunken"
    >
      <div className="container-brand py-14 lg:py-20">
        <SectionHeading
          id="marcas-titulo"
          eyebrow="Curadoria"
          title="Marcas que a gente confia"
          description="Trabalhamos apenas com marcas originais, escolhidas pela qualidade e pelo cuidado com quem usa."
          action={{ label: "Todas as marcas", href: "/marcas" }}
        />

        <ul className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {brands.map((brand) => (
            <li key={brand.id}>
              <Link
                href={`/marca/${brand.slug}`}
                className="
                  flex min-h-24 items-center justify-center rounded-lg border border-border
                  bg-surface-raised px-4 py-6 text-center transition-colors
                  hover:border-brand-accent hover:bg-surface
                "
              >
                <span className="font-display text-lg leading-tight text-brand-primary">
                  {brand.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
