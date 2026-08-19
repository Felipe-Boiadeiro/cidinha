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

test("página de produto expõe preço, parcelamento e trilha de navegação", async ({
  page,
}) => {
  await page.goto("/produto/deo-parfum-essencia-ambar");

  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Deo Parfum Essência Âmbar",
  );

  // Preço e parcelamento — informação comercial central.
  // Escopado no <main>: a barra promocional do topo também cita "R$199",
  // e no mobile esse trecho está oculto.
  const conteudo = page.locator("main");
  await expect(conteudo.getByText(/R\$\s?\d/).first()).toBeVisible();
  await expect(conteudo.getByText(/sem juros/i).first()).toBeVisible();

  const trilha = page.getByRole("navigation", { name: /trilha/i });
  await expect(trilha).toBeVisible();
  await expect(trilha.getByRole("link", { name: "Início" })).toBeVisible();
});

test("trocar a variação atualiza o preço exibido", async ({ page }) => {
  await page.goto("/produto/deo-parfum-essencia-ambar");

  const precos = page.locator("p").filter({ hasText: /^R\$/ });
  const precoInicial = await precos.first().innerText();

  // Este produto tem variações com preços diferentes no seed.
  await page.getByText("75ml", { exact: true }).click();

  await expect(async () => {
    expect(await precos.first().innerText()).not.toBe(precoInicial);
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
