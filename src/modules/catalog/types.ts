/**
 * Tipos do domínio de catálogo.
 *
 * Estas formas espelham exatamente as entidades definidas em
 * `docs/domain/domain-model.md`. Na Fase 2 elas passam a ser geradas pelo
 * Prisma a partir do mesmo modelo — por isso os nomes de campo aqui NÃO
 * devem divergir do documento de domínio (ver ADR-011).
 *
 * Nota sobre dinheiro: valores monetários são `number` em reais nesta fase
 * (dados estáticos, sem aritmética acumulada). A partir da Fase 3 — quando
 * o carrinho passa a somar valores — a camada de serviço usa o tipo Decimal
 * do Prisma, conforme ADR-003.
 */

export type ProductStatus = "draft" | "active" | "archived";

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logoImageUrl?: string;
  description?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  /** Nulo = categoria raiz. Autorreferência para subcategoria. */
  parentCategoryId?: string;
  /** Referência ao ícone do Design System (ex.: "perfumes", "skincare"). */
  iconKey?: string;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  /** Obrigatório — requisito de acessibilidade (SDD §14, RNF05). */
  altText: string;
  position: number;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  /** Ex.: "50ml", "Tom Nude 02". */
  variantLabel: string;
  price: number;
  promotionalPrice?: number;
  weightGrams: number;
  dimensionsCm: { altura: number; largura: number; profundidade: number };
}

export interface Inventory {
  productVariantId: string;
  quantityAvailable: number;
  quantityReserved: number;
  lowStockThreshold: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  brandId: string;
  categoryId: string;
  status: ProductStatus;
  /** Atributos dinâmicos por categoria — alimentam filtros, não a busca textual (ADR-008). */
  attributes: Record<string, string>;
}

export interface Promotion {
  id: string;
  name: string;
  discountPercentage: number;
  productIds: string[];
}

/**
 * View model de apresentação: junta produto + variante padrão + marca +
 * imagem + agregado de avaliações num único objeto pronto para o
 * `ProductCard`. Não é uma entidade do domínio — é a projeção que a UI
 * consome, e é o que a camada de serviço da Fase 2 vai retornar das
 * consultas Prisma, mantendo esta mesma assinatura.
 */
export interface ProductListItem {
  id: string;
  slug: string;
  name: string;
  shortDescription?: string;
  brandName: string;
  brandSlug: string;
  categorySlug: string;
  /**
   * OPCIONAL — a loja abriu com produtos ainda nao fotografados.
   *
   * A alternativa seria pendurar foto de banco de imagens num produto de marca
   * real, que e o erro que este projeto ja corrigiu uma vez: cinco fotos
   * exibiam marcas de terceiros em produtos anunciados como de outra marca.
   * Ausencia dita na tela e melhor que foto de outro produto.
   */
  image?: { url: string; altText: string };
  price: number;
  promotionalPrice?: number;
  /** Percentual inteiro de desconto, quando há preço promocional. */
  discountPercentage?: number;
  variantLabel: string;
  rating?: { average: number; count: number };
  badge?: ProductBadge;
  inStock: boolean;
}

export type ProductBadge =
  | "novo"
  | "oferta"
  | "mais-vendido"
  | "lancamento"
  | "edicao-limitada";

export interface BenefitItem {
  iconKey: string;
  title: string;
  description: string;
}

/**
 * Projeção completa da página de produto: tudo de `ProductListItem` mais o
 * que só a página de detalhe precisa. Corresponde a `Product` +
 * `ProductVariant[]` + `ProductImage[]` do Domain Model.
 */
export interface ProductDetail extends ProductListItem {
  description: string;
  images: { url: string; altText: string }[];
  variants: {
    id: string;
    label: string;
    price: number;
    promotionalPrice?: number;
    inStock: boolean;
  }[];
  attributes: Record<string, string>;
}
