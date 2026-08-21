/**
 * Formatação de preço.
 *
 * Mora FORA de `data.ts` de propósito. É usada por componentes de cliente
 * (`ProductCard`, `ProductPurchasePanel`), e `data.ts` alcança o repositório —
 * que, com DATABASE_URL definida, alcança o Prisma. Importar daqui de um
 * componente de cliente arrastaria o driver de banco para o pacote do
 * navegador.
 *
 * Formatar não é acessar dado: separar os dois é o que mantém a fronteira.
 */
export function formatPrice(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}
