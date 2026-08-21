import type {
  Brand,
  Category,
  ProductListItem,
  ProductDetail,
} from "../types";

/**
 * FRONTEIRA ENTRE A VITRINE E A ORIGEM DOS DADOS.
 *
 * Existem duas implementações: `seed-repository` (memória, padrão) e
 * `prisma-repository` (Postgres). O seletor em `index.ts` escolhe pela
 * presença de `DATABASE_URL`.
 *
 * O QUE ESTÁ AQUI é só o que precisa consultar a origem. Recortes derivados
 * — destaques, promoções, relacionados — ficam DE FORA de propósito: são
 * funções puras sobre a lista completa, já testadas em `query.ts`. Colocá-las
 * no contrato obrigaria cada implementação a repetir a mesma regra de
 * negócio, e duas cópias de uma regra divergem com o tempo.
 *
 * Toda implementação é julgada pela mesma suíte (`contract.test.ts`). Se o
 * Postgres devolver um campo a menos ou a categoria em outra ordem, o teste
 * quebra ali — não numa página em produção.
 */
export interface CatalogRepository {
  getAllProducts(): Promise<ProductListItem[]>;
  getProductsByCategory(slug: string): Promise<ProductListItem[]>;
  getProductsByBrand(slug: string): Promise<ProductListItem[]>;
  getProductBySlug(slug: string): Promise<ProductDetail | null>;
  getCategories(): Promise<Category[]>;
  getBrands(): Promise<Brand[]>;
}
