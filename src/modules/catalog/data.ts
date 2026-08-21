import type {
  Brand,
  Category,
  ProductListItem,
  ProductDetail,
  BenefitItem,
} from "./types";
import { PHOTO } from "./catalog-seed";
import { obterRepositorio, type CatalogRepository } from "./repository";
import { categoriasComProduto } from "./navegacao";

/**
 * CAMADA DE DADOS
 *
 * Superfície que as páginas consomem. NÃO acessa a origem dos dados: delega
 * ao repositório escolhido em `repository/index.ts`, que decide entre seed em
 * memória e Postgres pela presença de DATABASE_URL.
 *
 * As assinaturas aqui são congeladas — foi o que permitiu trocar a origem sem
 * reescrever nenhuma página.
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

export { categories, brands } from "./repository/seed-repository";

// ---------------------------------------------------------------------------
// Consultas — delegam ao repositório
// ---------------------------------------------------------------------------

/**
 * A ORIGEM dos dados é escolhida em `repository/index.ts` pela presença de
 * DATABASE_URL. Estas funções não sabem qual implementação está em uso, e as
 * páginas não sabem que existe repositório — é o que permite ligar o Postgres
 * sem reescrever nenhuma página.
 */
/**
 * Criado sob demanda, não no carregamento do módulo: com DATABASE_URL
 * definida, `obterRepositorio()` abre conexão com o Postgres, e fazer isso na
 * importação penalizaria qualquer rota que nem consulta catálogo.
 */
let repoCache: CatalogRepository | undefined;
function repo(): CatalogRepository {
  repoCache ??= obterRepositorio();
  return repoCache;
}

export async function getAllProducts(): Promise<ProductListItem[]> {
  return repo().getAllProducts();
}

/**
 * Destaques da Home — EXCLUI quem tem preço promocional.
 *
 * A Home mostra "Produtos em destaque" e "Ofertas da semana" no mesmo scroll.
 * Sem esta exclusão as duas seções se sobrepunham: 3 dos 4 itens das ofertas
 * já tinham aparecido nos destaques, e o visitante via o mesmo produto duas
 * vezes na mesma página.
 *
 * Separar por critério — curadoria aqui, desconto lá — torna a sobreposição
 * impossível por construção, em vez de depender de sorte na ordem do seed.
 */
export async function getFeaturedProducts(limit = 8): Promise<ProductListItem[]> {
  return (await repo().getAllProducts())
    .filter((p) => p.promotionalPrice === undefined)
    .slice(0, limit);
}

export async function getPromotionalProducts(limit = 12): Promise<ProductListItem[]> {
  return (await repo().getAllProducts())
    .filter((p) => p.promotionalPrice !== undefined)
    .slice(0, limit);
}

export async function getProductsByCategory(slug: string): Promise<ProductListItem[]> {
  return repo().getProductsByCategory(slug);
}

export async function getProductsByBrand(slug: string): Promise<ProductListItem[]> {
  return repo().getProductsByBrand(slug);
}

/**
 * Mesma categoria, exclui o próprio produto, em estoque primeiro.
 *
 * Fica FORA do contrato de repositório de propósito: é recorte derivado de
 * `getAllProducts`, não consulta à origem. No contrato, cada implementação
 * teria de repetir esta regra — e duas cópias divergem com o tempo.
 *
 * Ordenar por nota deixou de fazer sentido: sem avaliação todos empatam e o
 * resultado vira ordem de inserção disfarçada de ranking. Estoque é o critério
 * que ainda diz algo ao cliente — não adianta sugerir o que ele não pode
 * comprar.
 */
export async function getRelatedProducts(
  slug: string,
  limit = 4,
): Promise<ProductListItem[]> {
  const todos = await repo().getAllProducts();
  const atual = todos.find((p) => p.slug === slug);
  if (!atual) return [];

  return todos
    .filter((p) => p.slug !== slug && p.categorySlug === atual.categorySlug)
    .sort((a, b) => Number(b.inStock) - Number(a.inStock))
    .slice(0, limit);
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  return repo().getProductBySlug(slug);
}

export async function getCategories(): Promise<Category[]> {
  return repo().getCategories();
}

/**
 * Categorias para NAVEGAÇÃO da vitrine — menu, filtros, vitrine de categorias.
 *
 * Só as que têm produto. Categoria vazia no menu é caminho que termina em
 * nada: quem clica chega numa página que responde 200 e diz "nenhum produto".
 *
 * NÃO usar para resolver slug de URL nem em `generateStaticParams`: quem já
 * tem o endereço de uma categoria vazia deve ver o estado vazio, não um 404.
 * E o PAINEL usa `getCategories()`, porque lá a categoria sem produto é
 * justamente o que sinaliza que falta cadastrar.
 */
export async function getNavCategories(): Promise<Category[]> {
  const [categorias, produtos] = await Promise.all([
    repo().getCategories(),
    repo().getAllProducts(),
  ]);
  return categoriasComProduto(categorias, produtos);
}

export async function getBrands(): Promise<Brand[]> {
  return repo().getBrands();
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  return (await repo().getCategories()).find((c) => c.slug === slug) ?? null;
}

export async function getBrandBySlug(slug: string): Promise<Brand | null> {
  return (await repo().getBrands()).find((b) => b.slug === slug) ?? null;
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
/*
 * `formatPrice` NÃO é reexportado daqui.
 *
 * Vive em `./format`. Reexportar seria um atalho conveniente e uma armadilha:
 * um componente de cliente importaria daqui, arrastaria `data.ts` para o
 * pacote do navegador e, com DATABASE_URL definida, o driver do Postgres
 * junto. Quem precisa formatar importa de `@/modules/catalog/format`.
 */
