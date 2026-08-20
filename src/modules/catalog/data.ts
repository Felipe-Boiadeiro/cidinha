import type {
  Brand,
  Category,
  ProductListItem,
  ProductDetail,
  BenefitItem,
} from "./types";
import { catalog, productDetails, defaultDetail, PHOTO } from "./catalog-seed";
import { getReviewSummary } from "@/modules/reviews/data";

/**
 * CAMADA DE DADOS — FASE 1
 *
 * Consultas sobre o catálogo de demonstração em memória (ver
 * `catalog-seed.ts`). Esta camada existe para que a vitrine funcione sem
 * banco de dados (ADR-011).
 *
 * Na Fase 2 o CORPO destas funções passa a consultar Postgres via Prisma —
 * as ASSINATURAS não mudam, então nenhuma página precisa ser reescrita.
 *
 * Toda a fotografia é provisória e licenciada — ver ASSETS.md e ADR-012.
 */

const IMG = "https://images.unsplash.com/photo-";

export const HERO_IMAGE = {
  url: `${IMG}${PHOTO.oilEucalyptus}?w=1100&h=1030&fit=crop&q=80`,
  altText:
    "Frasco de óleo facial sobre bandeja de madeira clara, ao lado de ramo de eucalipto, em luz natural",
};

export const EDITORIAL_IMAGE = {
  url: `${IMG}${PHOTO.handSerum}?w=1000&h=1200&fit=crop&q=85`,
  altText:
    "Mãos segurando um frasco de sérum facial sobre tecido claro, em luz natural suave",
};

export const PROMO_IMAGE = {
  url: `${IMG}${PHOTO.amberPedestal}?w=1200&h=900&fit=crop&q=85`,
  altText:
    "Frasco âmbar de óleo facial sobre pedestal de madeira, com sombras de folhagem",
};

// ---------------------------------------------------------------------------
// Categorias e marcas
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Consultas
// ---------------------------------------------------------------------------

/** Calcula o percentual de desconto a partir dos preços — nunca persistido. */
function withDiscount(item: ProductListItem): ProductListItem {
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
async function withRating(item: ProductListItem): Promise<ProductListItem> {
  const resumo = await getReviewSummary(item.slug);
  if (!resumo) return item;
  return { ...item, rating: { average: resumo.media, count: resumo.total } };
}

export async function getAllProducts(): Promise<ProductListItem[]> {
  return Promise.all(catalog.map(withDiscount).map(withRating));
}

export async function getFeaturedProducts(limit = 8): Promise<ProductListItem[]> {
  return Promise.all(catalog.slice(0, limit).map(withDiscount).map(withRating));
}

export async function getPromotionalProducts(limit = 12): Promise<ProductListItem[]> {
  return Promise.all(
    catalog
      .filter((p) => p.promotionalPrice !== undefined)
      .slice(0, limit)
      .map(withDiscount)
      .map(withRating),
  );
}

export async function getProductsByCategory(slug: string): Promise<ProductListItem[]> {
  return Promise.all(
    catalog.filter((p) => p.categorySlug === slug).map(withDiscount).map(withRating),
  );
}

export async function getProductsByBrand(slug: string): Promise<ProductListItem[]> {
  return Promise.all(
    catalog.filter((p) => p.brandSlug === slug).map(withDiscount).map(withRating),
  );
}

/** Mesma categoria, exclui o próprio produto, em estoque primeiro. */
export async function getRelatedProducts(
  slug: string,
  limit = 4,
): Promise<ProductListItem[]> {
  const current = catalog.find((p) => p.slug === slug);
  if (!current) return [];

  const mesmos = catalog
    .filter((p) => p.slug !== slug && p.categorySlug === current.categorySlug)
    // Ordenar por nota deixou de fazer sentido: sem avaliação todos empatam e
    // o resultado vira ordem de inserção disfarçada de ranking. Estoque é o
    // critério que ainda diz algo ao cliente — não adianta sugerir o que ele
    // não pode comprar.
    .sort((a, b) => Number(b.inStock) - Number(a.inStock))
    .slice(0, limit)
    .map(withDiscount);

  return Promise.all(mesmos.map(withRating));
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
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
}

export async function getCategories(): Promise<Category[]> {
  return categories;
}

export async function getBrands(): Promise<Brand[]> {
  return brands;
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function getBrandBySlug(slug: string): Promise<Brand | null> {
  return brands.find((b) => b.slug === slug) ?? null;
}

// ---------------------------------------------------------------------------
// Conteúdo institucional — na Fase 4 passa a vir de StoreSettings/Banner
// ---------------------------------------------------------------------------

export const benefits: BenefitItem[] = [
  { iconKey: "package", title: "Envio rápido", description: "para todo o Brasil" },
  { iconKey: "seal", title: "Produtos originais", description: "das melhores marcas" },
  { iconKey: "shield", title: "Compra segura", description: "seus dados protegidos" },
];

/**
 * Os canais de contato NÃO ficam aqui.
 *
 * Estavam — com número de WhatsApp, Instagram e e-mail inventados, servidos ao
 * vivo no botão principal da home, no rodapé de toda página e no botão de
 * compra de cada produto. Quem clicasse não chegava a lugar nenhum.
 *
 * Agora vêm de variável de ambiente, em `src/lib/contato.ts`, e a interface
 * esconde o canal que não estiver configurado. Ver `.env.example`.
 */
/*
 * `storeSettings` foi removido por inteiro.
 *
 * Continha `freeShippingThreshold` (R$199), `maxInstallments` (6x sem juros)
 * e o cupom `BEMVINDA10` com 10% na primeira compra. A dona confirmou que a
 * loja não oferece nenhum dos três — eram promessas comerciais exibidas na
 * home, no card de produto e nas páginas institucionais, e promessa que a
 * loja não honra no carrinho é pior que ausência de promessa.
 *
 * Sem esses três campos não sobrou configuração nenhuma, então o objeto
 * deixou de existir em vez de ficar vazio. A ausência é travada por
 * `e2e/promessas.spec.ts`; se ela passar a oferecer algum deles, é para
 * apagar o caso de teste correspondente de propósito.
 */

/** Formata valores em Real brasileiro. */
export function formatPrice(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}
