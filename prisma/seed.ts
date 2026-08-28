import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { catalog, productDetails, defaultDetail } from "../src/modules/catalog/catalog-seed";
import { categories, brands } from "../src/modules/catalog/repository/seed-repository";

/**
 * Popula o Postgres a partir da MESMA fonte que a vitrine usa hoje.
 *
 * Ler de `catalog-seed.ts` em vez de manter uma segunda lista é o ponto: duas
 * cópias do catálogo divergiriam, e a comparação entre as duas implementações
 * de repositório deixaria de significar alguma coisa.
 *
 * IDEMPOTENTE por `upsert` no slug — rodar duas vezes não duplica nada. Isso
 * importa porque este script vai ser rodado repetidas vezes durante o
 * desenvolvimento, e um seed que duplica silenciosamente produz contagens
 * erradas em toda métrica do painel.
 *
 * Rodar com: DATABASE_URL=... npm run db:seed
 */

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL não definida. Nada a fazer.");
  process.exit(1);
}

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

/** Peso e dimensões plausíveis para cosmético — usados na cotação de frete. */
const DIMENSOES_PADRAO = { comprimento: 12, largura: 8, altura: 6 };
const PESO_PADRAO_G = 350;

async function main() {
  console.log("Semeando marcas e categorias…");

  const marcasPorSlug = new Map<string, string>();
  for (const m of brands) {
    const registro = await db.brand.upsert({
      where: { slug: m.slug },
      update: { name: m.name, description: m.description },
      create: { name: m.name, slug: m.slug, description: m.description },
    });
    marcasPorSlug.set(m.slug, registro.id);
  }

  const categoriasPorSlug = new Map<string, string>();
  for (const c of categories) {
    const registro = await db.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, iconKey: c.iconKey },
      create: { name: c.name, slug: c.slug, iconKey: c.iconKey },
    });
    categoriasPorSlug.set(c.slug, registro.id);
  }

  console.log(`  ${marcasPorSlug.size} marcas, ${categoriasPorSlug.size} categorias`);
  console.log("Semeando produtos…");

  for (const item of catalog) {
    const brandId = marcasPorSlug.get(item.brandSlug);
    const categoryId = categoriasPorSlug.get(item.categorySlug);

    // Produto órfão entraria no catálogo mas nunca apareceria na página da
    // categoria dele. Falhar alto é melhor que semear um item invisível.
    if (!brandId) throw new Error(`${item.slug}: marca "${item.brandSlug}" não existe`);
    if (!categoryId) throw new Error(`${item.slug}: categoria "${item.categorySlug}" não existe`);

    const detalhe = productDetails[item.slug] ?? defaultDetail;

    const produto = await db.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        description: detalhe.description ?? defaultDetail.description,
        shortDescription: item.shortDescription,
        brandId,
        categoryId,
        status: "active",
        attributes: detalhe.attributes,
      },
      create: {
        name: item.name,
        slug: item.slug,
        description: detalhe.description ?? defaultDetail.description,
        shortDescription: item.shortDescription,
        brandId,
        categoryId,
        status: "active",
        attributes: detalhe.attributes,
      },
    });

    // Uma variação por produto: o seed da vitrine não tem variações próprias,
    // e o modelo de domínio exige que o VENDÁVEL seja a variação, não o
    // produto. O SKU é derivado do slug para o upsert ser estável.
    const sku = `${item.slug}-v1`.toUpperCase();
    const variacao = await db.productVariant.upsert({
      where: { sku },
      update: {
        variantLabel: item.variantLabel,
        price: item.price,
        promotionalPrice: item.promotionalPrice ?? null,
        // Ligada quando ha preço promocional. Sem esta linha o campo nasceria
        // false e as 6 promocoes do seed sumiriam da vitrine em silencio — o
        // default do banco e false de propósito, para não ligar promocao em
        // produto já existente ao aplicar a migration.
        promotionalPriceActive: item.promotionalPrice !== undefined,
      },
      create: {
        productId: produto.id,
        sku,
        variantLabel: item.variantLabel,
        price: item.price,
        promotionalPrice: item.promotionalPrice ?? null,
        // Ligada quando ha preço promocional. Sem esta linha o campo nasceria
        // false e as 6 promocoes do seed sumiriam da vitrine em silencio — o
        // default do banco e false de propósito, para não ligar promocao em
        // produto já existente ao aplicar a migration.
        promotionalPriceActive: item.promotionalPrice !== undefined,
        weightGrams: PESO_PADRAO_G,
        dimensionsCm: DIMENSOES_PADRAO,
      },
    });

    await db.inventory.upsert({
      where: { productVariantId: variacao.id },
      update: { quantityAvailable: item.inStock ? 25 : 0 },
      create: {
        productVariantId: variacao.id,
        quantityAvailable: item.inStock ? 25 : 0,
        lowStockThreshold: 5,
      },
    });

    // Imagens: apaga e recria, em vez de upsert. Não há chave natural estável
    // para imagem, e a ordem (`position`) importa para a galeria — recriar é
    // mais simples e mais previsível que reconciliar.
    await db.productImage.deleteMany({ where: { productId: produto.id } });

    /*
     * Produto pode entrar SEM foto — e a maior parte do catálogo real está
     * assim, porque o estoque ainda não foi fotografado. Gravar uma imagem
     * inventada aqui colocaria no ar produto com a foto de outro.
     */
    if (item.image) {
      await db.productImage.create({
        data: {
          productId: produto.id,
          url: item.image.url,
          altText: item.image.altText,
          position: 0,
        },
      });
    }
  }

  const [produtos, variacoes, imagens] = await Promise.all([
    db.product.count(),
    db.productVariant.count(),
    db.productImage.count(),
  ]);
  console.log(`  ${produtos} produtos, ${variacoes} variações, ${imagens} imagens`);
  console.log("Pronto.");
}

main()
  .catch((erro) => {
    console.error(erro);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
