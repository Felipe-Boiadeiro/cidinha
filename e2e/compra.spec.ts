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
  await page.goto("/produto/deo-parfum-natura-homem-nos");

  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Deo Parfum Natura Homem Nós",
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
  // O card do catálogo anuncia o preço da variação em `variantLabel`.
  // Abrindo em outra, quem clicava num card de R$ 189,90 chegava numa página
  // marcando R$ 149,90 — preço diferente do anunciado quebra confiança mesmo
  // quando é mais barato.
  //
  // Com o catálogo real, cada produto tem UMA variação, então hoje a
  // igualdade é quase trivial. O caso fica: no dia em que um produto ganhar
  // tamanhos diferentes, é ele que acusa se a página abrir na variação errada.
  await page.goto("/catalogo");

  const card = page.getByRole("article").filter({ hasText: "Homem Nós" });
  const precoNoCard = await card
    .locator("p")
    .filter({ hasText: /^R\$/ })
    .last()
    .innerText();

  await page.goto("/produto/deo-parfum-natura-homem-nos");
  const precoNaPagina = await page
    .locator("main p")
    .filter({ hasText: /^R\$/ })
    .nth(1)
    .innerText();

  expect(precoNaPagina.trim()).toBe(precoNoCard.trim());
});

test("trocar a variação atualiza o preço exibido", async ({ page }) => {
  await page.goto("/produto/deo-parfum-natura-homem-nos");

  /*
   * PULA QUANDO NÃO HÁ O QUE TROCAR, e volta sozinho quando houver.
   *
   * O catálogo real tem uma variação por produto: a dona vende cada perfume
   * num tamanho só. Com um botão único não existe troca a exercitar, e um
   * teste que clica num "50ml" inexistente falharia por causa do estoque, não
   * do código.
   *
   * A condição é medida na página, não fixada aqui: no dia em que um produto
   * ganhar tamanhos, este caso volta a rodar sem ninguém lembrar dele.
   */
  const opcoes = page.getByRole("radio");
  const quantas = await opcoes.count();
  test.skip(
    quantas < 2,
    "produto com uma variação só: não há troca para exercitar",
  );

  const precos = page.locator("main p").filter({ hasText: /^R$/ });
  const precoInicial = await precos.nth(1).innerText();

  await opcoes.nth(1).click();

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
