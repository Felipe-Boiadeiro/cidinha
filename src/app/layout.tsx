import type { Metadata, Viewport } from "next";
import { Playfair_Display, Montserrat } from "next/font/google";
import "./globals.css";

/**
 * Tipografia oficial da marca — ver docs/design-system/design-system.md §2.
 * `display: swap` evita FOIT; o fallback declarado em globals.css reduz CLS.
 */
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const SITE_URL = "https://cidinhamultimarcas.com.br";
const SITE_NAME = "Cidinha Multimarcas";
const SITE_DESCRIPTION =
  "As melhores marcas de beleza e autocuidado, selecionadas com carinho para realçar sua beleza todos os dias. Frete grátis acima de R$199 para todo o Brasil.";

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
  robots: {
    index: true,
    follow: true,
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
      className={`${playfair.variable} ${montserrat.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#conteudo"
          className="sr-only-focusable absolute left-4 top-4 z-[100] rounded-sm bg-brand-primary px-4 py-2 text-sm font-semibold text-ink-inverse"
        >
          Pular para o conteúdo principal
        </a>
        {children}
      </body>
    </html>
  );
}
