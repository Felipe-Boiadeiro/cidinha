import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGrid } from "@/components/home/ProductGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAllProducts, getNavCategories } from "@/modules/catalog/data";
import { searchProducts } from "@/modules/catalog/query";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Busca",
  // Página de resultado não tem valor de indexação e geraria URLs infinitas.
  robots: { index: false, follow: true },
};

export default async function BuscaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q }, all, categories] = await Promise.all([
    searchParams,
    getAllProducts(),
    getNavCategories(),
  ]);

  const term = (q ?? "").trim();
  const results = searchProducts(all, term);

  return (
    <div className="container-brand py-8 lg:py-12">
      <Breadcrumb items={[{ label: "Início", href: "/" }, { label: "Busca" }]} />

      <div className="mt-6">
        <SectionHeading
          as="h1"
          eyebrow={term ? `${results.length} resultado${results.length === 1 ? "" : "s"}` : "Busca"}
          title={term ? `Resultados para "${term}"` : "O que você procura?"}
        />
      </div>

      <div className="mt-10">
        {!term ? (
          <EmptyState
            icon="search"
            title="Digite o que você procura"
            description="Use a busca no topo da página para encontrar produtos por nome, marca ou tipo de cuidado."
            action={{ label: "Ver todo o catálogo", href: "/catalogo" }}
          />
        ) : results.length === 0 ? (
          <div>
            <EmptyState
              icon="search"
              title={`Nada encontrado para "${term}"`}
              description="Confira a grafia ou tente um termo mais curto, como o nome da marca ou o tipo de produto."
              action={{ label: "Ver todo o catálogo", href: "/catalogo" }}
            />

            <div className="mt-10 text-center">
              <p className="text-eyebrow text-brand-secondary-text">
                Ou navegue por categoria
              </p>
              <ul className="mt-4 flex flex-wrap justify-center gap-2">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/categoria/${category.slug}`}
                      className="flex min-h-11 items-center rounded-sm border border-border px-4 text-sm text-ink transition-colors hover:border-brand-accent hover:text-brand-primary"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <ProductGrid products={results} priorityCount={4} titleAs="h2" />
        )}
      </div>
    </div>
  );
}
