import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  CatalogListing,
  type CatalogSearchParams,
} from "@/components/catalog/CatalogListing";
import {
  getCategoryBySlug,
  getCategories,
  getProductsByCategory,
  getBrands,
} from "@/modules/catalog/data";

/** Pré-gera as categorias conhecidas — listagem indexável sem custo de runtime. */
export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Categoria não encontrada" };

  return {
    title: category.name,
    description: `${category.name} na Cidinha Multimarcas: seleção de produtos originais das melhores marcas, com frete grátis acima de R$199.`,
    alternates: { canonical: `/categoria/${category.slug}` },
  };
}

export default async function CategoriaPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<CatalogSearchParams>;
}) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const [search, products, brands, categories] = await Promise.all([
    searchParams,
    getProductsByCategory(slug),
    getBrands(),
    getCategories(),
  ]);

  return (
    <div className="container-brand py-8 lg:py-12">
      <Breadcrumb
        items={[
          { label: "Início", href: "/" },
          { label: "Categorias", href: "/categorias" },
          { label: category.name },
        ]}
      />

      <div className="mt-6">
        <SectionHeading eyebrow="Categoria" title={category.name} />
      </div>

      <CatalogListing
        products={products}
        brands={brands}
        categories={categories}
        basePath={`/categoria/${category.slug}`}
        searchParams={search}
        hideCategories
        emptyAction={{ label: "Ver todas as categorias", href: "/categorias" }}
      />
    </div>
  );
}
