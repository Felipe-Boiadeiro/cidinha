import { test, expect } from "@playwright/test";

/**
 * Páginas institucionais — o que a lei exige que exista e funcione.
 *
 * Estes casos não julgam a redação (que ainda precisa de validação jurídica,
 * como as próprias páginas avisam). Julgam o que é verificável: que a página
 * exista, que o direito legal tenha um caminho de um clique, e que o prazo de
 * resposta esteja declarado.
 */

test.describe("privacidade e LGPD", () => {
  test("o direito de exercer a LGPD tem caminho direto, não instrução vaga", async ({
    page,
  }) => {
    await page.goto("/privacidade");

    // "Basta entrar em contato pelos nossos canais" não é um caminho: obriga
    // a titular a descobrir sozinha por onde. Um direito legal precisa de
    // link, não de orientação.
    const conteudo = page.locator("main");
    await expect(
      conteudo.getByRole("link", { name: /solicitar|fale conosco/i }).first(),
    ).toBeVisible();
  });

  test("o prazo legal de resposta está declarado", async ({ page }) => {
    await page.goto("/privacidade");
    // Art. 19 da LGPD: 15 dias para resposta ao pedido do titular.
    await expect(page.locator("main")).toContainText(/15 dias/i);
  });

  test("as três páginas legais respondem e têm título próprio", async ({
    page,
  }) => {
    for (const [rota, titulo] of [
      ["/privacidade", /privacidade/i],
      ["/trocas", /troca|devolu/i],
      ["/termos", /termos/i],
    ] as const) {
      const resposta = await page.goto(rota);
      expect(resposta?.status(), rota).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        titulo,
      );
    }
  });

  test("cada página legal avisa que o texto ainda não passou por jurídico", async ({
    page,
  }) => {
    // Enquanto a validação não acontecer, esconder isso seria dar ao texto uma
    // autoridade que ele não tem.
    for (const rota of ["/privacidade", "/trocas", "/termos"]) {
      await page.goto(rota);
      await expect(
        page.getByText(/valida(ção|r) jurídica/i),
        rota,
      ).toBeVisible();
    }
  });
});
