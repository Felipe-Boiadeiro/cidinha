import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon, type IconName } from "@/components/ui/Icon";
import { getNavCategories, getAllProducts } from "@/modules/catalog/data";

export const metadata: Metadata = {
  title: "Categorias",
  description:
    "Navegue por perfumes, skincare, maquiagem, cabelos, corpo, presentes e kits na Cidinha Multimarcas.",
  alternates: { canonical: "/categorias" },
};

export default async function CategoriasPage() {
  const [categories, products] = await Promise.all([
    getNavCategories(),
    getAllProducts(),
  ]);

  const countByCategory = products.reduce<Record<string, number>>((acc, p) => {
    acc[p.categorySlug] = (acc[p.categorySlug] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="container-brand py-8 lg:py-12">
      <Breadcrumb items={[{ label: "Início", href: "/" }, { label: "Categorias" }]} />

      <div className="mt-6">
        <SectionHeading
          as="h1"
          eyebrow="Navegue por"
          title="Categorias"
          description="Encontre o que você procura entre nossas seleções de beleza e autocuidado."
        />
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              href={`/categoria/${category.slug}`}
              className="group flex h-full flex-col items-center gap-3 rounded-lg border border-border bg-surface-raised px-4 py-8 text-center transition-colors hover:border-brand-accent"
            >
              <span className="flex size-16 items-center justify-center rounded-full border border-brand-secondary/40 text-brand-primary transition-colors group-hover:border-brand-accent">
                <Icon name={category.iconKey as IconName} size={26} />
              </span>
              <span className="font-display text-lg text-brand-primary">
                {category.name}
              </span>
              <span className="text-xs text-ink-muted">
                {countByCategory[category.slug] ?? 0}{" "}
                {(countByCategory[category.slug] ?? 0) === 1
                  ? "produto"
                  : "produtos"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
