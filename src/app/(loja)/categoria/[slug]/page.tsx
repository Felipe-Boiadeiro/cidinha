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
  getNavCategories,
  getProductsByCategory,
  getBrands,
} from "@/modules/catalog/data";

/**
 * O catálogo é um conjunto finito e conhecido — `generateStaticParams` lista
 * todos os slugs válidos —, então qualquer outro slug pode ser recusado ANTES
 * de renderizar.
 *
 * Isto é o que preserva o 404 de verdade. Com `loading.tsx` no segmento, o
 * Next transmite a resposta em streaming: o status 200 é comprometido no
 * primeiro byte, antes de o render chegar ao `notFound()` — e aí não há como
 * mudá-lo. Recusar o parâmetro aqui evita entrar no render, e o 404 sai
 * correto. Sem isto, buscador indexaria produto inexistente como página boa.
 *
 * Na Fase 2, com o catálogo no banco, o conjunto deixa de ser conhecido em
 * tempo de build; lá isto volta a `true` e o 404 passa a depender de checagem
 * antes do streaming.
 */
export const dynamicParams = false;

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
    description: `${category.name} na Cidinha Multimarcas: seleção de produtos originais das melhores marcas, com envio para todo o Brasil.`,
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
    getNavCategories(),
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
        <SectionHeading as="h1" eyebrow="Categoria" title={category.name} />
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
