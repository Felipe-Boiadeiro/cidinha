import type { ProductListItem } from "./types";

/**
 * Catálogo de demonstração — 18 produtos cobrindo as 7 categorias e as 6
 * marcas, com variação de preço, disponibilidade, promoção e avaliação
 * suficiente para exercitar filtros, ordenação e paginação.
 *
 * Nomes, preços, avaliações e estoque são FICTÍCIOS. A fotografia é de banco
 * (Unsplash) e não retrata produtos reais dessas marcas — ver ASSETS.md e
 * ADR-012. Substituído pelo catálogo real na Fase 2.
 *
 * Critério das fotos: quentes, de luz natural e sem marca de terceiro
 * legível. Algumas se repetem entre produtos porque o acervo verificado que
 * atende a esse critério é limitado; toda reutilização está registrada em
 * ASSETS.md.
 */

const IMG = "https://images.unsplash.com/photo-";
const SQ = "?w=800&h=800&fit=crop&q=80";

/** Fotos verificadas (HTTP 200 + inspeção visual). */
/**
 * Fotografia provisória (ADR-012). TODA imagem aqui foi conferida em tamanho
 * grande: nenhuma exibe nome de marca legível.
 *
 * FORAM REMOVIDAS cinco fotos que exibiam marcas de terceiros em letras
 * legíveis, usadas como se fossem produtos de Natura, Eudora e O Boticário:
 * Glossier, Nécessaire, Faberlic/Bioglow, NEAUTHY e MENDER (esta última ainda
 * estampando "CBD"). Numa loja no ar isso é produto de uma marca anunciado
 * como de outra.
 *
 * REGRA PARA QUEM FOR ACRESCENTAR FOTO: abra a imagem em pelo menos 1000px e
 * leia os rótulos. Descritor genérico ("vitamin C face serum") pode ficar;
 * nome de marca, não. Em miniatura o texto some e o problema passa.
 *
 * Sobraram 10 fotos para 18 produtos, então algumas se repetem. A repetição é
 * distribuída de modo que dois produtos com a mesma foto nunca caiam na mesma
 * categoria — assim nenhuma página de categoria mostra imagem duplicada.
 */
export const PHOTO = {
  amberPedestal: "1608571423902-eed4a5ad8108",
  amberGroupDark: "1631730359585-38a4935cbec4",
  oilEucalyptus: "1617897903246-719242758050",
  handSerum: "1620916297397-a4a5402a3c6c",
  jadeRoller: "1600428877878-1a0fd85beda8",
  brushes: "1596462502278-27bfdc403348",
  powderPot: "1503236823255-94609f598e71",
  hairDryer: "1522338140262-f46f5913618a",
  oilOnSkin: "1573461160327-b450ce3d8e7f",
  amberVials: "1602928321679-560bb453f190",
} as const;

const img = (id: string, altText: string) => ({ url: `${IMG}${id}${SQ}`, altText });

