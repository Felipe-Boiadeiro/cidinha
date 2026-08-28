import type {
  Brand,
  Category,
  ProductListItem,
  ProductDetail,
  ProductBadge,
} from "../types";
import { obterDb } from "@/lib/db";
import { getReviewSummary } from "@/modules/reviews/data";
import type { CatalogRepository } from "./contract";
import { comDesconto } from "../format";

/**
 * Implementação sobre Postgres (Fase 2).
 *
 * Julgada pela MESMA suíte que o repositório de seed (`contract-suite.ts`).
 * É isso que impede as duas de divergirem: se esta devolver preço como
 * Decimal, ou a categoria inexistente lançar em vez de devolver lista vazia,
 * o teste quebra antes de chegar numa página.
 */

/** O que toda consulta de listagem precisa trazer junto. */
const INCLUDE_LISTA = {
  brand: true,
  category: true,
  images: { orderBy: { position: "asc" } },
  variants: {
    orderBy: { price: "asc" },
    include: { inventory: true },
  },
} as const;

/**
 * Converte o Decimal do Prisma para number.
 *
 * Sem isto o Decimal vazaria até `formatPrice`, que faria `toFixed` num objeto
 * e exibiria "[object Object]" no lugar do preço — falha silenciosa, porque
 * nada lança.
 */
function paraNumero(valor: unknown): number {
  return typeof valor === "number" ? valor : Number(valor);
}

/**
 * Preenche a nota a partir das avaliações aprovadas.
 *
 * Mesma regra do repositório de seed: a nota é DERIVADA, nunca um campo
 * afirmado. Sem avaliação, `rating` fica indefinido e a estrela não aparece.
 */
async function comNota(item: ProductListItem): Promise<ProductListItem> {
  const resumo = await getReviewSummary(item.slug);
  if (!resumo) return item;
  return { ...item, rating: { average: resumo.media, count: resumo.total } };
}

/** Linha do banco → o formato que a vitrine consome. */
type LinhaProduto = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string | null;
  brand: { name: string; slug: string };
  category: { slug: string };
  images: { url: string; altText: string }[];
  variants: {
    id: string;
    variantLabel: string;
    price: unknown;
    promotionalPrice: unknown;
    promotionalPriceActive: boolean;
    inventory: { quantityAvailable: number; quantityReserved: number } | null;
  }[];
};

/**
 * Disponibilidade real: o que existe menos o que já está reservado por
 * carrinhos em checkout. Ignorar a reserva venderia o mesmo item duas vezes.
 */
function temEstoque(
  inventory: { quantityAvailable: number; quantityReserved: number } | null,
): boolean {
  if (!inventory) return false;
  return inventory.quantityAvailable - inventory.quantityReserved > 0;
}

/**
 * O preço promocional so chega a vitrine quando a promocao esta LIGADA.
 *
 * O valor continua gravado com a promocao desligada — e o que permite a dona
 * desligar a campanha sem perder o número e religar depois sem redigitar. Ler
 * o campo sem conferir o booleano faria o desconto voltar sozinho.
 */
function promocionalVisivel(v: {
  promotionalPrice: unknown;
  promotionalPriceActive: boolean;
}): number | undefined {
  if (!v.promotionalPriceActive) return undefined;
  if (v.promotionalPrice === null || v.promotionalPrice === undefined) return undefined;
  return paraNumero(v.promotionalPrice);
}

function paraListItem(linha: LinhaProduto): ProductListItem {
  // A variação mais barata é a que representa o produto na vitrine — é o
  // preço "a partir de" que o cliente espera ver na grade.
  const principal = linha.variants[0];
  if (!principal) {
    throw new Error(
      `Produto "${linha.slug}" está sem variação. O vendável é a variação, ` +
        `não o produto — um produto sem variação não tem preço nem estoque.`,
    );
  }

  /*
   * SEM FOTO NÃO É ERRO — deixou de ser.
   *
   * Isto lançava, e a exceção derrubava a listagem inteira. Fazia sentido
   * quando todo produto do seed tinha foto de banco de imagens: um produto
   * sem foto ali só podia ser cadastro incompleto.
   *
   * Com o catálogo real, a maior parte do estoque ainda não foi fotografada,
   * e a ausência é o estado normal. Quem decide o que mostrar é o card, que
   * exibe "Foto em breve". Continuar lançando aqui deixaria a loja fora do ar
   * até a última foto ser tirada.
   */
  const capa = linha.images[0];

  const promocional = promocionalVisivel(principal);

  return comDesconto({
    id: linha.id,
    slug: linha.slug,
    name: linha.name,
    shortDescription: linha.shortDescription ?? undefined,
    brandName: linha.brand.name,
    brandSlug: linha.brand.slug,
    categorySlug: linha.category.slug,
    image: capa ? { url: capa.url, altText: capa.altText } : undefined,
    price: paraNumero(principal.price),
    promotionalPrice: promocional,
    variantLabel: principal.variantLabel,
    inStock: linha.variants.some((v) => temEstoque(v.inventory)),
  });
}

export function criarPrismaRepository(): CatalogRepository {
  const db = obterDb();

  async function listar(where: object): Promise<ProductListItem[]> {
    const linhas = await db.product.findMany({
      where: { status: "active", ...where },
      include: INCLUDE_LISTA,
      orderBy: { createdAt: "asc" },
    });
    return Promise.all(
      (linhas as unknown as LinhaProduto[]).map(paraListItem).map(comNota),
    );
  }

  return {
    async getAllProducts() {
      return listar({});
    },

    async getProductsByCategory(slug) {
      // Categoria inexistente cai aqui como lista vazia, não erro: é o mesmo
      // comportamento do repositório de seed, e quem decide o 404 é a página.
      return listar({ category: { slug } });
    },

    async getProductsByBrand(slug) {
      return listar({ brand: { slug } });
    },

    async getProductBySlug(slug): Promise<ProductDetail | null> {
      const linha = await db.product.findFirst({
        where: { slug, status: "active" },
        include: INCLUDE_LISTA,
      });
      if (!linha) return null;

      const typed = linha as unknown as LinhaProduto & {
        description: string;
        attributes: unknown;
      };
      const base = await comNota(paraListItem(typed));

      return {
        ...base,
        description: typed.description,
        images: typed.images.map((i) => ({ url: i.url, altText: i.altText })),
        variants: typed.variants.map((v) => ({
          id: v.id,
          label: v.variantLabel,
          price: paraNumero(v.price),
          promotionalPrice: promocionalVisivel(v),
          inStock: temEstoque(v.inventory),
        })),
        attributes: (typed.attributes ?? {}) as Record<string, string>,
      };
    },

    async getCategories(): Promise<Category[]> {
      const linhas = await db.category.findMany({ orderBy: { name: "asc" } });
      return linhas.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        iconKey: c.iconKey ?? undefined,
      }));
    },

    async getBrands(): Promise<Brand[]> {
      const linhas = await db.brand.findMany({ orderBy: { name: "asc" } });
      return linhas.map((b) => ({
        id: b.id,
        name: b.name,
        slug: b.slug,
        description: b.description ?? undefined,
      }));
    },
  };
}

/** Referenciado só para manter o tipo em uso quando o badge voltar do banco. */
export type { ProductBadge };
