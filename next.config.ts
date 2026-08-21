import type { NextConfig } from "next";

/**
 * Política de segurança de conteúdo — SDD §15 ("XSS: sanitização + CSP").
 *
 * LIMITAÇÃO CONHECIDA: `script-src` precisa de `'unsafe-inline'` porque o Next
 * injeta scripts inline de hidratação sem nonce. Uma política estrita exige
 * gerar um nonce por requisição em middleware, o que tornaria dinâmicas as 18
 * páginas de produto hoje pré-renderizadas (SSG) — e são justamente elas que
 * dependem de `dynamicParams = false` para devolver 404 de verdade. A troca
 * fica para a Fase 2, quando o middleware de autenticação já existir e o
 * catálogo sair do build.
 *
 * O que esta política JÁ entrega, mesmo com essa limitação: bloqueia carregar
 * script de origem externa, bloqueia enviar dados para endpoint de terceiro
 * (`connect-src`), impede a loja de ser embutida em iframe de outro site
 * (`frame-ancestors`) e restringe de onde vêm imagens e fontes.
 */
const desenvolvimento = process.env.NODE_ENV === "development";

/**
 * Domínios de rastreamento — liberados SÓ quando há ID configurado.
 *
 * Deixá-los na política o tempo todo "por precaução" seria o contrário de
 * precaução: abriria caminho para script de terceiro numa loja que hoje não
 * carrega nenhum. A permissão nasce junto com a necessidade.
 */
const temGa = Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);
const temPixel = Boolean(process.env.NEXT_PUBLIC_META_PIXEL_ID);

const scriptsDeTerceiro = [
  ...(temGa ? ["https://www.googletagmanager.com"] : []),
  ...(temPixel ? ["https://connect.facebook.net"] : []),
];
const conexoesDeTerceiro = [
  ...(temGa
    ? ["https://www.google-analytics.com", "https://region1.google-analytics.com"]
    : []),
  ...(temPixel ? ["https://www.facebook.com"] : []),
];
const imagensDeTerceiro = temPixel ? ["https://www.facebook.com"] : [];

const juntar = (lista: string[]) => (lista.length ? " " + lista.join(" ") : "");

const csp = [
  "default-src 'self'",
  // 'unsafe-eval' só em dev: o Fast Refresh depende dele.
  `script-src 'self' 'unsafe-inline'${desenvolvimento ? " 'unsafe-eval'" : ""}${juntar(scriptsDeTerceiro)}`,
  // O Tailwind e o próprio componente de distribuição usam style inline.
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://images.unsplash.com${juntar(imagensDeTerceiro)}`,
  // As fontes são auto-hospedadas pelo next/font — nenhum domínio externo.
  "font-src 'self'",
  `connect-src 'self'${desenvolvimento ? " ws: wss:" : ""}${juntar(conexoesDeTerceiro)}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  // Fora de dev: o servidor local roda em http e a diretiva atrapalharia.
  ...(desenvolvimento ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig: NextConfig = {
  images: {
    /**
     * Fase 1 usa fotografia de banco licenciada (ver ADR-012).
     * Na Fase 2 este host é substituído pelo bucket Cloudflare R2 (ADR-007).
     * Todo asset provisório está registrado em ASSETS.md.
     */
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          // Impede o navegador de adivinhar o tipo do conteúdo e executar como
          // script algo servido como imagem ou texto.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Não vaza a URL completa (que carrega termo de busca e filtros) ao
          // navegar para outro site.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Redundante com frame-ancestors, mas cobre navegador antigo.
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
