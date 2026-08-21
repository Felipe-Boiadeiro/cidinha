import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  CatalogListing,
  type CatalogSearchParams,
} from "@/components/catalog/CatalogListing";
import { getAllProducts, getBrands, getNavCategories } from "@/modules/catalog/data";

export const metadata: Metadata = {
  title: "Catálogo completo",
  description:
    "Todos os produtos de beleza e autocuidado da Cidinha Multimarcas: perfumes, skincare, maquiagem, cabelos e corpo.",
  alternates: { canonical: "/catalogo" },
};

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  const [params, products, brands, categories] = await Promise.all([
    searchParams,
    getAllProducts(),
    getBrands(),
    getNavCategories(),
  ]);

  return (
    <div className="container-brand py-8 lg:py-12">
      <Breadcrumb items={[{ label: "Início", href: "/" }, { label: "Catálogo" }]} />

      <div className="mt-6">
        <SectionHeading
          as="h1"
          eyebrow="Tudo em um lugar"
          title="Catálogo completo"
          description="Use os filtros para encontrar o que combina com a sua rotina."
        />
      </div>

      <CatalogListing
        products={products}
        brands={brands}
        categories={categories}
        basePath="/catalogo"
        searchParams={params}
      />
    </div>
  );
}
