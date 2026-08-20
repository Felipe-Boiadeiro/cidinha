import { defineConfig, devices } from "@playwright/test";

/**
 * Configuração do Playwright.
 *
 * Roda contra o dev server, e isso é deliberado.
 *
 * Tentei apontar para o build de produção local (`next start`), por parecer
 * mais fiel ao que vai ao ar. Não é: naquele servidor `notFound()` responde
 * 200, porque a página é servida do cache de prerender. Conferi os três
 * ambientes com a MESMA versão do código:
 *
 *   dev server        -> 404  (correto)
 *   next start local  -> 200  (errado)
 *   Vercel            -> 404  (correto)
 *
 * Como o dev server concorda com o ambiente que de fato serve os clientes,
 * é ele que dá o sinal certo aqui. Testar contra `next start` local
 * produziria falha falsa nos casos de 404.
 *
 * Para performance a escolha é a oposta — lá o build de produção é
 * obrigatório, porque o dev tem overhead de compilação. Ver
 * docs/qualidade/performance-seo.md.
 *
 * Dois projetos porque o layout mobile não é o desktop reduzido (RNF06):
 * a navegação vira drawer e os filtros viram painel. Testar só um viewport
 * deixaria metade do comportamento sem cobertura.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : [["list"]],

  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    locale: "pt-BR",
  },

  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
    },
  ],

  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
