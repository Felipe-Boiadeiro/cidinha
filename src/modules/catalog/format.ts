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
