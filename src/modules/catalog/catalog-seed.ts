import type { ProductListItem } from "./types";

/**
 * CATÁLOGO REAL DA LOJA.
 *
 * Origem: o caderno de estoque da dona, fotografado em 22/08/2026, seção
 * Natura. Cada item foi conferido contra o catálogo oficial (natura.com.br)
 * antes de entrar aqui — nome completo, linha e volume vêm de lá, não da
 * leitura do caderno.
 *
 * ENTRARAM SÓ OS CONFIRMADOS. Ficaram de fora, de propósito:
 *
 *   - itens cujo nome não existe no catálogo oficial ("morango e baunilha",
 *     "urbano norte", "luna brilho", "pêra");
 *   - itens sem preço anotado no caderno (o bloco de desodorante em creme);
 *   - itens cuja linha e aroma existem, mas não naquele formato específico
 *     (Kaiak Aventura Feminino, Kaiak Oceano Feminino, os cremes de 78,90).
 *
 * Inventar qualquer um deles colocaria no ar um produto que a loja não tem.
 *
 * NENHUM PRODUTO TEM FOTO, e isso é deliberado. Ela ainda não fotografou o
 * estoque, e a alternativa seria pendurar foto de banco de imagens num produto
 * de marca real — o erro que este projeto já corrigiu uma vez, quando cinco
 * fotos exibiam marcas de terceiros em produtos anunciados como de outra
 * marca. O card mostra "Foto em breve" enquanto isso.
 *
 * AVON E ABELHA RAINHA ainda não estão aqui: o caderno tem seções próprias
 * para elas, que ainda não foram fotografadas.
 */

const IMG = "https://images.unsplash.com/photo-";

/**
 * Fotografia EDITORIAL — hero, banner e seção institucional.
 *
 * Não são fotos de produto e não são apresentadas como tal: são ambientação.
 * É por isso que continuam sendo de banco de imagens enquanto as fotos do
 * estoque não existem. Ver ASSETS.md e ADR-012.
 */
export const PHOTO = {
  oilEucalyptus: "1617897903246-719242758050",
  handSerum: "1620916297397-a4a5402a3c6c",
  amberPedestal: "1608571423902-eed4a5ad8108",
} as const;

/** Atalho para quando as fotos de produto existirem. */
export const fotoDeProduto = (id: string, altText: string) => ({
  url: `${IMG}${id}?w=800&h=800&fit=crop&q=80`,
  altText,
});

/**
 * Preços e disponibilidade vêm do caderno. Onde ele não anotou quantidade, o
 * produto entra como disponível — ele está no estoque, só não foi contado.
 */
