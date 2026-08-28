import { test, expect } from "@playwright/test";

/**
 * Promessas comerciais que a loja NÃO faz.
 *
 * A dona pediu para tirar parcelamento e frete grátis, e confirmou que o cupom
 * de boas-vindas não existe. Estes casos travam a ausência: um texto desses de
 * volta no site é promessa que a loja não honra na hora da compra.
 *
 * Se algum dia ela passar a oferecer qualquer um deles, é para apagar o caso
 * correspondente aqui de forma deliberada — não para descobrir por acidente.
 */

const ROTAS = [
  "/",
  "/catalogo",
  "/produto/deo-parfum-natura-homem-nos",
  "/presentes",
  "/entrega",
  "/faq",
  "/sobre",
  "/promocoes",
];

for (const rota of ROTAS) {
  test(`${rota} não promete parcelamento`, async ({ page }) => {
    await page.goto(rota);
    const texto = await page.locator("body").innerText();
    expect(texto).not.toMatch(/sem juros/i);
    expect(texto).not.toMatch(/parcel/i);
    expect(texto).not.toMatch(/\d+x de R\$/i);
  });

  test(`${rota} não promete frete grátis`, async ({ page }) => {
    await page.goto(rota);
    const texto = await page.locator("body").innerText();
    expect(texto).not.toMatch(/frete gr[áa]tis/i);
  });

  test(`${rota} não anuncia cupom de boas-vindas`, async ({ page }) => {
    await page.goto(rota);
    const texto = await page.locator("body").innerText();
    expect(texto).not.toMatch(/BEMVINDA/i);
    expect(texto).not.toMatch(/primeira compra/i);
  });
}
