import { test, expect } from "@playwright/test";

/**
 * Caminho principal do visitante: Home → catálogo → produto.
 *
 * É o fluxo que o SDD exige cobrir (RNF18). Os seletores são por papel e
 * texto visível, não por classe CSS — assim o teste quebra quando a
 * experiência quebra, e não quando alguém renomeia uma classe do Tailwind.
 */

test("visitante navega da Home até a página de produto", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Cuidados que",
  );

  // O CTA principal do hero leva ao catálogo.
  await page.getByRole("link", { name: /comprar agora/i }).click();
  await expect(page).toHaveURL(/\/catalogo/);

  await expect(
    page.getByRole("heading", { name: /catálogo completo/i }),
  ).toBeVisible();

  // Abre o primeiro produto da grade.
  const primeiroCard = page.getByRole("article").first();
  const nomeProduto = await primeiroCard.getByRole("heading").innerText();
  await primeiroCard.getByRole("link", { name: nomeProduto }).click();

  await expect(page).toHaveURL(/\/produto\//);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    nomeProduto,
  );

  // A página de produto precisa oferecer a ação de compra.
  // `.first()` porque os produtos relacionados também trazem o botão —
  // o primeiro no DOM é o do painel principal.
  await expect(
    page.getByRole("button", { name: /adicionar à sacola/i }).first(),
  ).toBeVisible();
});

test("página de produto expõe preço e trilha de navegação", async ({
  page,
}) => {
  await page.goto("/produto/deo-parfum-essencia-ambar");

  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Deo Parfum Essência Âmbar",
  );

  // Preço — informação comercial central. O parcelamento que este caso
  // cobria saiu do site a pedido da dona; a ausência dele agora é travada
  // por `promessas.spec.ts`, e afirmá-la aqui de novo seria redundante.
  const conteudo = page.locator("main");
  await expect(conteudo.getByText(/R\$\s?\d/).first()).toBeVisible();

  const trilha = page.getByRole("navigation", { name: /trilha/i });
  await expect(trilha).toBeVisible();
  await expect(trilha.getByRole("link", { name: "Início" })).toBeVisible();
});

test("a página abre na variação que o card anunciou", async ({ page }) => {
  // O card do catálogo anuncia o preço do tamanho em `variantLabel` (75ml
  // neste produto). Abrindo em outra variação, quem clicava num card de
  // R$ 189,90 chegava numa página marcando R$ 149,90 — preço diferente do
  // anunciado quebra confiança mesmo quando é mais barato.
  await page.goto("/catalogo");

  const card = page.getByRole("article").filter({ hasText: "Essência Âmbar" });
  const precoNoCard = await card
    .locator("p")
    .filter({ hasText: /^R\$/ })
    .last()
    .innerText();

  await page.goto("/produto/deo-parfum-essencia-ambar");
  const precoNaPagina = await page
    .locator("main p")
    .filter({ hasText: /^R\$/ })
    .nth(1)
    .innerText();

  expect(precoNaPagina.trim()).toBe(precoNoCard.trim());
});

test("trocar a variação atualiza o preço exibido", async ({ page }) => {
  await page.goto("/produto/deo-parfum-essencia-ambar");

  const precos = page.locator("main p").filter({ hasText: /^R\$/ });
  const precoInicial = await precos.nth(1).innerText();

  // 50ml não é a variação inicial (a página abre em 75ml, a anunciada),
  // então clicar nela precisa mudar o preço.
  await page.getByText("50ml", { exact: true }).click();

  await expect(async () => {
    expect(await precos.nth(1).innerText()).not.toBe(precoInicial);
  }).toPass({ timeout: 3000 });
});

test("produto inexistente devolve a página 404 da marca", async ({ page }) => {
  const resposta = await page.goto("/produto/isso-nao-existe");
  expect(resposta?.status()).toBe(404);

  await expect(
    page.getByRole("heading", { name: /saiu de circulação/i }),
  ).toBeVisible();

  // A página de erro precisa oferecer saída, não deixar o visitante preso.
  await expect(
    page.getByRole("link", { name: /ver o catálogo/i }),
  ).toBeVisible();
});
