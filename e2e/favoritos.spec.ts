import { test, expect } from "@playwright/test";

/**
 * Favoritos.
 *
 * A store compartilhada (`useSyncExternalStore`) existe exatamente para que
 * favoritar num card atualize o contador do cabeçalho. Se alguém trocar isso
 * por `useState` local, tudo continua "funcionando" na aparência e o
 * contador para de responder — por isso este é o caso mais importante aqui.
 */

test("favoritar num card atualiza o contador do cabeçalho", async ({ page }) => {
  await page.goto("/catalogo");

  const linkFavoritos = page.getByRole("link", { name: /favoritos/i });
  // Sem nada salvo, o contador não deve existir.
  await expect(linkFavoritos.locator("span").first()).toHaveCount(0);

  await page
    .getByRole("button", { name: /adicionar .* aos favoritos/i })
    .first()
    .click();

  await expect(linkFavoritos).toContainText("1");
});

test("o favorito sobrevive ao recarregar a página", async ({ page }) => {
  await page.goto("/catalogo");

  await page
    .getByRole("button", { name: /adicionar .* aos favoritos/i })
    .first()
    .click();

  await page.reload();

  await expect(
    page.getByRole("link", { name: /favoritos/i }),
  ).toContainText("1");
});

test("desfavoritar volta o contador para zero", async ({ page }) => {
  await page.goto("/catalogo");

  const botao = page
    .getByRole("button", { name: /adicionar .* aos favoritos/i })
    .first();
  await botao.click();

  const remover = page
    .getByRole("button", { name: /remover .* dos favoritos/i })
    .first();
  await remover.click();

  await expect(
    page.getByRole("link", { name: /favoritos/i }).locator("span").first(),
  ).toHaveCount(0);
});

test("a página de favoritos lista o que foi salvo", async ({ page }) => {
  await page.goto("/catalogo");

  const primeiroCard = page.getByRole("article").first();
  const nomeProduto = await primeiroCard.getByRole("heading").innerText();

  await primeiroCard
    .getByRole("button", { name: /adicionar .* aos favoritos/i })
    .click();

  await page.goto("/favoritos");

  await expect(page.getByText(/1 produto salvo/i)).toBeVisible();
  await expect(
    page.getByRole("link", { name: nomeProduto }).first(),
  ).toBeVisible();
});

test("favoritos vazio explica o que fazer", async ({ page }) => {
  await page.goto("/favoritos");

  await expect(page.getByText(/ainda não salvou nada/i)).toBeVisible();
  await expect(
    page.getByRole("link", { name: /explorar o catálogo/i }),
  ).toBeVisible();
});
