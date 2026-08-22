import { expect, type Page } from "@playwright/test";

/**
 * Apoio para os testes do painel.
 *
 * A senha precisa ser a MESMA definida em `playwright.config.ts`, no `env` do
 * webServer. Ficam separadas porque o config configura o servidor e este
 * arquivo dirige o navegador — mas divergir uma da outra quebra tudo de uma
 * vez, então o valor está escrito por extenso nos dois lugares em vez de
 * escondido numa variável de ambiente que ninguém vê.
 */
export const SENHA_DO_PAINEL = "senha-de-teste-do-playwright";

/** Entra no painel e só volta quando a sessão existe de fato. */
export async function entrarNoPainel(page: Page): Promise<void> {
  await page.goto("/admin/entrar");
  await page.getByLabel("Senha do painel").fill(SENHA_DO_PAINEL);
  await page.getByRole("button", { name: "Entrar" }).click();

  // Espera o redirecionamento concluir. Sem isto, o teste seguinte navegaria
  // no meio do POST e cairia de volta no login sem motivo aparente.
  await expect(page).toHaveURL(/\/admin$/);
}
