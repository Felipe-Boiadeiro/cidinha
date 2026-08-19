import type { MetadataRoute } from "next";
import { getCategories, getBrands, getFeaturedProducts } from "@/modules/catalog/data";

const SITE_URL = "https://cidinhamultimarcas.com.br";

/**
 * Sitemap dinâmico — SDD §12 / RNF04.
 * Gerado a partir do catálogo, não de uma lista fixa: na Fase 2, quando as
 * consultas passarem a vir do Postgres, este arquivo continua válido sem
 * alteração.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, brands, products] = await Promise.all([
    getCategories(),
    getBrands(),
    getFeaturedProducts(100),
  ]);

  const staticRoutes = [
    { path: "", priority: 1 },
    { path: "catalogo", priority: 0.9 },
    { path: "promocoes", priority: 0.8 },
    { path: "marcas", priority: 0.7 },
    { path: "presentes", priority: 0.7 },
    { path: "sobre", priority: 0.5 },
    { path: "contato", priority: 0.5 },
    { path: "entrega", priority: 0.4 },
    { path: "trocas", priority: 0.4 },
    { path: "privacidade", priority: 0.3 },
    { path: "termos", priority: 0.3 },
  ];

  const now = new Date();

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}/${route.path}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: route.priority,
    })),
    ...categories.map((category) => ({
      url: `${SITE_URL}/categoria/${category.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...brands.map((brand) => ({
      url: `${SITE_URL}/marca/${brand.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...products.map((product) => ({
      url: `${SITE_URL}/produto/${product.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