export const catalog: ProductListItem[] = [
  // ---------------------------------------------------------------- Perfumes
  {
    id: "prd-1",
    slug: "deo-parfum-essencia-ambar",
    name: "Deo Parfum Essência Âmbar",
    shortDescription: "Eau de Parfum 75ml",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    image: img(PHOTO.amberPedestal, "Frasco âmbar de perfume sobre pedestal de madeira, em luz natural"),
    price: 249.9,
    promotionalPrice: 189.9,
    variantLabel: "75ml",
    badge: "oferta",
    inStock: true,
  },
  {
    id: "prd-2",
    slug: "eau-de-parfum-flor-de-baunilha",
    name: "Eau de Parfum Flor de Baunilha",
    shortDescription: "Fragrância amadeirada 50ml",
    brandName: "O Boticário",
    brandSlug: "o-boticario",
    categorySlug: "perfumes",
    image: img(PHOTO.amberGroupDark, "Conjunto de frascos âmbar de perfume sobre superfície escura, com luz quente"),
    price: 319.9,
    variantLabel: "50ml",
    badge: "mais-vendido",
    inStock: true,
  },
  {
    id: "prd-3",
    slug: "colonia-brisa-citrica",
    name: "Colônia Brisa Cítrica",
    shortDescription: "Fragrância leve 100ml",
    brandName: "Eudora",
    brandSlug: "eudora",
    categorySlug: "perfumes",
    image: img(PHOTO.amberVials, "Frascos de vidro âmbar alinhados sobre superfície clara, mostrando a cor do líquido"),
    price: 159.9,
    promotionalPrice: 119.9,
    variantLabel: "100ml",
    badge: "oferta",
    inStock: true,
  },

  // --------------------------------------------------------------- Skincare
  {
    id: "prd-4",
    slug: "ritual-facial-rosa-quartzo",
    name: "Ritual Facial Rosa Quartzo",
    shortDescription: "Sérum + rolo facial",
    brandName: "O Boticário",
    brandSlug: "o-boticario",
    categorySlug: "skincare",
    image: img(PHOTO.jadeRoller, "Rolo facial de quartzo rosa ao lado de frasco de sérum sobre superfície clara"),
    price: 179.9,
    variantLabel: "Kit completo",
    badge: "novo",
    inStock: true,
  },
  {
    id: "prd-5",
    slug: "serum-vitamina-c-iluminador",
    name: "Sérum Vitamina C Iluminador",
    shortDescription: "Antioxidante facial 30ml",
    brandName: "Eudora",
    brandSlug: "eudora",
    categorySlug: "skincare",
    image: img(PHOTO.handSerum, "Mãos segurando um frasco de sérum facial com conta-gotas, sobre tecido claro"),
    price: 159.9,
    promotionalPrice: 129.9,
    variantLabel: "30ml",
    badge: "oferta",
    inStock: true,
  },
  {
    id: "prd-6",
    slug: "hidratante-facial-antissinais",
    name: "Hidratante Facial Antissinais",
    shortDescription: "Textura leve 40g",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "skincare",
    image: img(PHOTO.oilEucalyptus, "Frasco com conta-gotas sobre bandeja de madeira clara, ao lado de ramo de eucalipto"),
    price: 135.9,
    variantLabel: "40g",
    badge: "mais-vendido",
    inStock: true,
  },
  {
    id: "prd-7",
    slug: "agua-micelar-suave",
    name: "Água Micelar Suave",
    shortDescription: "Limpeza facial 200ml",
    brandName: "Avon",
    brandSlug: "avon",
    categorySlug: "skincare",
    image: img(PHOTO.amberPedestal, "Frasco de vidro âmbar sobre pedestal de madeira, em luz natural"),
    price: 59.9,
    variantLabel: "200ml",
    inStock: true,
  },
  {
    id: "prd-8",
    slug: "serum-facial-noturno",
    name: "Sérum Facial Noturno",
    shortDescription: "Regeneração noturna 30ml",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "skincare",
    image: img(PHOTO.amberVials, "Frascos de vidro âmbar alinhados, com o líquido visível contra o fundo"),
    price: 89.9,
    variantLabel: "30ml",
    inStock: false,
  },

  // ------------------------------------------------------------------ Corpo
  {
    id: "prd-9",
    slug: "locao-corporal-hidratacao-intensa",
    name: "Loção Corporal Hidratação Intensa",
    shortDescription: "Absorção rápida 400ml",
    brandName: "Avon",
    brandSlug: "avon",
    categorySlug: "corpo",
    image: img(PHOTO.oilOnSkin, "Conta-gotas aplicando óleo sobre a pele, em luz quente"),
    price: 74.9,
    variantLabel: "400ml",
    inStock: true,
  },
  {
    id: "prd-10",
    slug: "oleo-corporal-relaxante",
    name: "Óleo Corporal Relaxante",
    shortDescription: "Blend botânico 150ml",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    image: img(PHOTO.handSerum, "Mãos segurando um frasco de óleo com conta-gotas, sobre tecido claro"),
    price: 119.9,
    variantLabel: "150ml",
    badge: "edicao-limitada",
    inStock: true,
  },
  {
    id: "prd-11",
    slug: "esfoliante-corporal-mineral",
    name: "Esfoliante Corporal Mineral",
    shortDescription: "Renovação suave 200g",
    brandName: "O Boticário",
    brandSlug: "o-boticario",
    categorySlug: "corpo",
    image: img(PHOTO.powderPot, "Pote aberto com pó de textura fina em tom rosado, com pincel apoiado"),
    price: 94.9,
    promotionalPrice: 69.9,
    variantLabel: "200g",
    badge: "oferta",
    inStock: true,
  },
  {
    id: "prd-12",
    slug: "creme-para-maos-nutritivo",
    name: "Creme para Mãos Nutritivo",
    shortDescription: "Uso diário 75g",
    brandName: "Avon",
    brandSlug: "avon",
    categorySlug: "corpo",
    image: img(PHOTO.amberGroupDark, "Conjunto de frascos âmbar sobre superfície escura, com luz quente"),
    price: 39.9,
    variantLabel: "75g",
    inStock: true,
  },

  // -------------------------------------------------------------- Maquiagem
  {
    id: "prd-13",
    slug: "kit-pinceis-profissionais",
    name: "Kit de Pincéis Profissionais",
    shortDescription: "12 peças com estojo",
    brandName: "Vult",
    brandSlug: "vult",
    categorySlug: "maquiagem",
    image: img(PHOTO.brushes, "Conjunto de pincéis de maquiagem dispostos sobre fundo bege claro"),
    price: 219.9,
    variantLabel: "12 peças",
    inStock: true,
  },
  {
    id: "prd-14",
    slug: "po-compacto-acabamento-natural",
    name: "Pó Compacto Acabamento Natural",
    shortDescription: "Alta cobertura 10g",
    brandName: "Quem Disse, Berenice?",
    brandSlug: "quem-disse-berenice",
    categorySlug: "maquiagem",
    image: img(PHOTO.powderPot, "Pote de pó compacto aberto com pincel apoiado, em tons rosados"),
    price: 89.9,
    variantLabel: "10g",
    badge: "lancamento",
    inStock: true,
  },
  {
    id: "prd-15",
    slug: "base-liquida-cobertura-media",
    name: "Base Líquida Cobertura Média",
    shortDescription: "Acabamento natural 30ml",
    brandName: "Vult",
    brandSlug: "vult",
    categorySlug: "maquiagem",
    image: img(PHOTO.oilEucalyptus, "Frasco com conta-gotas sobre bandeja de madeira clara, ao lado de ramo de eucalipto"),
    price: 69.9,
    variantLabel: "30ml",
    inStock: true,
  },

  // ---------------------------------------------------------------- Cabelos
  {
    id: "prd-16",
    slug: "mascara-capilar-reconstrutora",
    name: "Máscara Capilar Reconstrutora",
    shortDescription: "Cabelos danificados 300g",
    brandName: "Eudora",
    brandSlug: "eudora",
    categorySlug: "cabelos",
    image: img(PHOTO.oilOnSkin, "Conta-gotas aplicando óleo sobre a pele, em luz quente"),
    price: 109.9,
    variantLabel: "300g",
    inStock: true,
  },
  {
    id: "prd-17",
    slug: "secador-profissional-compacto",
    name: "Secador Profissional Compacto",
    shortDescription: "2000W com difusor",
    brandName: "Vult",
    brandSlug: "vult",
    categorySlug: "cabelos",
    image: img(PHOTO.hairDryer, "Mão segurando secador de cabelo prateado sobre fundo rosa claro"),
    price: 529.9,
    promotionalPrice: 429.9,
    variantLabel: "220V",
    badge: "oferta",
    inStock: true,
  },

  // ------------------------------------------------------------------- Kits
  {
    id: "prd-18",
    slug: "kit-autocuidado-completo",
    name: "Kit Autocuidado Completo",
    shortDescription: "5 produtos selecionados",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "kits",
    image: img(PHOTO.brushes, "Conjunto de pincéis de maquiagem dispostos sobre fundo bege claro"),
    price: 389.9,
    promotionalPrice: 299.9,
    variantLabel: "5 itens",
    badge: "novo",
    inStock: true,
  },
];

