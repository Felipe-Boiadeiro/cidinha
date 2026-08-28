import { describe, it, expect } from "vitest";
import { PHOTO, catalog } from "./catalog-seed";

/**
 * REGRAS SOBRE FOTOGRAFIA DE PRODUTO.
 *
 * Este arquivo nasceu de um erro real: cinco fotos de banco de imagens
 * exibiam marcas de terceiros em letras legíveis — Glossier, Nécessaire,
 * Faberlic, NEAUTHY e MENDER — e estavam anunciadas como produtos de Natura,
 * Eudora e O Boticário. Passou despercebido porque em miniatura o rótulo some.
 *
 * O QUE MUDOU: o catálogo deixou de ser demonstração. Agora são produtos reais
 * do estoque da loja, e nenhum deles foi fotografado ainda. Isso torna a regra
 * antiga ("nenhuma daquelas cinco fotos voltou") pequena demais — o risco não
 * é mais uma foto específica, é a tentação de tapar o buraco com QUALQUER foto
 * de banco.
 *
 * A regra agora é a mais forte possível: produto real não usa foto de banco de
 * imagens. Ou tem a foto do produto, ou não tem foto nenhuma e a loja diz isso.
 *
 * Estes casos não sabem ler uma imagem. O que impedem é o que dá para verificar
 * por código.
 */

/** Bancos de imagem genéricos. Servem para o editorial, nunca para produto. */
const BANCOS_DE_IMAGEM = [
  "images.unsplash.com",
  "images.pexels.com",
  "cdn.pixabay.com",
  "istockphoto.com",
  "shutterstock.com",
];

describe("fotografia de produto", () => {
  it("nenhum produto usa foto de banco de imagens", () => {
    // A alternativa honesta é não ter foto: o card mostra "Foto em breve".
    // Foto de banco num produto de marca real anuncia um item com a imagem
    // de outro — foi o que aconteceu e o que este caso existe para impedir.
    for (const produto of catalog) {
      if (!produto.image) continue;

      for (const banco of BANCOS_DE_IMAGEM) {
        expect(
          produto.image.url,
          `${produto.slug} usa foto de ${banco}`,
        ).not.toContain(banco);
      }
    }
  });

  it("toda foto presente tem texto alternativo descritivo", () => {
    for (const produto of catalog) {
      if (!produto.image) continue;

      expect(produto.image.altText.length, produto.slug).toBeGreaterThan(20);
      // "imagem do produto" e afins não descrevem nada a quem não enxerga.
      expect(produto.image.altText.toLowerCase(), produto.slug).not.toMatch(
        /^(imagem|foto) (do|de) produto/,
      );
    }
  });

  it("toda foto presente tem endereço https", () => {
    for (const produto of catalog) {
      if (!produto.image) continue;
      expect(produto.image.url.startsWith("https://"), produto.slug).toBe(true);
    }
  });

  it("dois produtos nunca compartilham a mesma foto", () => {
    // Duas fotos iguais em produtos diferentes leem como erro de cadastro —
    // e, num catálogo real, significa que uma delas está errada.
    const urls = catalog
      .map((p) => p.image?.url)
      .filter((u): u is string => Boolean(u));

    expect(new Set(urls).size).toBe(urls.length);
  });

  it("as fotos editoriais continuam existindo e são poucas", () => {
    /*
     * `PHOTO` é o acervo EDITORIAL — hero, banner e seção institucional. Não
     * são fotos de produto e não são apresentadas como tal, então seguem sendo
     * de banco de imagens enquanto o estoque não é fotografado.
     *
     * O teto existe para que ninguém volte a acumular fotos aqui e passe a
     * usá-las como se fossem produto: é assim que o problema original começou.
     */
    const editoriais = Object.values(PHOTO);
    expect(editoriais.length).toBeGreaterThan(0);
    expect(editoriais.length).toBeLessThanOrEqual(5);
  });
});
