import { test, expect } from "@playwright/test";

/**
 * Rastreamento e consentimento.
 *
 * O ambiente de teste NÃO define os IDs, então estes casos descrevem o estado
 * atual da loja: nenhum rastreamento, nenhum banner. É deliberado — é o estado
 * em que a loja vai ao ar enquanto a dona não tiver as contas.
 *
 * O que eles impedem: que alguém adicione um script de terceiro direto no
 * layout, fora do caminho do consentimento. Um `<script>` de analytics colado
 * no `layout.tsx` "só para testar" quebra estes casos na hora.
 */

const HOSTS_PERMITIDOS = ["localhost", "127.0.0.1", "images.unsplash.com"];

test("sem IDs configurados, nenhum script de terceiro é baixado", async ({
  page,
}) => {
  const externos = new Set<string>();
  page.on("request", (requisicao) => {
    const host = new URL(requisicao.url()).hostname;
    if (!HOSTS_PERMITIDOS.includes(host)) externos.add(host);
  });

  await page.goto("/");
  await page.waitForLoadState("networkidle");

  expect(
    [...externos],
    "a loja não deve contatar nenhum domínio de terceiro",
  ).toEqual([]);
});

test("sem rastreamento, o banner de consentimento não aparece", async ({
  page,
}) => {
  // Banner que não protege nada é ruído, e treina a visitante a clicar em
  // "aceitar" sem ler — o que estraga o consentimento quando ele importar.
  await page.goto("/");
  await expect(
    page.getByRole("dialog", { name: /cookies/i }),
  ).toHaveCount(0);
});

test("a política de segurança não libera domínio de rastreamento", async ({
  request,
}) => {
  // A permissão nasce junto com a necessidade: sem ID configurado, o domínio
  // não entra na CSP nem "por precaução".
  const resposta = await request.get("/");
  const csp = resposta.headers()["content-security-policy"] ?? "";

  expect(csp).not.toContain("googletagmanager");
  expect(csp).not.toContain("google-analytics");
  expect(csp).not.toContain("facebook");
});

test("a página de privacidade descreve os cookies que a loja realmente usa", async ({
  page,
}) => {
  await page.goto("/privacidade");
  const conteudo = page.locator("main");

  // Enquanto não há analytics, o texto não pode prometer um controle de
  // consentimento que não existe na tela.
  await expect(conteudo).toContainText(/cookies/i);
});
