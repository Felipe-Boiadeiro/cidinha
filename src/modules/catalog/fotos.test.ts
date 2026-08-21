import { describe, it, expect } from "vitest";
import { PHOTO, catalog } from "./catalog-seed";
import { categories } from "./repository/seed-repository";

/**
 * Regras sobre a fotografia provisória do catálogo.
 *
 * Cinco fotos exibiam marcas de terceiros em letras legíveis — Glossier,
 * Nécessaire, Faberlic, NEAUTHY e MENDER — e estavam sendo vendidas como
 * produtos de Natura, Eudora e O Boticário. O problema passou despercebido
 * porque em miniatura o texto do rótulo some; só apareceu ao abrir as imagens
 * em tamanho grande.
 *
 * Estes casos não sabem ler uma imagem. O que eles impedem é o que dá para
 * verificar por código: que aquelas fotos específicas voltem, e que a
 * repetição inevitável (10 fotos para 18 produtos) apareça dentro de uma mesma
 * categoria, onde duas imagens iguais lado a lado ficariam evidentes.
 */

/** IDs removidos por exibirem nome de marca de terceiros. */
const BANIDAS = [
  "1585652757141-8837d676fac8", // Glossier
  "1620916566398-39f1143ab7be", // Nécessaire
  "1615397349754-cfa2066a298e", // Faberlic / Bioglow
  "1601049541289-9b1b7bbbfe19", // NEAUTHY
  "1612817288484-6f916006741a", // MENDER, também estampando "CBD"
];

describe("fotografia do catálogo", () => {
  it("nenhuma foto com marca de terceiros voltou ao catálogo de IDs", () => {
    const emUso = Object.values(PHOTO) as string[];
    for (const banida of BANIDAS) {
      expect(emUso, `${banida} exibe marca de terceiros`).not.toContain(banida);
    }
  });

  it("nenhuma URL de produto aponta para uma foto banida", () => {
    for (const produto of catalog) {
      for (const banida of BANIDAS) {
        expect(produto.image.url, produto.slug).not.toContain(banida);
      }
    }
  });

  it("dois produtos da mesma categoria nunca compartilham a mesma foto", () => {
    // Com 10 fotos para 18 produtos a repetição é inevitável, mas ela precisa
    // cair em categorias diferentes: numa página de categoria, duas imagens
    // iguais lado a lado leem como erro de cadastro.
    for (const categoria of categories) {
      const daCategoria = catalog.filter((p) => p.categorySlug === categoria.slug);
      const urls = daCategoria.map((p) => p.image.url);
      expect(
        new Set(urls).size,
        `categoria "${categoria.slug}" repete foto entre ${daCategoria.map((p) => p.slug).join(", ")}`,
      ).toBe(urls.length);
    }
  });

  it("todo produto tem texto alternativo descritivo", () => {
    for (const produto of catalog) {
      expect(produto.image.altText.length, produto.slug).toBeGreaterThan(20);
      // "imagem do produto" e afins não descrevem nada a quem não enxerga.
      expect(produto.image.altText.toLowerCase(), produto.slug).not.toMatch(
        /^(imagem|foto) (do|de) produto/,
      );
    }
  });
});
