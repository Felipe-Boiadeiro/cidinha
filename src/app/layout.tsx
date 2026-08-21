import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Nunito_Sans, Manrope } from "next/font/google";
import "./globals.css";
import { ConsentBanner } from "@/components/analytics/ConsentBanner";

/**
 * Tipografia da marca — ver docs/design-system/design-system.md §2.
 * `display: swap` evita FOIT; o fallback declarado em globals.css reduz CLS.
 *
 * TRÊS famílias, cada uma com um papel exclusivo:
 *   - Cormorant Garamond: títulos e destaques serifados
 *   - Nunito Sans: todo o texto corrido, menus, rótulos
 *   - Manrope: números com função visual ou informativa
 *
 * Cormorant NÃO carrega o estilo itálico. O itálico foi retirado de todos os
 * destaques por decisão de design; deixar o arquivo carregando seria baixar
 * peso que ninguém usa.
 */
const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal"],
});

const nunitoSans = Nunito_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

/**
 * Manrope existe aqui só para os números. Suas formas numéricas têm largura
 * uniforme e desenho geométrico, o que faz preço e contador alinharem em
 * coluna — coisa que a serifada não entrega.
 */
const manrope = Manrope({
  variable: "--font-numeric",
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "600", "700"],
});

import {
  SITE_URL,
  SITE_NAME,
  SITE_DESCRIPTION,
  ALLOW_INDEXING,
} from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Beleza, Escolha e Confiança`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "perfumes",
    "maquiagem",
    "skincare",
    "cosméticos",
    "autocuidado",
    "beleza",
    "multimarcas",
  ],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Beleza, Escolha e Confiança`,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Beleza, Escolha e Confiança`,
    description: SITE_DESCRIPTION,
  },
  // Desligado enquanto a vitrine roda com catálogo de demonstração.
  robots: {
    index: ALLOW_INDEXING,
    follow: ALLOW_INDEXING,
  },
};

export const viewport: Viewport = {
  themeColor: "#5A1D33",
  width: "device-width",
  initialScale: 1,
  // Zoom nunca é desabilitado — requisito de acessibilidade (WCAG 1.4.4).
  maximumScale: 5,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${cormorant.variable} ${nunitoSans.variable} ${manrope.variable} h-full`}
    >
      <head>
        {/*
          A imagem do hero é o elemento LCP e vem de domínio externo. Sem
          preconnect, o navegador só inicia DNS + TCP + TLS depois de
          descobrir a URL no HTML — atraso que aparece direto no LCP.
          Sai quando as imagens migrarem para o R2 na Fase 2 (ADR-007).
        */}
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#conteudo"
          className="sr-only-focusable absolute left-4 top-4 z-[100] rounded-sm bg-brand-primary px-4 py-2 text-sm font-semibold text-ink-inverse"
        >
          Pular para o conteúdo principal
        </a>
        {children}
        <ConsentBanner />
      </body>
    </html>
  );
}
