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

  /*
   * TEMPO MAIOR FORA DA CI, e o motivo não é lentidão do código.
   *
   * A suíte roda contra o DEV server, que compila cada rota na primeira vez
   * que alguém a visita. Com dois projetos (desktop e mobile) e vários
   * trabalhadores em paralelo, várias primeiras visitas caem juntas e a
   * compilação estoura os 30s padrão — em máquina carregada, dezenas de casos
   * falham de uma vez por um motivo que não tem nada a ver com o que eles
   * testam. Aconteceu três vezes durante o desenvolvimento do painel, e cada
   * vez custou uma investigação.
   *
   * Na CI o build é limpo e sequencial: lá o padrão continua valendo, e um
   * teste que passa de 30s é sinal de verdade.
   */
  timeout: process.env.CI ? 30_000 : 90_000,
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
    /*
     * O painel roda PROTEGIDO nos testes, porque é assim que ele roda em
     * produção. Sem estas variáveis o `proxy` não barra ninguém, e a suíte
     * passaria a exercitar um painel aberto — justamente o caminho que não é
     * o de verdade.
     *
     * ATENÇÃO ao `reuseExistingServer`: se você já tiver um `npm run dev`
     * aberto sem estas variáveis, o Playwright reaproveita AQUELE servidor e
     * ignora o que está escrito aqui. Os testes de sessão então falham por
     * motivo que não tem nada a ver com o código. Derrube o dev server antes
     * de rodar a suíte.
     */
    env: {
      ADMIN_PASSWORD: "senha-de-teste-do-playwright",
      ADMIN_SESSION_SECRET: "segredo-de-teste-com-mais-de-16-caracteres",
      /*
       * SEM BANCO, sempre — mesmo que o `.env.local` de quem esta rodando
       * tenha uma DATABASE_URL.
       *
       * A suite descreve a loja sobre o seed: 18 produtos conhecidos, nenhuma
       * avaliacao, formulario desabilitado. Deixa-la pegar o banco de
       * desenvolvimento faria os casos passarem ou falharem conforme o que
       * estivesse gravado naquela maquina naquele dia.
       *
       * O fluxo de ESCRITA, que precisa de banco, tem verificação própria:
       * `npm run verificar:escrita`.
       */
      DATABASE_URL: "",
    },
  },
});
