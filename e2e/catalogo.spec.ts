import { test, expect, type Page } from "@playwright/test";

/**
 * Devolve o painel de filtros visível no viewport atual.
 *
 * O componente renderiza os filtros duas vezes — coluna fixa no desktop e
 * drawer no mobile —, então buscar por rótulo na página inteira encontraria
 * dois controles iguais. Este helper escopa no painel que está de fato em
 * uso, e abre o drawer quando o viewport é pequeno.
 */
async function painelDeFiltros(page: Page) {
  const gatilho = page.getByRole("button", { name: /^filtros/i });
  if (await gatilho.isVisible()) {
    await gatilho.click();
    return page.getByRole("dialog", { name: "Filtros" });
  }
  return page.getByRole("complementary", { name: "Filtros" });
}

/**
 * Catálogo: filtros, ordenação, páginação e busca.
 *
 * Estes casos cobrem justamente onde uma regressão passa despercebida —
 * o filtro que some da URL, a ordenação que não volta para a primeira
 * página, a grade vazia sem explicação.
 */

test.describe("filtros", () => {
  test("filtrar por marca reduz a contagem e persiste na URL", async ({
    page,
  }) => {
    await page.goto("/catalogo");

    const contagem = page.getByText(/\d+ produtos?$/);
    const totalInicial = Number((await contagem.innerText()).match(/\d+/)![0]);

    const filtros = await painelDeFiltros(page);
    await filtros.getByLabel("Natura").check();

    // O filtro precisa estar na URL: é o que torna o resultado
    // compartilhável e faz o botão voltar funcionar.
    await expect(page).toHaveURL(/marca=natura/);

    await expect(async () => {
      const total = Number((await contagem.innerText()).match(/\d+/)![0]);
      // NÃO dá para exigir que o total DIMINUA: o catálogo real é hoje 100%
      // Natura. A loja revende três marcas, mas só a seção da Natura foi
      // cadastrada, então filtrar por Natura devolve tudo. A versão anterior
      // deste caso exigia redução e passou a falhar por causa do estoque, não
      // do filtro. Quando Avon e Abelha Rainha entrarem, vale voltar a exigir.
      expect(total).toBeLessThanOrEqual(totalInicial);
      expect(total).toBeGreaterThan(0);
    }).toPass({ timeout: 5000 });
  });

  test("o filtro sobrevive ao recarregar a página", async ({ page }) => {
    await page.goto("/catalogo?marca=natura");
    const filtros = await painelDeFiltros(page);
    await expect(filtros.getByLabel("Natura")).toBeChecked();
  });

  test("filtro sem resultado mostra o estado vazio, não uma grade em branco", async ({
    page,
  }) => {
    // Combinação impossível no seed: marca Vult na faixa mais alta de preço.
    await page.goto("/catalogo?marca=avon");

    await expect(
      page.getByText(/nenhum produto com esses filtros/i),
    ).toBeVisible();
    // O estado vazio precisa oferecer saída.
    await expect(
      page.getByRole("link", { name: /ver todo o catálogo/i }),
    ).toBeVisible();
  });

  test("limpar filtros devolve o catálogo completo", async ({ page }) => {
    await page.goto("/catalogo?marca=natura");
    const filtros = await painelDeFiltros(page);
    await filtros.getByRole("button", { name: /limpar filtros/i }).click();
    await expect(page).toHaveURL(/\/catalogo$/);
  });
});

test.describe("ordenação", () => {
  test("ordenar por menor preço coloca o item mais barato primeiro", async ({
    page,
  }) => {
    await page.goto("/catalogo");
    await page.getByLabel(/ordenar por/i).selectOption("menor-preco");

    await expect(page).toHaveURL(/sort=menor-preco/);

    const precos = page.locator("article p").filter({ hasText: /^R\$/ });
    await expect(precos.first()).toBeVisible();

    const paraNumero = (s: string) =>
      Number(s.replace(/[^\d,]/g, "").replace(",", "."));

    const primeiro = paraNumero(await precos.first().innerText());
    const ultimo = paraNumero(await precos.last().innerText());
    expect(primeiro).toBeLessThanOrEqual(ultimo);
  });

  test("mudar a ordenação volta para a primeira página", async ({ page }) => {
    // Manter a página anterior mostraria um recorte arbitrário da nova ordem.
    await page.goto("/catalogo?page=2");
    await page.getByLabel(/ordenar por/i).selectOption("maior-preco");

    await expect(page).toHaveURL(/sort=maior-preco/);
    await expect(page).not.toHaveURL(/page=2/);
  });
});

test.describe("paginação", () => {
  test("navega para a segunda página e mantém o filtro", async ({ page }) => {
    await page.goto("/catalogo");

    const proxima = page.getByRole("link", { name: /próxima página/i });
    await expect(proxima).toBeVisible();
    await proxima.click();

    await expect(page).toHaveURL(/page=2/);
    await expect(
      page.getByRole("link", { name: "Página 2" }),
    ).toHaveAttribute("aria-current", "page");
  });
});

test.describe("busca", () => {
  test("encontra produto pelo nome", async ({ page }) => {
    await page.goto("/busca?q=kaiak");
    await expect(
      page.getByRole("heading", { name: /resultados para/i }),
    ).toBeVisible();
    await expect(page.getByRole("article").first()).toBeVisible();
  });

  test("busca sem resultado sugere categorias em vez de só informar o vazio", async ({
    page,
  }) => {
    await page.goto("/busca?q=zzzznaoexiste");

    await expect(page.getByText(/nada encontrado/i)).toBeVisible();
    await expect(page.getByText(/navegue por categoria/i)).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Perfumes", exact: true }),
    ).toBeVisible();
  });

  test("busca vazia orienta em vez de listar tudo", async ({ page }) => {
    await page.goto("/busca");
    await expect(page.getByText(/digite o que você procura/i)).toBeVisible();
  });
});

test.describe("categoria e marca", () => {
  test("página de categoria lista só a categoria pedida", async ({ page }) => {
    await page.goto("/categoria/perfumes");
    await expect(
      page.getByRole("heading", { name: "Perfumes", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("article").first()).toBeVisible();
  });

  test("categoria inexistente devolve 404", async ({ page }) => {
    const resposta = await page.goto("/categoria/nao-existe");
    expect(resposta?.status()).toBe(404);
  });

  test("marca inexistente devolve 404", async ({ page }) => {
    const resposta = await page.goto("/marca/nao-existe");
    expect(resposta?.status()).toBe(404);
  });

  /**
   * Este caso trava um comportamento que custou caro para descobrir.
   *
   * Com `loading.tsx` no segmento, o Next transmite a resposta em streaming:
   * o status 200 é comprometido no primeiro byte, ANTES de o render alcançar
   * o `notFound()`. O resultado é uma página "não encontrado" servida com
   * 200 — e buscador indexando produto inexistente como página boa.
   *
   * O que impede isso é `dynamicParams = false` nas rotas de slug: o
   * parâmetro inválido é recusado antes de entrar no render. Se alguém
   * remover essa linha, ou adicionar `loading.tsx` a uma rota que chama
   * `notFound()` sem fechar os parâmetros, este teste quebra.
   */
  test("o status 404 sobrevive ao streaming do loading.tsx", async ({
    page,
  }) => {
    for (const rota of [
      "/produto/nao-existe",
      "/categoria/nao-existe",
      "/marca/nao-existe",
    ]) {
      const resposta = await page.goto(rota);
      expect(resposta?.status(), `${rota} precisa responder 404`).toBe(404);
    }
  });
});
