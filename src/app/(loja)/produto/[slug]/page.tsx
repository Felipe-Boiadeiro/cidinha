import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Rating } from "@/components/ui/Rating";
import { Icon } from "@/components/ui/Icon";
import { ProductBadgeTag } from "@/components/ui/Badge";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchasePanel } from "@/components/product/ProductPurchasePanel";
import { ProductGrid } from "@/components/home/ProductGrid";
import { ProductReviews } from "@/components/product/ProductReviews";
import { getReviewsByProduct, getReviewSummary } from "@/modules/reviews/data";
import {
  getProductBySlug,
  getRelatedProducts,
  getAllProducts,
  getCategories,
  benefits,
} from "@/modules/catalog/data";
import { SITE_URL } from "@/lib/site";
import { jsonLdScript } from "@/lib/json-ld";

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
  const products = await getAllProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produto não encontrado" };

  const description =
    product.shortDescription ?? product.description.slice(0, 155);

  return {
    title: `${product.name} — ${product.brandName}`,
    description,
    alternates: { canonical: `/produto/${product.slug}` },
    openGraph: {
      type: "website",
      title: `${product.name} — ${product.brandName}`,
      description,
      images: [{ url: product.image.url, alt: product.image.altText }],
    },
  };
}

export default async function ProdutoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, categories, reviews, resumoAvaliacoes] = await Promise.all([
    getRelatedProducts(slug),
    getCategories(),
    getReviewsByProduct(slug),
    getReviewSummary(slug),
  ]);

  const category = categories.find((c) => c.slug === product.categorySlug);
  const price = product.promotionalPrice ?? product.price;

  /** Dados estruturados de produto — SDD §12 / RNF04. */
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => i.url),
    brand: { "@type": "Brand", name: product.brandName },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/produto/${product.slug}`,
      priceCurrency: "BRL",
      price: price.toFixed(2),
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
    ...(product.rating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating.average,
            reviewCount: product.rating.count,
          },
        }
      : {}),
  };

  return (
    <div className="container-brand py-8 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(productJsonLd) }}
      />

      <Breadcrumb
        items={[
          { label: "Início", href: "/" },
          ...(category
            ? [{ label: category.name, href: `/categoria/${category.slug}` }]
            : []),
          { label: product.name },
        ]}
      />

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductGallery images={product.images} productName={product.name} />

        <div>
          {product.badge && (
            <div className="mb-4">
              <ProductBadgeTag badge={product.badge} />
            </div>
          )}

          <Link
            href={`/marca/${product.brandSlug}`}
            className="text-eyebrow text-brand-primary/70 transition-colors hover:text-brand-primary"
          >
            {product.brandName}
          </Link>

          <h1 className="mt-2 text-3xl sm:text-4xl">{product.name}</h1>

          {product.shortDescription && (
            <p className="mt-2 text-sm text-ink-muted">
              {product.shortDescription}
            </p>
          )}

          {product.rating && (
            <Rating
              average={product.rating.average}
              count={product.rating.count}
              className="mt-4"
            />
          )}

          <div className="mt-8">
            <ProductPurchasePanel product={product} />
          </div>

          {/* Selos de confiança — reaproveitam o conteúdo da Home */}
          <ul className="mt-10 grid grid-cols-2 gap-4 border-t border-border pt-8">
            {benefits.map((benefit) => (
              <li key={benefit.title} className="flex items-center gap-3">
                <Icon
                  name={benefit.iconKey as "truck"}
                  size={22}
                  className="shrink-0 text-brand-tertiary"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">
                    {benefit.title}
                  </p>
                  <p className="text-xs text-ink-muted">{benefit.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Descrição e atributos */}
      <div className="mt-16 grid gap-10 border-t border-border pt-12 lg:grid-cols-2 lg:gap-16">
        <section aria-labelledby="descricao-titulo">
          <h2 id="descricao-titulo" className="font-display text-2xl">
            Sobre o produto
          </h2>
          <p className="mt-4 max-w-prose text-sm leading-relaxed text-ink-muted sm:text-base">
            {product.description}
          </p>
        </section>

        {Object.keys(product.attributes).length > 0 && (
          <section aria-labelledby="detalhes-titulo">
            <h2 id="detalhes-titulo" className="font-display text-2xl">
              Detalhes
            </h2>
            <dl className="mt-4 divide-y divide-border rounded-lg border border-border">
              {Object.entries(product.attributes).map(([key, value]) => (
                <div
                  key={key}
                  className="flex items-baseline justify-between gap-4 px-5 py-3.5"
                >
                  <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
                    {key}
                  </dt>
                  <dd className="text-right text-sm text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>

      <ProductReviews reviews={reviews} resumo={resumoAvaliacoes} />

      {/* Relacionados */}
      {related.length > 0 && (
        <section
          aria-labelledby="relacionados-titulo"
          className="mt-16 border-t border-border pt-12"
        >
          <SectionHeading
            id="relacionados-titulo"
            eyebrow="Combina com"
            title="Você também pode gostar"
            action={
              category
                ? {
                    label: `Ver ${category.name}`,
                    href: `/categoria/${category.slug}`,
                  }
                : undefined
            }
          />
          <div className="mt-8">
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </div>
  );
}
