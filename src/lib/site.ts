/**
 * Configuração de site por ambiente.
 *
 * A vitrine da Fase 1 usa dados de demonstração (produtos, preços e
 * avaliações fictícios — ver ASSETS.md). Por isso a indexação é DESLIGADA
 * por padrão: só um deploy que declare explicitamente
 * `NEXT_PUBLIC_ALLOW_INDEXING=true` — isto é, a loja real, com catálogo
 * real — é oferecido aos buscadores.
 */

function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  // Fornecida automaticamente pela Vercel em cada deploy.
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export const SITE_URL = resolveSiteUrl();

export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

export const SITE_NAME = "Cidinha Multimarcas";

export const SITE_DESCRIPTION =
  "As melhores marcas de beleza e autocuidado, selecionadas com carinho para realçar sua beleza todos os dias. Frete grátis acima de R$199 para todo o Brasil.";
