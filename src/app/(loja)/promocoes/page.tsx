import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  CatalogListing,
  type CatalogSearchParams,
} from "@/components/catalog/CatalogListing";
import {
  getPromotionalProducts,
  getBrands,
  getNavCategories,
} from "@/modules/catalog/data";

export const metadata: Metadata = {
  title: "Promoções",
  description:
    "Produtos de beleza com desconto na Cidinha Multimarcas. Ofertas por tempo limitado, com a mesma curadoria de sempre.",
  alternates: { canonical: "/promocoes" },
};

export default async function PromocoesPage({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  const [params, products, brands, categories] = await Promise.all([
    searchParams,
    getPromotionalProducts(100),
    getBrands(),
    getNavCategories(),
  ]);

  return (
    <div className="container-brand py-8 lg:py-12">
      <Breadcrumb items={[{ label: "Início", href: "/" }, { label: "Promoções" }]} />

      <div className="mt-6">
        <SectionHeading
          as="h1"
          eyebrow="Aproveite"
          title="Promoções"
          description="Seleção com desconto por tempo limitado — o preço muda, o cuidado com a escolha não."
        />
      </div>

      <CatalogListing
        products={products}
        brands={brands}
        categories={categories}
        basePath="/promocoes"
        searchParams={params}
      />
    </div>
  );
}