export const catalog: ProductListItem[] = [
  // ------------------------------------------------- Perfumaria masculina
  {
    id: "nat-homem-nos-parfum",
    slug: "deo-parfum-natura-homem-nos",
    name: "Deo Parfum Natura Homem Nós",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 279.9,
    variantLabel: "100 ml",
    inStock: true,
  },
  {
    id: "nat-homem-absoluto-parfum",
    slug: "deo-parfum-natura-homem-absoluto",
    name: "Deo Parfum Natura Homem Absoluto",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 279.9,
    variantLabel: "100 ml",
    inStock: true,
  },
  {
    id: "nat-homem-identidad-parfum",
    slug: "deo-parfum-natura-homem-identidad",
    name: "Deo Parfum Natura Homem Identidad",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 279.9,
    variantLabel: "100 ml",
    inStock: true,
  },
  {
    id: "nat-essencial-m-parfum",
    slug: "deo-parfum-essencial-masculino",
    name: "Deo Parfum Essencial Masculino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 279.9,
    variantLabel: "100 ml",
    inStock: true,
  },
  {
    id: "nat-homem-colonia",
    slug: "deo-colonia-natura-homem",
    name: "Deo Colônia Natura Homem",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 244.9,
    variantLabel: "100 ml",
    inStock: true,
  },
  {
    id: "nat-kaiak-classico-m",
    slug: "deo-colonia-kaiak-classico-masculino",
    name: "Deo Colônia Kaiak Clássico Masculino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 189.9,
    variantLabel: "100 ml",
    inStock: true,
  },
  {
    id: "nat-kaiak-urbe-m",
    slug: "deo-colonia-kaiak-urbe-masculino",
    name: "Deo Colônia Kaiak Urbe Masculino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 189.9,
    variantLabel: "100 ml",
    inStock: true,
  },
  {
    id: "nat-kaiak-aventura-m",
    slug: "deo-colonia-kaiak-aventura-masculino",
    name: "Deo Colônia Kaiak Aventura Masculino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 178.9,
    variantLabel: "100 ml",
    inStock: true,
  },

  // -------------------------------------------------- Perfumaria feminina
  {
    id: "nat-essencial-exclusivo-f",
    slug: "deo-parfum-essencial-exclusivo-feminino",
    name: "Deo Parfum Essencial Exclusivo Feminino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 279.9,
    variantLabel: "100 ml",
    inStock: true,
  },
  {
    id: "nat-essencial-exclusivo-floral",
    slug: "deo-parfum-essencial-exclusivo-floral",
    name: "Deo Parfum Essencial Exclusivo Floral Feminino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 279.9,
    variantLabel: "100 ml",
    inStock: true,
  },
  {
    id: "nat-ilia-completa",
    slug: "deo-parfum-ilia-completa",
    name: "Deo Parfum Ilía Completa",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 279.9,
    variantLabel: "50 ml",
    inStock: true,
  },
  {
    id: "nat-luna-marcante",
    slug: "deo-colonia-luna-marcante",
    name: "Deo Colônia Luna Marcante",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 185.9,
    variantLabel: "75 ml",
    inStock: true,
  },
  {
    id: "nat-luna-absoluta",
    slug: "deo-colonia-luna-absoluta",
    name: "Deo Colônia Luna Absoluta",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 185.9,
    variantLabel: "75 ml",
    inStock: true,
  },
  {
    id: "nat-kriska-classica",
    slug: "deo-colonia-kriska-classica",
    name: "Deo Colônia Kriska Clássica",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 169.9,
    variantLabel: "100 ml",
    inStock: true,
  },
  {
    id: "nat-kriska-drama",
    slug: "deo-colonia-kriska-drama",
    name: "Deo Colônia Kriska Drama",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 169.9,
    variantLabel: "100 ml",
    inStock: true,
  },
  {
    id: "nat-kriska-jeans",
    slug: "deo-colonia-kriska-jeans",
    name: "Deo Colônia Kriska Jeans",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 169.9,
    variantLabel: "100 ml",
    inStock: true,
  },
  {
    id: "nat-kriska-delirio",
    slug: "deo-colonia-kriska-delirio",
    name: "Deo Colônia Kriska Delírio",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 169.9,
    variantLabel: "100 ml",
    inStock: true,
  },
  {
    id: "nat-kaiak-classico-f",
    slug: "deo-colonia-kaiak-classico-feminino",
    name: "Deo Colônia Kaiak Clássico Feminino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "perfumes",
    price: 169.9,
    variantLabel: "100 ml",
    inStock: true,
  },

  // ----------------------------------------------------------- Desodorante
  {
    id: "nat-refil-kaiak-m",
    slug: "refil-desodorante-kaiak-masculino",
    name: "Refil Desodorante Kaiak Masculino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 44.9,
    variantLabel: "Refil",
    inStock: true,
  },
  {
    id: "nat-refil-kaiak-aventura-m",
    slug: "refil-desodorante-kaiak-aventura-masculino",
    name: "Refil Desodorante Kaiak Aventura Masculino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 44.9,
    variantLabel: "Refil",
    inStock: true,
  },
  {
    id: "nat-refil-kaiak-oceano-m",
    slug: "refil-desodorante-kaiak-oceano-masculino",
    name: "Refil Desodorante Kaiak Oceano Masculino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 44.9,
    variantLabel: "Refil",
    inStock: true,
  },
  {
    id: "nat-refil-biografia-m",
    slug: "refil-desodorante-biografia-masculino",
    name: "Refil Desodorante Natura Biografia Masculino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 44.9,
    variantLabel: "Refil",
    inStock: true,
  },
  {
    id: "nat-refil-biografia-f",
    slug: "refil-desodorante-biografia-feminino",
    name: "Refil Desodorante Natura Biografia Feminino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 44.9,
    variantLabel: "Refil",
    inStock: true,
  },
  {
    id: "nat-refil-homem",
    slug: "refil-desodorante-natura-homem",
    name: "Refil Desodorante Natura Homem",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 44.9,
    variantLabel: "Refil",
    inStock: true,
  },
  {
    id: "nat-spray-kaiak-m",
    slug: "desodorante-spray-kaiak-masculino",
    name: "Desodorante Spray Kaiak Masculino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 56.9,
    variantLabel: "Spray",
    inStock: true,
  },
  {
    id: "nat-spray-homem-nos",
    slug: "desodorante-natura-homem-nos",
    name: "Desodorante Natura Homem Nós",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 56.9,
    variantLabel: "Spray",
    inStock: true,
  },
  {
    id: "nat-spray-biografia-m",
    slug: "desodorante-spray-biografia-masculino",
    name: "Desodorante Spray Natura Biografia Masculino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 56.9,
    variantLabel: "Spray",
    inStock: true,
  },
  {
    id: "nat-spray-homem-tato",
    slug: "desodorante-natura-homem-tato",
    name: "Desodorante Natura Homem Tato",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 56.9,
    variantLabel: "Spray",
    inStock: true,
  },
  {
    id: "nat-spray-biografia-f",
    slug: "desodorante-spray-biografia-feminino",
    name: "Desodorante Spray Natura Biografia Feminino",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 56.9,
    variantLabel: "Spray",
    inStock: true,
  },

  // --------------------------------------------------------- Body splash
  {
    id: "nat-splash-cereja-avela",
    slug: "body-splash-tododia-cereja-e-avela",
    name: "Body Splash Tododia Cereja e Avelã",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 96.9,
    variantLabel: "200 ml",
    inStock: true,
  },
  {
    id: "nat-splash-algodao",
    slug: "body-splash-tododia-algodao",
    name: "Body Splash Tododia Algodão",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 96.9,
    variantLabel: "200 ml",
    inStock: true,
  },
  {
    id: "nat-splash-caramelo-salgado",
    slug: "body-splash-tododia-caramelo-salgado",
    name: "Body Splash Tododia Caramelo Salgado",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 96.9,
    variantLabel: "200 ml",
    inStock: true,
  },
  {
    id: "nat-splash-pistache",
    slug: "body-splash-tododia-pistache-em-creme",
    name: "Body Splash Tododia Pistache em Creme",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 96.9,
    variantLabel: "200 ml",
    inStock: true,
  },

  // ------------------------------------------------- Hidratante corporal
  {
    id: "nat-creme-macadamia",
    slug: "creme-nutritivo-corporal-tododia-macadamia",
    name: "Creme Nutritivo Corporal Tododia Macadâmia",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 29.9,
    variantLabel: "400 ml",
    inStock: true,
  },
  {
    id: "nat-creme-amora-jabuticaba",
    slug: "creme-nutritivo-corporal-tododia-amora-vermelha-e-jabuticaba",
    name: "Creme Nutritivo Corporal Tododia Amora Vermelha e Jabuticaba",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 29.9,
    variantLabel: "400 ml",
    inStock: true,
  },

  // ------------------------------------------------------------ Sabonetes
  {
    id: "nat-sab-maca-caramelada",
    slug: "sabonete-em-barra-tododia-maca-caramelada-e-baunilha",
    name: "Sabonete em Barra Tododia Maçã Caramelada e Baunilha",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 3.9,
    variantLabel: "90 g",
    inStock: true,
  },
  {
    id: "nat-sab-manga-rosa",
    slug: "sabonete-em-barra-tododia-manga-rosa-e-agua-de-coco",
    name: "Sabonete em Barra Tododia Manga Rosa e Água de Coco",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 3.9,
    variantLabel: "90 g",
    inStock: true,
  },
  {
    id: "nat-sab-macadamia",
    slug: "sabonete-em-barra-tododia-macadamia",
    name: "Sabonete em Barra Tododia Macadâmia",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 3.9,
    variantLabel: "90 g",
    inStock: true,
  },
  {
    id: "nat-sab-amora-jabuticaba",
    slug: "sabonete-em-barra-tododia-amora-vermelha-e-jabuticaba",
    name: "Sabonete em Barra Tododia Amora Vermelha e Jabuticaba",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 3.9,
    variantLabel: "90 g",
    inStock: true,
  },
  {
    id: "nat-sab-roma-flor-amora",
    slug: "sabonete-em-barra-tododia-roma-e-flor-de-amora",
    name: "Sabonete em Barra Tododia Romã e Flor de Amora",
    brandName: "Natura",
    brandSlug: "natura",
    categorySlug: "corpo",
    price: 3.9,
    variantLabel: "90 g",
    inStock: true,
  },
];

/**
 * Descrição e atributos por produto.
 *
 * VAZIO de propósito. A descrição de cada produto é texto que a Natura
 * escreve; copiá-la para cá seria republicar conteúdo de terceiro, e inventar
 * uma seria pior. Até a dona escrever as dela, todos usam `defaultDetail`,
 * que fala da curadoria da loja e não afirma nada sobre o produto.
 */
export const productDetails: Record<
  string,
  {
    description?: string;
    variants?: { id: string; label: string; price: number; promotionalPrice?: number; inStock: boolean }[];
    attributes?: Record<string, string>;
  }
> = {};

export const defaultDetail = {
  description:
    "Produto selecionado pela curadoria da Cidinha. Escolhemos cada item pensando em qualidade, procedência e no resultado que ele entrega no uso do dia a dia. Se ficar em dúvida entre duas opções, chame a gente no WhatsApp que ajudamos a escolher.",
  variants: [] as { id: string; label: string; price: number; promotionalPrice?: number; inStock: boolean }[],
  attributes: {
    Procedência: "Produto original, de distribuidor oficial",
    Entrega: "Enviamos para todo o Brasil",
  },
};
