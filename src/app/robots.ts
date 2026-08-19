import type { MetadataRoute } from "next";

const SITE_URL = "https://cidinhamultimarcas.com.br";

/**
 * robots.txt — SDD §12.
 * Rotas de checkout, conta e administração ficam fora do índice: não têm
 * valor de busca e podem expor estado de sessão em parâmetros.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/carrinho", "/checkout", "/conta", "/api"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
