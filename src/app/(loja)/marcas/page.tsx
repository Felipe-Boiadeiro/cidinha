import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";
import { getBrands, getAllProducts } from "@/modules/catalog/data";

export const metadata: Metadata = {
  title: "Marcas",
  description:
    "As marcas de beleza e autocuidado que a Cidinha Multimarcas selecionou — todas originais, de distribuidores oficiais.",
  alternates: { canonical: "/marcas" },
};

export default async function MarcasPage() {
  const [brands, products] = await Promise.all([getBrands(), getAllProducts()]);

  const countByBrand = products.reduce<Record<string, number>>((acc, p) => {
    acc[p.brandSlug] = (acc[p.brandSlug] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="container-brand py-8 lg:py-12">
      <Breadcrumb items={[{ label: "Início", href: "/" }, { label: "Marcas" }]} />

      <div className="mt-6">
        <SectionHeading
          as="h1"
          eyebrow="Curadoria"
          title="Marcas que a gente confia"
          description="Trabalhamos apenas com marcas originais, escolhidas pela qualidade e pelo cuidado com quem usa."
        />
      </div>

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((brand) => (
          <li key={brand.id}>
            <Link
              href={`/marca/${brand.slug}`}
              className="group flex h-full flex-col rounded-lg border border-border bg-surface-raised p-6 transition-colors hover:border-brand-accent"
            >
              <h2 className="font-display text-2xl text-brand-primary">
                {brand.name}
              </h2>
              {brand.description && (
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
                  {brand.description}
                </p>
              )}
              <p className="mt-5 flex items-center gap-2 text-2xs font-semibold uppercase tracking-[0.12em] text-brand-primary">
                {countByBrand[brand.slug] ?? 0}{" "}
                {(countByBrand[brand.slug] ?? 0) === 1 ? "produto" : "produtos"}
                <Icon
                  name="arrow-right"
                  size={15}
                  className="transition-transform group-hover:translate-x-1"
                />
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
