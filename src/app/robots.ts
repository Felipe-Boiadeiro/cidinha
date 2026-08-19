import type { MetadataRoute } from "next";
import { SITE_URL, ALLOW_INDEXING } from "@/lib/site";

/**
 * robots.txt — SDD §12.
 *
 * Enquanto a loja roda com catálogo de demonstração (Fase 1), o site inteiro
 * é bloqueado para buscadores: produtos, preços e avaliações são fictícios e
 * não devem ser indexados sob nomes de marcas reais. A liberação acontece
 * definindo NEXT_PUBLIC_ALLOW_INDEXING=true no deploy da loja real.
 */
export default function robots(): MetadataRoute.Robots {
  if (!ALLOW_INDEXING) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/carrinho", "/checkout", "/conta", "/api"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
