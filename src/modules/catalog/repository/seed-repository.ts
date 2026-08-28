import type {
  Brand,
  Category,
  ProductListItem,
  ProductDetail,
} from "../types";
import { catalog, productDetails, defaultDetail } from "../catalog-seed";
import { getReviewSummary } from "@/modules/reviews/data";
import type { CatalogRepository } from "./contract";
import { comDesconto } from "../format";

/**
 * Implementação sobre o catálogo em memória (`catalog-seed.ts`).
 *
 * É o PADRÃO, não o caso degradado: enquanto a loja não tiver banco
 * provisionado, a vitrine precisa funcionar por completo (ADR-011).
 *
 * Toda a fotografia é provisória e licenciada — ver ASSETS.md e ADR-012.
 */


export const categories: Category[] = [
  { id: "cat-1", name: "Perfumes", slug: "perfumes", iconKey: "perfume" },
  { id: "cat-2", name: "Maquiagem", slug: "maquiagem", iconKey: "lipstick" },
  { id: "cat-3", name: "Cabelos", slug: "cabelos", iconKey: "hair" },
  { id: "cat-4", name: "Skincare", slug: "skincare", iconKey: "dropper" },
  { id: "cat-5", name: "Corpo", slug: "corpo", iconKey: "body" },
  { id: "cat-6", name: "Presentes", slug: "presentes", iconKey: "gift" },
  { id: "cat-7", name: "Kits", slug: "kits", iconKey: "kit" },
];

/**
 * As TRÊS marcas que a loja de fato revende, conforme o caderno de estoque.
 *
 * Saíram O Boticário, Eudora, Quem Disse Berenice e Vult: não há evidência de
 * que ela trabalhe com elas. Listar marca que a loja não vende é promessa que
 * o carrinho não honra — o mesmo motivo pelo qual o frete grátis e o cupom
 * foram removidos.
 *
 * Avon e Abelha Rainha ainda não têm produto: as páginas delas no caderno não
 * foram fotografadas. Marca sem produto some do menu sozinha
 * (`getNavCategories` faz isso com categoria; a vitrine de marcas lista as
 * que têm produto).
 */
export const brands: Brand[] = [
  { id: "brd-1", name: "Natura", slug: "natura", description: "Beleza que respeita a natureza e a sua pele." },
  { id: "brd-2", name: "Avon", slug: "avon", description: "Cuidado acessível para todos os dias." },
  { id: "brd-3", name: "Abelha Rainha", slug: "abelha-rainha", description: "Perfumaria e cuidados com presença brasileira." },
];

/**
 * Preenche a nota do produto a partir das avaliações.
 *
 * A nota é DERIVADA, nunca afirmada no seed: assim é impossível o card dizer
 * 4,7 enquanto a página de produto lista comentários que dão 4,2. Enquanto não
 * houver avaliação, `rating` fica indefinido e a estrela não aparece — que é o
 * estado real de uma loja que está abrindo.
 */
export async function withRating(
  item: ProductListItem,
): Promise<ProductListItem> {
  const resumo = await getReviewSummary(item.slug);
  if (!resumo) return item;
  return { ...item, rating: { average: resumo.media, count: resumo.total } };
}

export function criarSeedRepository(): CatalogRepository {
  return {
    async getAllProducts() {
      return Promise.all(catalog.map(comDesconto).map(withRating));
    },

    async getProductsByCategory(slug) {
      return Promise.all(
        catalog
          .filter((p) => p.categorySlug === slug)
          .map(comDesconto)
          .map(withRating),
      );
    },

    async getProductsByBrand(slug) {
      return Promise.all(
        catalog
          .filter((p) => p.brandSlug === slug)
          .map(comDesconto)
          .map(withRating),
      );
    },

    async getProductBySlug(slug): Promise<ProductDetail | null> {
      const base = catalog.find((p) => p.slug === slug);
      if (!base) return null;

      const detail = productDetails[slug] ?? defaultDetail;

      // Sem variações próprias no seed, a variante única espelha o produto —
      // assim a UI trata todos os casos com o mesmo formato.
      const variants =
        detail.variants && detail.variants.length > 0
          ? detail.variants
          : [
              {
                id: `${base.id}-v1`,
                label: base.variantLabel,
                price: base.price,
                promotionalPrice: base.promotionalPrice,
                inStock: base.inStock,
              },
            ];

      return {
        ...(await withRating(comDesconto(base))),
        description: detail.description ?? defaultDetail.description,
        // Lista VAZIA quando o produto não foi fotografado — a galeria mostra
        // o lugar reservado, e não uma imagem que não existe.
        images: base.image ? [base.image] : [],
        variants,
        attributes: detail.attributes ?? defaultDetail.attributes,
      };
    },

    async getCategories() {
      return categories;
    },

    async getBrands() {
      return brands;
    },
  };
}
