import { describe, it, expect } from "vitest";
import type { CatalogRepository } from "./contract";

/**
 * Suíte única aplicada a TODA implementação de `CatalogRepository`.
 *
 * Este arquivo não é `.test.ts` de propósito: ele não roda sozinho, é
 * importado por quem tem uma implementação para submeter. `seed-repository`
 * roda sempre; `prisma-repository` só quando existe banco.
 *
 * O ponto de existir uma suíte só: seed e Postgres não podem divergir em
 * silêncio. Se o Prisma devolver preço como Decimal em vez de number, ou a
 * categoria inexistente lançar em vez de devolver lista vazia, quebra aqui.
 */
export function verificarContrato(
  nome: string,
  criar: () => Promise<CatalogRepository>,
) {
  describe(`CatalogRepository: ${nome}`, () => {
    it("devolve produtos com todos os campos que a vitrine consome", async () => {
      const repo = await criar();
      const produtos = await repo.getAllProducts();

      expect(produtos.length).toBeGreaterThan(0);

      for (const p of produtos) {
        expect(p.id, `${p.slug}: id`).toBeTruthy();
        expect(p.slug, "slug").toBeTruthy();
        expect(p.name, `${p.slug}: name`).toBeTruthy();
        expect(p.brandName, `${p.slug}: brandName`).toBeTruthy();
        expect(p.brandSlug, `${p.slug}: brandSlug`).toBeTruthy();
        expect(p.categorySlug, `${p.slug}: categorySlug`).toBeTruthy();
        expect(p.variantLabel, `${p.slug}: variantLabel`).toBeTruthy();

        // `number`, não Decimal: deixar o Decimal do Prisma vazar quebraria
        // `formatPrice` de forma silenciosa, exibindo "[object Object]".
        expect(typeof p.price, `${p.slug}: price é number`).toBe("number");
        expect(p.price, `${p.slug}: price > 0`).toBeGreaterThan(0);
        expect(Number.isFinite(p.price), `${p.slug}: price finito`).toBe(true);

        // A FOTO É OPCIONAL: a loja abriu com produtos ainda não
        // fotografados. O que o contrato exige é coerência — se houver foto,
        // ela precisa ter endereço e texto alternativo, nunca meio preenchida.
        if (p.image) {
          expect(p.image.url, `${p.slug}: image.url`).toBeTruthy();
          expect(typeof p.image.altText, `${p.slug}: altText`).toBe("string");
        }

        expect(typeof p.inStock, `${p.slug}: inStock`).toBe("boolean");
      }
    });

    it("preço promocional, quando existe, é menor que o cheio", async () => {
      const repo = await criar();
      for (const p of await repo.getAllProducts()) {
        if (p.promotionalPrice === undefined) continue;
        expect(typeof p.promotionalPrice).toBe("number");
        expect(p.promotionalPrice, `${p.slug}`).toBeLessThan(p.price);
      }
    });

    it("slug inexistente devolve null em vez de lançar", async () => {
      const repo = await criar();
      await expect(
        repo.getProductBySlug("produto-que-nunca-existiu"),
      ).resolves.toBeNull();
    });

    it("o detalhe do produto traz imagens e ao menos uma variação", async () => {
      const repo = await criar();
      const [primeiro] = await repo.getAllProducts();
      const detalhe = await repo.getProductBySlug(primeiro!.slug);

      expect(detalhe).not.toBeNull();
      expect(detalhe!.description).toBeTruthy();
      // SEM exigir que haja foto: o catálogo real entrou sem fotografia, e o
      // contrato não pode obrigar o que a loja ainda não tem. O que ele exige
      // é coerência de cada foto que existir.
      for (const img of detalhe!.images) {
        expect(img.url).toBeTruthy();
        expect(typeof img.altText).toBe("string");
      }

      expect(detalhe!.variants.length).toBeGreaterThan(0);
      for (const v of detalhe!.variants) {
        expect(v.label).toBeTruthy();
        expect(typeof v.price).toBe("number");
      }
    });

    it("filtro por categoria devolve só produtos daquela categoria", async () => {
      const repo = await criar();
      const categorias = await repo.getCategories();
      expect(categorias.length).toBeGreaterThan(0);

      let encontrouAlguma = false;
      for (const c of categorias) {
        const itens = await repo.getProductsByCategory(c.slug);
        if (itens.length > 0) encontrouAlguma = true;
        for (const p of itens) expect(p.categorySlug, c.slug).toBe(c.slug);
      }
      expect(encontrouAlguma, "nenhuma categoria tem produto").toBe(true);
    });

    it("filtro por marca devolve só produtos daquela marca", async () => {
      const repo = await criar();
      const marcas = await repo.getBrands();
      expect(marcas.length).toBeGreaterThan(0);

      let encontrouAlguma = false;
      for (const m of marcas) {
        const itens = await repo.getProductsByBrand(m.slug);
        if (itens.length > 0) encontrouAlguma = true;
        for (const p of itens) expect(p.brandSlug, m.slug).toBe(m.slug);
      }
      expect(encontrouAlguma, "nenhuma marca tem produto").toBe(true);
    });

    it("categoria e marca inexistentes devolvem lista vazia, não erro", async () => {
      const repo = await criar();
      await expect(repo.getProductsByCategory("nao-existe")).resolves.toEqual([]);
      await expect(repo.getProductsByBrand("nao-existe")).resolves.toEqual([]);
    });

    it("todo produto aponta para uma categoria e uma marca que existem", async () => {
      // Sem isto, um produto órfão sumiria da navegação sem ninguém notar:
      // apareceria no catálogo mas nunca na página da categoria dele.
      const repo = await criar();
      const [produtos, categorias, marcas] = await Promise.all([
        repo.getAllProducts(),
        repo.getCategories(),
        repo.getBrands(),
      ]);
      const slugsCategoria = new Set(categorias.map((c) => c.slug));
      const slugsMarca = new Set(marcas.map((m) => m.slug));

      for (const p of produtos) {
        expect(slugsCategoria.has(p.categorySlug), `${p.slug}: categoria órfã`).toBe(true);
        expect(slugsMarca.has(p.brandSlug), `${p.slug}: marca órfã`).toBe(true);
      }
    });

    it("slugs de produto são únicos", async () => {
      // O slug é a chave da URL. Duplicado significa produto inalcançável.
      const repo = await criar();
      const slugs = (await repo.getAllProducts()).map((p) => p.slug);
      expect(new Set(slugs).size, "há slug duplicado").toBe(slugs.length);
    });
  });
}
