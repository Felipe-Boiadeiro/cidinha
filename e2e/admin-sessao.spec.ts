import { test, expect } from "@playwright/test";
import { entrarNoPainel, SENHA_DO_PAINEL } from "./apoio/painel";

/**
 * Sessão do painel.
 *
 * O que estes casos protegem: a partir do momento em que o painel escreve no
 * catálogo, a sessão é a única coisa entre a internet e o botão de excluir.
 * As funções de assinatura têm teste próprio em `src/lib/admin-session.test.ts`;
 * aqui se prova a LIGAÇÃO — que o proxy barra, que o cookie chega, que sair
 * realmente sai.
 *
 * Depende de `ADMIN_PASSWORD` estar definida no webServer do
 * `playwright.config.ts`.
 */

test("sem sessão, o painel manda para a tela de entrar", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/entrar/);
  await expect(page.getByRole("heading", { name: /painel da cidinha/i })).toBeVisible();
});

test("sem sessão, nenhuma rota interna do painel se abre", async ({ page }) => {
  // Uma rota barrada e outra aberta seria pior que nenhuma barreira, porque
  // ninguém procuraria o buraco.
  for (const rota of [
    "/admin/produtos",
    "/admin/categorias",
    "/admin/estoque",
    "/admin/avaliacoes",
    "/admin/marcas",
  ]) {
    await page.goto(rota);
    await expect(page).toHaveURL(/\/admin\/entrar/);
  }
});

test("senha errada é recusada, e a recusa é anunciada", async ({ page }) => {
  await page.goto("/admin/entrar");
  await page.getByLabel("Senha do painel").fill("senha-que-nao-e-a-certa");
  await page.getByRole("button", { name: "Entrar" }).click();

  // Mirado pelo id, não por `getByRole("alert")`: o próprio Next mantém um
  // anunciador de rota com esse papel na página, e o seletor amplo pegaria os
  // dois. O papel continua sendo asserido — é ele que faz o leitor de tela
  // anunciar a recusa sozinho.
  const erro = page.locator("#erro-senha");
  await expect(erro).toBeVisible();
  await expect(erro).toHaveAttribute("role", "alert");
  await expect(erro).toContainText(/senha incorreta/i);

  // Continua fora: recusar e deixar entrar seria o pior dos mundos.
  await expect(page).toHaveURL(/\/admin\/entrar/);
});

test("a recusa não entrega pista sobre a senha certa", async ({ page }) => {
  await page.goto("/admin/entrar");
  await page.getByLabel("Senha do painel").fill("x");
  await page.getByRole("button", { name: "Entrar" }).click();

  const erro = page.locator("#erro-senha");
  await expect(erro).toBeVisible();
  // Nada de "senha muito curta" ou "faltam caracteres": a mensagem é a mesma
  // para todo caso de recusa.
  await expect(erro).not.toContainText(/curta|caracteres|tamanho|formato/i);
});

test("senha certa entra no painel", async ({ page }) => {
  await entrarNoPainel(page);
  await expect(page.getByRole("heading", { name: /visão geral/i })).toBeVisible();
});

test("com sessão, a tela de entrar redireciona para o painel", async ({ page }) => {
  await entrarNoPainel(page);
  await page.goto("/admin/entrar");
  await expect(page).toHaveURL(/\/admin$/);
});

test("o aviso do topo fala de senha única, não de rota aberta", async ({ page }) => {
  await entrarNoPainel(page);

  // Com senha configurada, "rota sem proteção" seria mentira — e aviso falso
  // treina quem opera a ignorar o que está escrito em vermelho.
  await expect(page.getByText(/rota sem proteção/i)).toHaveCount(0);
  await expect(page.getByText(/senha única, sem perfis de acesso/i)).toBeVisible();
});

test("sair encerra a sessão de verdade", async ({ page }) => {
  await entrarNoPainel(page);

  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page).toHaveURL(/\/admin\/entrar/);

  // O teste que importa: voltar para o painel depois de sair não pode entrar.
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/entrar/);
});

test("o cookie de sessão não é legível por script", async ({ page }) => {
  await entrarNoPainel(page);

  // httpOnly é o que impede um XSS de roubar a sessão e sair escrevendo no
  // catálogo. Se algum dia alguém remover a opção, este caso acusa.
  const visivelParaScript = await page.evaluate(() => document.cookie);
  expect(visivelParaScript).not.toContain("cidinha_admin_sessao");

  const cookies = await page.context().cookies();
  const sessao = cookies.find((c) => c.name === "cidinha_admin_sessao");
  expect(sessao).toBeDefined();
  expect(sessao?.httpOnly).toBe(true);
  expect(sessao?.sameSite).toBe("Lax");
});

test("a senha não aparece em lugar nenhum da página", async ({ page }) => {
  await entrarNoPainel(page);
  const html = await page.content();
  expect(html).not.toContain(SENHA_DO_PAINEL);
});
