import { defineConfig, devices } from "@playwright/test";

/**
 * Configuração do Playwright.
 *
 * `webServer` sobe o dev server automaticamente e o reaproveita se já
 * estiver rodando — assim `npm run e2e` funciona sem passo manual.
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
