import type {
  Brand,
  Category,
  ProductListItem,
  ProductDetail,
} from "../types";
import { catalog, productDetails, defaultDetail } from "../catalog-seed";
import { getReviewSummary } from "@/modules/reviews/data";
import type { CatalogRepository } from "./contract";

/**
 * Implementação sobre o catálogo em memória (`catalog-seed.ts`).
 *
 * É o PADRÃO, não o caso degradado: enquanto a loja não tiver banco
 * provisionado, a vitrine precisa funcionar por completo (ADR-011).
 *
 * Toda a fotografia é provisória e licenciada — ver ASSETS.md e ADR-012.
 */

const IMG = "https://images.unsplash.com/photo-";

export const categories: Category[] = [
  { id: "cat-1", name: "Perfumes", slug: "perfumes", iconKey: "perfume" },
  { id: "cat-2", name: "Maquiagem", slug: "maquiagem", iconKey: "lipstick" },
  { id: "cat-3", name: "Cabelos", slug: "cabelos", iconKey: "hair" },
  { id: "cat-4", name: "Skincare", slug: "skincare", iconKey: "dropper" },
  { id: "cat-5", name: "Corpo", slug: "corpo", iconKey: "body" },
  { id: "cat-6", name: "Presentes", slug: "presentes", iconKey: "gift" },
  { id: "cat-7", name: "Kits", slug: "kits", iconKey: "kit" },
];

export const brands: Brand[] = [
  { id: "brd-1", name: "Natura", slug: "natura", description: "Beleza que respeita a natureza e a sua pele." },
  { id: "brd-2", name: "O Boticário", slug: "o-boticario", description: "Fragrâncias e cuidados que marcam presença." },
  { id: "brd-3", name: "Eudora", slug: "eudora", description: "Maquiagem e perfumaria com atitude." },
  { id: "brd-4", name: "Quem Disse, Berenice?", slug: "quem-disse-berenice", description: "Cor, liberdade e autoexpressão." },
  { id: "brd-5", name: "Avon", slug: "avon", description: "Cuidado acessível para todos os dias." },
  { id: "brd-6", name: "Vult", slug: "vult", description: "Maquiagem prática que acompanha a sua rotina." },
];

/** Calcula o percentual de desconto a partir dos preços — nunca persistido. */
export function withDiscount(item: ProductListItem): ProductListItem {
  if (!item.promotionalPrice) return item;
  return {
    ...item,
    discountPercentage: Math.round(
      ((item.price - item.promotionalPrice) / item.price) * 100,
    ),
  };
}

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
      return Promise.all(catalog.map(withDiscount).map(withRating));
    },

    async getProductsByCategory(slug) {
      return Promise.all(
        catalog
          .filter((p) => p.categorySlug === slug)
          .map(withDiscount)
          .map(withRating),
      );
    },

    async getProductsByBrand(slug) {
      return Promise.all(
        catalog
          .filter((p) => p.brandSlug === slug)
          .map(withDiscount)
          .map(withRating),
      );
    },

    async getProductBySlug(slug): Promise<ProductDetail | null> {
      const base = catalog.find((p) => p.slug === slug);
      if (!base) return null;

      const detail = productDetails[slug] ?? defaultDetail;
      const extraImages =
        "extraImages" in detail && detail.extraImages
          ? detail.extraImages.map((i) => ({
              url: `${IMG}${i.id}?w=800&h=800&fit=crop&q=80`,
              altText: i.altText,
            }))
          : [];

      // Sem variações próprias no seed, a variante única espelha o produto —
      // assim a UI trata todos os casos com o mesmo formato.
      const variants =
        detail.variants.length > 0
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
        ...(await withRating(withDiscount(base))),
        description: detail.description,
        images: [base.image, ...extraImages],
        variants,
        attributes: detail.attributes,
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
