import { test, expect } from "@playwright/test";

/**
 * Avaliações na página de produto.
 *
 * A loja está abrindo e ainda não recebeu nenhuma avaliação. Estes casos
 * travam o estado honesto: a página diz que não há avaliação em vez de exibir
 * uma nota zerada, e nada no site afirma avaliação que não existe.
 */

const PRODUTO = "/produto/deo-parfum-natura-homem-nos";

test.describe("avaliações", () => {
  test("produto sem avaliação mostra o estado vazio, não nota zerada", async ({
    page,
  }) => {
    await page.goto(PRODUTO);
    await expect(
      page.getByRole("heading", { name: "Avaliações" }),
    ).toBeVisible();
    await expect(page.getByText(/ainda não recebeu avaliações/i)).toBeVisible();
  });

  test("o estado vazio não oferece um caminho que não existe", async ({
    page,
  }) => {
    // Sem login nem verificação de compra (Fase 2/3), um botão "avaliar" seria
    // um controle morto na vitrine.
    await page.goto(PRODUTO);
    await expect(page.getByRole("button", { name: /avaliar/i })).toHaveCount(0);
  });

  test("o JSON-LD não afirma avaliação que não existe", async ({ page }) => {
    // aggregateRating fabricado é tratado como spam pelas diretrizes de dados
    // estruturados e põe o domínio da loja em risco.
    await page.goto(PRODUTO);
    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .first()
      .textContent();
    expect(jsonLd).toContain('"@type":"Product"');
    expect(jsonLd).not.toContain("aggregateRating");
  });

  test("nenhum card do catálogo exibe estrela enquanto não houver avaliação", async ({
    page,
  }) => {
    await page.goto("/catalogo");
    await expect(page.getByRole("article").first()).toBeVisible();
    await expect(page.getByText(/\d,\d\s*·\s*\d+ avaliaç/)).toHaveCount(0);
  });

  test('a ordenação não oferece "Melhor avaliados"', async ({ page }) => {
    await page.goto("/catalogo");
    const opcoes = await page.getByLabel(/ordenar por/i).innerText();
    expect(opcoes).not.toMatch(/melhor avaliados/i);
  });
});
