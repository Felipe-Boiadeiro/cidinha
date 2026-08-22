import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { entrarNoPainel } from "./apoio/painel";

interface Rota {
  nome: string;
  url: string;
  /** Rota do painel: precisa de sessão, senão cai no login. */
  comSessao?: boolean;
}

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

const ROTAS: Rota[] = [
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
  //
  // `comSessao` não é detalhe de configuração: sem entrar, TODAS estas rotas
  // redirecionam para o login, e o axe passaria a auditar a tela de entrada
  // seis vezes seguidas. Os testes continuariam verdes, provando nada sobre
  // as telas que dizem cobrir.
  { nome: "Admin — entrar", url: "/admin/entrar" },
  { nome: "Admin — visão geral", url: "/admin", comSessao: true },
  { nome: "Admin — produtos", url: "/admin/produtos", comSessao: true },
  { nome: "Admin — detalhe do produto", url: "/admin/produtos/deo-parfum-essencia-ambar", comSessao: true },
  { nome: "Admin — estoque", url: "/admin/estoque", comSessao: true },
  { nome: "Admin — categorias", url: "/admin/categorias", comSessao: true },
  { nome: "Admin — marcas", url: "/admin/marcas", comSessao: true },
  // Telas de escrita. Sem banco elas renderizam o formulário desabilitado,
  // que é justamente o estado em que a maioria das pessoas vai encontrá-las —
  // e um formulário desabilitado tem os mesmos deveres de rótulo e contraste.
  { nome: "Admin — novo produto", url: "/admin/produtos/novo", comSessao: true },
  { nome: "Admin — nova categoria", url: "/admin/categorias/nova", comSessao: true },
  { nome: "Admin — editar categoria", url: "/admin/categorias/cat-1", comSessao: true },
];

/**
 * Abre a rota e GARANTE que é ela que está na tela.
 *
 * TRAVA CONTRA AUDITORIA FANTASMA: se a rota redirecionar, o axe analisa a
 * página de destino e o teste passa sem ter olhado o que promete olhar. Foi
 * exatamente o que aconteceu quando a senha do painel entrou — as seis rotas
 * de /admin passaram a cair no login, e a suíte seguiu verde.
 *
 * Vive aqui, e não dentro de um dos laços, porque os DOIS auditam a mesma
 * lista. A correção em um só deixaria o outro cego.
 */
async function abrirRota(page: Page, rota: Rota) {
  if (rota.comSessao) await entrarNoPainel(page);

  await page.goto(rota.url);

  const esperado = new URL(rota.url, "http://localhost:3000");
  const atual = new URL(page.url());
  expect(
    atual.pathname + atual.search,
    `${rota.nome} redirecionou: a auditoria olharia a página errada`,
  ).toBe(esperado.pathname + esperado.search);
}

for (const rota of ROTAS) {
  test(`${rota.nome} sem violações de acessibilidade`, async ({ page }) => {
    await abrirRota(page, rota);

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
    await abrirRota(page, rota);

    const resultado = await new AxeBuilder({ page })
      .withRules(REGRAS_DE_TITULO)
      .analyze();

    const detalhes = resultado.violations
      .map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`)
      .join("\n");

    expect(resultado.violations, `${rota.nome}\n${detalhes}`).toEqual([]);
  });
}
