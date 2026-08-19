import type { Metadata } from "next";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/home/Hero";
import { BenefitsSection } from "@/components/home/BenefitsSection";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { ProductGrid } from "@/components/home/ProductGrid";
import { PromotionBanner } from "@/components/home/PromotionBanner";
import { BrandSection } from "@/components/home/BrandSection";
import { InstitutionalSection } from "@/components/home/InstitutionalSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  getFeaturedProducts,
  getPromotionalProducts,
  getCategories,
  getBrands,
} from "@/modules/catalog/data";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  // Fase 2: estas mesmas chamadas passam a consultar Postgres via Prisma,
  // sem alteração de assinatura (ADR-011).
  const [featured, promotional, categories, brands] = await Promise.all([
    getFeaturedProducts(8),
    getPromotionalProducts(4),
    getCategories(),
    getBrands(),
  ]);

  /** Dados estruturados — SDD §12 (Schema.org). */
  const storeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "Cidinha Multimarcas",
    description:
      "Loja de produtos de beleza, cosméticos e autocuidado com curadoria de múltiplas marcas.",
    slogan: "Beleza, Escolha e Confiança",
    image: "/brand/logo-completa.png",
    priceRange: "$$",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(storeJsonLd) }}
      />

      <AnnouncementBar />
      <Header />

      <main id="conteudo">
        <Hero />
        <BenefitsSection />

        <CategoryShowcase categories={categories} />

        <section
          aria-labelledby="destaques-titulo"
          className="container-brand py-14 lg:py-20"
        >
          <SectionHeading
            id="destaques-titulo"
            eyebrow="Selecionados para você"
            title="Produtos em destaque"
            description="O que está saindo mais da nossa curadoria neste mês."
            action={{ label: "Ver tudo", href: "/catalogo" }}
          />
          <div className="mt-9">
            <ProductGrid products={featured} priorityCount={2} />
          </div>
        </section>

        <PromotionBanner />

        <section
          aria-labelledby="ofertas-titulo"
          className="container-brand py-14 lg:py-20"
        >
          <SectionHeading
            id="ofertas-titulo"
            eyebrow="Aproveite"
            title="Ofertas da semana"
            description="Produtos com desconto por tempo limitado, com o mesmo cuidado de sempre."
            action={{ label: "Todas as ofertas", href: "/promocoes" }}
          />
          <div className="mt-9">
            <ProductGrid products={promotional} />
          </div>
        </section>

        <BrandSection brands={brands} />
        <InstitutionalSection />
      </main>

      <Footer />
    </>
  );
}
