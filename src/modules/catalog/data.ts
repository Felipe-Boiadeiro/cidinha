import type {
  Brand,
  Category,
  ProductListItem,
  BenefitItem,
} from "./types";

/**
 * CAMADA DE DADOS — FASE 1
 *
 * Dados de demonstração em memória. Esta camada existe para que a vitrine
 * seja construída e validada sem depender de banco de dados (ver ADR-011).
 *
 * Na Fase 2 o corpo destas funções passa a consultar Postgres via Prisma —
 * as ASSINATURAS abaixo não mudam, de modo que nenhum componente de UI
 * precise ser reescrito.
 *
 * Toda a fotografia é provisória e licenciada — ver ASSETS.md e ADR-012.
 */

const IMG = "https://images.unsplash.com/photo-";
/** Parâmetros de recorte para manter proporção consistente entre cards. */
const SQUARE = "?w=800&h=800&fit=crop&q=80";

/**
 * Hero: escolhida por ser quente, de luz natural e SEM marca de terceiros
 * legível — composições com logotipo de outra marca visível foram descartadas
 * (não podem aparecer na vitrine da Cidinha).
 */
export const HERO_IMAGE = {
  url: `${IMG}1617897903246-719242758050?w=1400&h=1300&fit=crop&q=85`,
  altText:
    "Frasco de óleo facial sobre bandeja de madeira clara, ao lado de ramo de eucalipto, em luz natural",
};

export const EDITORIAL_IMAGE = {
  url: `${IMG}1620916297397-a4a5402a3c6c?w=1000&h=1200&fit=crop&q=85`,
  altText:
    "Mãos segurando um frasco de sérum facial sobre tecido claro, em luz natural suave",
};

export const PROMO_IMAGE = {
  url: `${IMG}1608571423902-eed4a5ad8108?w=1200&h=900&fit=crop&q=85`,
  altText:
    "Frasco âmbar de óleo facial sobre pedestal de madeira, com sombras de folhagem",
};

// ---------------------------------------------------------------------------
// Categorias — os ícones correspondem ao kit de UI oficial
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

// ---------------------------------------------------------------------------
// Marcas
// ---------------------------------------------------------------------------

export const brands: Brand[] = [
  {
    id: "brd-1",
    name: "Natura",
    slug: "natura",
    description: "Beleza que respeita a natureza e a sua pele.",
  },
  {
    id: "brd-2",
    name: "O Boticário",
    slug: "o-boticario",
    description: "Fragrâncias e cuidados que marcam presença.",
  },
  {
    id: "brd-3",
    name: "Eudora",
    slug: "eudora",
    description: "Maquiagem e perfumaria com atitude.",
  },
  {
    id: "brd-4",
    name: "Quem Disse, Berenice?",
    slug: "quem-disse-berenice",
    description: "Cor, liberdade e autoexpressão.",
  },
  {
    id: "brd-5",
    name: "Avon",
    slug: "avon",
    description: "Cuidado acessível para todos os dias.",
  },
  {
    id: "brd-6",
    name: "Vult",
    slug: "vult",
    description: "Maquiagem prática que acompanha a sua rotina.",
  },
];

// ---------------------------------------------------------------------------
// Produtos (projeção pronta para o ProductCard)
// ---------------------------------------------------------------------------

