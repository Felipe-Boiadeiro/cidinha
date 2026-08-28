import { test, expect } from "@playwright/test";
import { entrarNoPainel } from "./apoio/painel";

/**
 * Painel administrativo.
 *
 * O formulário desabilitado não é cosmético e precisa de teste: existe para
 * não enganar quem opera — se alguém o habilitar por engano antes de haver
 * onde gravar, o painel passa a mentir sobre persistência.
 *
 * O aviso do topo mudou de dono: agora que existe senha, ele é sobre a
 * sessão, e vive em `admin-sessao.spec.ts` junto com o resto da autenticação.
 *
 * Todo caso aqui entra no painel primeiro. Antes da senha isso era
 * desnecessário, e é justamente essa a diferença que a Tarefa 1 introduziu.
 */

test.beforeEach(async ({ page }) => {
  await entrarNoPainel(page);
});

test("o painel não é indexável", async ({ page }) => {
  await page.goto("/admin");
  const robots = page.locator('meta[name="robots"]');
  await expect(robots).toHaveAttribute("content", /noindex/);
});

test("a visão geral mostra métricas reais do catálogo", async ({ page }) => {
  await page.goto("/admin");

  await expect(page.getByRole("heading", { name: /visão geral/i })).toBeVisible();

  // Os quatro cartões de métrica precisam existir. "Produtos" aparece também
  // na navegação lateral, então a asserção mira o conteúdo principal.
  const principal = page.getByRole("main");
  await expect(principal.getByText(/ticket médio/i)).toBeVisible();
  await expect(principal.getByText(/em promoção/i)).toBeVisible();
  await expect(principal.getByText(/receita parada/i)).toBeVisible();

  // O ticket médio precisa ser um valor em Real, não um placeholder.
  await expect(principal.getByText(/R\$\s?\d+,\d{2}/).first()).toBeVisible();
});

test("a listagem de produtos lista o catálogo e filtra por estoque", async ({
  page,
}) => {
  await page.goto("/admin/produtos");

  const linhas = page.locator("tbody tr");
  const totalGeral = await linhas.count();
  expect(totalGeral).toBeGreaterThan(0);

  await page.getByRole("link", { name: "Sem estoque" }).click();
  await expect(page).toHaveURL(/estoque=sem/);

  const filtradas = await page.locator("tbody tr").count();
  expect(filtradas).toBeLessThan(totalGeral);
  // Toda linha restante precisa estar esgotada.
  await expect(page.getByText("Disponível")).toHaveCount(0);
});

test("sem banco, o formulário fica desabilitado e diz o que destravar", async ({
  page,
}) => {
  // A suíte roda COM senha e SEM banco. O motivo exibido precisa ser o do
  // banco — dizer só "edição indisponível" deixaria quem for configurar o
  // ambiente sem saber o que falta.
  await page.goto("/admin/produtos/deo-parfum-natura-homem-nos");

  await expect(page.getByText(/DATABASE_URL/)).toBeVisible();

  // O formulário existe e nenhum campo aceita digitação — a tela não pode dar
  // a impressão de que salva.
  await expect(page.getByLabel("Nome")).toBeDisabled();
  await expect(page.getByLabel("Preço normal")).toBeDisabled();

  // E não oferece salvar: um botão desabilitado ainda sugere que existe um
  // caminho, e aqui não existe.
  await expect(
    page.getByRole("button", { name: /salvar|criar produto/i }),
  ).toHaveCount(0);
});

test("navegar do painel para a loja funciona", async ({ page }) => {
  await page.goto("/admin");
  // O link existe nos dois layouts (lista no mobile, rodapé no desktop);
  // só um está visível por vez.
  await page.getByRole("link", { name: /voltar para a loja/i }).first().click();
  await expect(page).toHaveURL(/localhost:3000\/$/);
});

test.describe("moderação de avaliações", () => {
  test("a tela explica por que está vazia, em vez de só mostrar nada", async ({
    page,
  }) => {
    await page.goto("/admin/avaliacoes");
    await expect(page.getByText(/nenhuma avaliação ainda/i)).toBeVisible();
    // Estado vazio precisa dizer o que muda a situação, não só constatar.
    await expect(page.getByText(/assim que a primeira chegar/i)).toBeVisible();
  });

  test("a tela diz por que aprovar e rejeitar não funcionam ainda", async ({
    page,
  }) => {
    // Mesmo tratamento do formulário de produto: sem banco não existe
    // gravar, e a tela precisa dizer isso em vez de fingir que salva.
    await page.goto("/admin/avaliacoes");
    await expect(page.getByText(/depende do banco de dados/i)).toBeVisible();
  });

  test("a moderação está na navegação do painel", async ({ page }) => {
    await page.goto("/admin");
    await expect(
      page.getByRole("link", { name: "Avaliações" }).first(),
    ).toBeVisible();
  });
});