/**
 * Conteúdo exclusivo da página de produto, indexado por slug.
 * Fica separado de `catalog` para manter a lista de vitrine enxuta —
 * na Fase 2 os dois vêm de tabelas distintas (Product e ProductVariant).
 */
export const productDetails: Record<
  string,
  {
    description: string;
    extraImages?: { id: string; altText: string }[];
    variants: { id: string; label: string; price: number; promotionalPrice?: number; inStock: boolean }[];
    attributes: Record<string, string>;
  }
> = {
  "deo-parfum-essencia-ambar": {
    description:
      "Uma fragrância envolvente que abre em notas cítricas e se assenta em âmbar e madeiras. Foi escolhida para quem gosta de perfume marcante sem excesso — daqueles que ficam na memória de quem passa por perto. A projeção é moderada e a fixação acompanha o dia inteiro.",
    extraImages: [
      { id: PHOTO.amberGroupDark, altText: "Frasco de perfume fotografado sobre superfície escura com luz quente" },
      { id: PHOTO.amberVials, altText: "Frascos de vidro âmbar alinhados, mostrando a cor do líquido" },
    ],
    variants: [
      { id: "v1", label: "50ml", price: 189.9, promotionalPrice: 149.9, inStock: true },
      { id: "v2", label: "75ml", price: 249.9, promotionalPrice: 189.9, inStock: true },
      { id: "v3", label: "100ml", price: 319.9, inStock: false },
    ],
    attributes: {
      "Família olfativa": "Amadeirada âmbar",
      Fixação: "8 a 10 horas",
      Ocasião: "Noite e dias frios",
      Vegano: "Sim",
    },
  },
};

/** Detalhe genérico para produtos sem conteúdo próprio no seed. */
export const defaultDetail = {
  description:
    "Produto selecionado pela curadoria da Cidinha. Escolhemos cada item pensando em qualidade, procedência e no resultado que ele entrega no uso do dia a dia. Se ficar em dúvida entre duas opções, chame a gente no WhatsApp que ajudamos a escolher.",
  variants: [] as { id: string; label: string; price: number; promotionalPrice?: number; inStock: boolean }[],
  attributes: {
    Procedência: "Produto original, de distribuidor oficial",
    Entrega: "Enviamos para todo o Brasil",
  },
};
