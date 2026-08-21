import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  CatalogListing,
  type CatalogSearchParams,
} from "@/components/catalog/CatalogListing";
import {
  getBrandBySlug,
  getBrands,
  getProductsByBrand,
  getNavCategories,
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

export async function generateStaticParams() {
  const brands = await getBrands();
  return brands.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);
  if (!brand) return { title: "Marca não encontrada" };

  return {
    title: brand.name,
    description:
      brand.description ??
      `Produtos ${brand.name} na Cidinha Multimarcas, originais e com entrega para todo o Brasil.`,
    alternates: { canonical: `/marca/${brand.slug}` },
  };
}

export default async function MarcaPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<CatalogSearchParams>;
}) {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);
  if (!brand) notFound();

  const [search, products, brands, categories] = await Promise.all([
    searchParams,
    getProductsByBrand(slug),
    getBrands(),
    getNavCategories(),
  ]);

  return (
    <div className="container-brand py-8 lg:py-12">
      <Breadcrumb
        items={[
          { label: "Início", href: "/" },
          { label: "Marcas", href: "/marcas" },
          { label: brand.name },
        ]}
      />

      <div className="mt-6">
        <SectionHeading
          as="h1"
          eyebrow="Marca"
          title={brand.name}
          description={brand.description}
        />
      </div>

      <CatalogListing
        products={products}
        brands={brands}
        categories={categories}
        basePath={`/marca/${brand.slug}`}
        searchParams={search}
        emptyAction={{ label: "Ver todas as marcas", href: "/marcas" }}
      />
    </div>
  );
}
