import { NotFoundContent } from "@/components/institucional/NotFoundContent";

/**
 * "Não encontrado" das rotas da loja.
 *
 * Atende `notFound()` chamado por produto, categoria e marca. Precisa existir
 * dentro do grupo: sem ela, o `error.tsx` vizinho captura o `notFound()` e a
 * resposta sai como 200 em vez de 404.
 *
 * Não monta cabeçalho nem rodapé — o layout do grupo já cuida disso.
 */
export default function LojaNotFound() {
  return <NotFoundContent />;
}
