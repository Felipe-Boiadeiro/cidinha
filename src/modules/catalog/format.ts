import type { ProductListItem } from "./types";

/**
 * Formatação de preço e cálculo de desconto.
 *
 * Mora FORA de `data.ts` de propósito. É usada por componentes de cliente
 * (`ProductCard`, `ProductPurchasePanel`), e `data.ts` alcança o repositório —
 * que, com DATABASE_URL definida, alcança o Prisma. Importar daqui de um
 * componente de cliente arrastaria o driver de banco para o pacote do
 * navegador.
 *
 * Formatar não é acessar dado: separar os dois é o que mantém a fronteira.
 * `ProductListItem` entra só como TIPO, que desaparece na compilação.
 *
 * Quem renderiza preço em grade deve aplicar a classe `.preco` (globals.css),
 * que liga numerais tabulares: sem eles, o "1" ocupa menos largura que o "9" e
 * os valores de uma coluna de cards deixam de alinhar entre si.
 */
export function formatPrice(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

/**
 * Percentual inteiro de desconto — DERIVADO, nunca persistido.
 *
 * Guardar o percentual numa coluna garantiria, com o tempo, um número que não
 * corresponde aos dois preços ao lado dele.
 *
 * Devolve `undefined` em vez de zero quando não há desconto: zero é um
 * percentual válido de se exibir, e "0% OFF" na vitrine é pior que selo
 * nenhum. `undefined` faz o selo simplesmente não existir.
 */
export function percentualDeDesconto(
  preco: number,
  promocional: number | undefined,
): number | undefined {
  if (promocional === undefined) return undefined;

  // Preço zero faria a divisão devolver Infinity, e a vitrine anunciaria
  // "Infinity% OFF". Promocional maior ou igual não é desconto.
  if (!(preco > 0) || !(promocional < preco)) return undefined;

  return Math.round(((preco - promocional) / preco) * 100);
}

/**
 * Item da vitrine com o selo de desconto preenchido.
 *
 * Existia DUPLICADO: `withDiscount` no repositório de seed e `comDesconto` no
 * de Prisma, idênticos. Duas cópias da mesma regra divergem, e o resultado
 * seria a mesma promoção mostrando percentuais diferentes conforme a origem
 * dos dados fosse memória ou Postgres.
 */
export function comDesconto(item: ProductListItem): ProductListItem {
  const percentual = percentualDeDesconto(item.price, item.promotionalPrice);
  if (percentual === undefined) return item;

  return { ...item, discountPercentage: percentual };
}