const catalog: ProductListItem[] = [
  {
    id: "prd-1",
    slug: "deo-parfum-essencia-ambar",
    name: "Deo Parfum Essência Âmbar",
    shortDescription: "Eau de Parfum 75ml",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    image: {
      url: `${IMG}1608571423902-eed4a5ad8108${SQUARE}`,
      altText:
        "Frasco âmbar de perfume sobre pedestal de madeira, iluminado por luz natural",
    },
    price: 249.9,
    promotionalPrice: 189.9,
    variantLabel: "75ml",
    installments: 6,
    rating: { average: 4.7, count: 128 },
    badge: "oferta",
    inStock: true,
  },
  {
    id: "prd-2",
    slug: "ritual-facial-rosa-quartzo",
    name: "Ritual Facial Rosa Quartzo",
    shortDescription: "Sérum + rolo facial",
    brandName: "O Boticário",
    brandSlug: "o-boticario",
    categorySlug: "skincare",
    image: {
      url: `${IMG}1600428877878-1a0fd85beda8${SQUARE}`,
      altText:
        "Rolo facial de quartzo rosa ao lado de frasco de sérum sobre superfície clara",
    },
    price: 179.9,
    variantLabel: "Kit completo",
    installments: 6,
    rating: { average: 4.9, count: 86 },
    badge: "novo",
    inStock: true,
  },
  {
    id: "prd-3",
    slug: "creme-hidratante-nutritivo",
    name: "Creme Hidratante Nutritivo",
    shortDescription: "Textura acetinada 250g",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    image: {
      url: `${IMG}1601049541289-9b1b7bbbfe19${SQUARE}`,
      altText:
        "Mão segurando pote de creme hidratante sobre fundo em tom coral suave",
    },
    price: 135.9,
    variantLabel: "250g",
    installments: 6,
    rating: { average: 4.6, count: 214 },
    badge: "mais-vendido",
    inStock: true,
  },
  {
    id: "prd-4",
    slug: "serum-vitamina-c-iluminador",
    name: "Sérum Vitamina C Iluminador",
    shortDescription: "Antioxidante facial 30ml",
    brandName: "Eudora",
    brandSlug: "eudora",
    categorySlug: "skincare",
    image: {
      url: `${IMG}1615397349754-cfa2066a298e${SQUARE}`,
      altText:
        "Dois frascos de sérum facial em tom coral apoiados sobre tecido branco",
    },
    price: 159.9,
    promotionalPrice: 129.9,
    variantLabel: "30ml",
    installments: 6,
    rating: { average: 4.8, count: 152 },
    badge: "oferta",
    inStock: true,
  },
  {
    id: "prd-5",
    slug: "kit-pinceis-profissionais",
    name: "Kit de Pincéis Profissionais",
    shortDescription: "12 peças com estojo",
    brandName: "Vult",
    brandSlug: "vult",
    categorySlug: "maquiagem",
    image: {
      url: `${IMG}1596462502278-27bfdc403348${SQUARE}`,
      altText:
        "Conjunto de pincéis de maquiagem dispostos sobre fundo bege claro",
    },
    price: 219.9,
    variantLabel: "12 peças",
    installments: 6,
    rating: { average: 4.5, count: 97 },
    inStock: true,
  },
  {
    id: "prd-6",
    slug: "po-compacto-acabamento-natural",
    name: "Pó Compacto Acabamento Natural",
    shortDescription: "Alta cobertura 10g",
    brandName: "Quem Disse, Berenice?",
    brandSlug: "quem-disse-berenice",
    categorySlug: "maquiagem",
    image: {
      url: `${IMG}1503236823255-94609f598e71${SQUARE}`,
      altText:
        "Pote de pó compacto aberto com pincel apoiado, em tons rosados",
    },
    price: 89.9,
    variantLabel: "10g",
    installments: 3,
    rating: { average: 4.4, count: 63 },
    badge: "lancamento",
    inStock: true,
  },
  {
    id: "prd-7",
    slug: "locao-corporal-hidratacao-intensa",
    name: "Loção Corporal Hidratação Intensa",
    shortDescription: "Absorção rápida 400ml",
    brandName: "Avon",
    brandSlug: "avon",
    categorySlug: "corpo",
    image: {
      url: `${IMG}1620916566398-39f1143ab7be${SQUARE}`,
      altText:
        "Bisnaga branca de loção corporal apoiada sobre tecido branco amassado",
    },
    price: 74.9,
    variantLabel: "400ml",
    installments: 3,
    rating: { average: 4.3, count: 188 },
    inStock: true,
  },
  {
    id: "prd-8",
    slug: "oleo-corporal-relaxante",
    name: "Óleo Corporal Relaxante",
    shortDescription: "Blend botânico 150ml",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    image: {
      url: `${IMG}1612817288484-6f916006741a${SQUARE}`,
      altText:
        "Frasco de óleo corporal cercado por pedras naturais e folhagem verde",
    },
    price: 119.9,
    variantLabel: "150ml",
    installments: 6,
    rating: { average: 4.7, count: 74 },
    badge: "edicao-limitada",
    inStock: false,
  },
];

// ---------------------------------------------------------------------------
// Funções de consulta
// Fase 2: mesma assinatura, implementação sobre Prisma.
// ---------------------------------------------------------------------------

function withDiscount(item: ProductListItem): ProductListItem {
  if (!item.promotionalPrice) return item;
  return {
    ...item,
    discountPercentage: Math.round(
      ((item.price - item.promotionalPrice) / item.price) * 100,
    ),
  };
}

export async function getFeaturedProducts(
  limit = 8,
): Promise<ProductListItem[]> {
  return catalog.slice(0, limit).map(withDiscount);
}

export async function getPromotionalProducts(
  limit = 4,
): Promise<ProductListItem[]> {
  return catalog
    .filter((p) => p.promotionalPrice !== undefined)
    .slice(0, limit)
    .map(withDiscount);
}

export async function getCategories(): Promise<Category[]> {
  return categories;
}

export async function getBrands(): Promise<Brand[]> {
  return brands;
}

// ---------------------------------------------------------------------------
// Conteúdo institucional — na Fase 4 passa a vir de StoreSettings/Banner
// ---------------------------------------------------------------------------

export const benefits: BenefitItem[] = [
  {
    iconKey: "truck",
    title: "Frete grátis",
    description: "acima de R$199",
  },
  {
    iconKey: "package",
    title: "Envio rápido",
    description: "para todo o Brasil",
  },
  {
    iconKey: "seal",
    title: "Produtos originais",
    description: "das melhores marcas",
  },
  {
    iconKey: "shield",
    title: "Compra segura",
    description: "seus dados protegidos",
  },
];

export const storeSettings = {
  freeShippingThreshold: 199,
  welcomeCoupon: "BEMVINDA10",
  welcomeDiscountPercentage: 10,
  maxInstallments: 6,
  whatsappNumber: "5500000000000",
  instagramHandle: "cidinhamultimarcas",
  supportEmail: "contato@cidinhamultimarcas.com.br",
} as const;

/** Formata valores em Real brasileiro. */
export function formatPrice(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}
