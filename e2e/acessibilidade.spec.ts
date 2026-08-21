import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Auditoria automatizada de acessibilidade (RNF05 / SDD §14).
 *
 * O axe cobre o que é verificável por máquina: contraste, rótulos, ordem de
 * headings, atributos ARIA, alternativa textual. O que ele NÃO cobre — ordem
 * de foco fazer sentido, texto alternativo ser *correto*, conteúdo ser
 * compreensível — está registrado em docs/qualidade/acessibilidade.md e
 * precisa de conferência humana.
 *
 * O limiar é zero violações `serious` e `critical`. Quando uma aparecer, o
 * caminho é corrigir o código — nunca afrouxar o teste.
 */

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

const ROTAS = [
  { nome: "Home", url: "/" },
  { nome: "Catálogo", url: "/catalogo" },
  { nome: "Catálogo filtrado", url: "/catalogo?marca=natura&sort=menor-preco" },
  { nome: "Catálogo vazio", url: "/catalogo?marca=vult&preco=acima-350" },
  { nome: "Categoria", url: "/categoria/skincare" },
  { nome: "Marca", url: "/marca/natura" },
  { nome: "Produto", url: "/produto/deo-parfum-essencia-ambar" },
  { nome: "Busca com resultado", url: "/busca?q=serum" },
  { nome: "Busca sem resultado", url: "/busca?q=zzzz" },
  { nome: "Favoritos vazio", url: "/favoritos" },
  { nome: "Marcas", url: "/marcas" },
  { nome: "Categorias", url: "/categorias" },
  { nome: "Presentes", url: "/presentes" },
  { nome: "Promoções", url: "/promocoes" },
  { nome: "Sobre", url: "/sobre" },
  { nome: "Contato", url: "/contato" },
  { nome: "FAQ", url: "/faq" },
  { nome: "Em breve", url: "/carrinho" },
  { nome: "404", url: "/pagina-que-nao-existe" },
  // O painel administrativo segue a mesma régua de acessibilidade da loja:
  // ADR-010 permite divergir no visual, não nos princípios técnicos.
  { nome: "Admin — visão geral", url: "/admin" },
  { nome: "Admin — produtos", url: "/admin/produtos" },
  { nome: "Admin — detalhe do produto", url: "/admin/produtos/deo-parfum-essencia-ambar" },
  { nome: "Admin — estoque", url: "/admin/estoque" },
  { nome: "Admin — categorias", url: "/admin/categorias" },
  { nome: "Admin — marcas", url: "/admin/marcas" },
];

for (const rota of ROTAS) {
  test(`${rota.nome} sem violações de acessibilidade`, async ({ page }) => {
    await page.goto(rota.url);

    const resultado = await new AxeBuilder({ page })
      .withTags(TAGS)
      .analyze();

    const graves = resultado.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );

    // Mensagem detalhada: sem isso o relatório só diz "esperava 0, veio 2".
    const detalhe = graves
      .map(
        (v) =>
          `\n[${v.impact}] ${v.id}: ${v.help}\n  ${v.nodes
            .slice(0, 3)
            .map((n) => n.target.join(" "))
            .join("\n  ")}`,
      )
      .join("\n");

    expect(graves, `Violações em ${rota.nome}:${detalhe}`).toHaveLength(0);
  });
}

test("o drawer de navegação mobile devolve o foco ao fechar", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "O drawer só existe no viewport mobile");

  await page.goto("/");

  const abrir = page.getByRole("button", { name: /abrir menu/i });
  await abrir.click();

  const fechar = page.getByRole("button", { name: /fechar menu/i });
  await expect(fechar).toBeVisible();
  await fechar.click();

  // Devolver o foco a quem abriu é o que impede a pessoa que navega por
  // teclado de ser jogada para o topo do documento.
  await expect(abrir).toBeFocused();
});

test("o drawer de navegação fecha com Escape", async ({ page, isMobile }) => {
  test.skip(!isMobile, "O drawer só existe no viewport mobile");

  await page.goto("/");
  await page.getByRole("button", { name: /abrir menu/i }).click();
  await page.keyboard.press("Escape");

  await expect(page.getByRole("button", { name: /fechar menu/i })).toBeHidden();
});

test("o link de pular para o conteúdo aparece ao focar", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");

  const pular = page.getByRole("link", { name: /pular para o conteúdo/i });
  await expect(pular).toBeFocused();
  await expect(pular).toBeVisible();
});

/**
 * Estrutura de títulos.
 *
 * Roda FORA do filtro WCAG do resto deste arquivo, de propósito.
 * `page-has-heading-one` é classificada pelo axe como boa prática, não como
 * critério WCAG AA — então o filtro por `wcag2aa` nunca a executou, e 8 rotas
 * ficaram sem `h1` nenhum sem que a auditoria acusasse: as 7 institucionais,
 * o catálogo, a busca, favoritos, promoções, presentes, categorias, marcas, e
 * as páginas de categoria e de marca.
 *
 * Ligar `best-practice` inteiro traria dezenas de regras opinativas. Estas
 * duas são estruturais e verificáveis: toda página tem um `h1` que a nomeia, e
 * os níveis descem sem pular degrau.
 */
const REGRAS_DE_TITULO = ["page-has-heading-one", "heading-order"];

for (const rota of ROTAS) {
  test(`${rota.nome} tem estrutura de títulos correta`, async ({ page }) => {
    await page.goto(rota.url);

    const resultado = await new AxeBuilder({ page })
      .withRules(REGRAS_DE_TITULO)
      .analyze();

    const detalhes = resultado.violations
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`)
      .join("\n");

    expect(resultado.violations, `${rota.nome}\n${detalhes}`).toEqual([]);
  });
}
