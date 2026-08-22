import type { ProdutoDoPainel } from "@/modules/catalog/repository/write-contract";
import { normalizarBusca } from "@/modules/catalog/query";

/**
 * Busca e filtros da listagem do painel.
 *
 * Funcao pura, no mesmo espirito de `query.ts`: a regra fica testavel sem DOM
 * e sem banco, e continua valendo quando a listagem crescer a ponto de exigir
 * filtro no SQL.
 *
 * DIFERE DA BUSCA DA LOJA num ponto: aqui a busca vazia devolve TUDO. Na loja,
 * termo vazio devolve lista vazia — quem nao digitou nada nao pediu resultado.
 * No painel a tela abre sem busca e precisa mostrar o catalogo inteiro.
 *
 * A normalizacao e a MESMA de `query.ts`, importada de la. Duas normalizacoes
 * diferentes fariam "serum" achar o produto na loja e nao acha-lo no painel.
 */

export interface FiltrosDoPainel {
  busca?: string;
  categoriaId?: string;
  status?: string;
  /** "sem" mostra so o que esgotou. Preservado da versao anterior da tela. */
  estoque?: string;
}

export function filtrarProdutosDoPainel(
  produtos: ProdutoDoPainel[],
  filtros: FiltrosDoPainel,
): ProdutoDoPainel[] {
  const termo = normalizarBusca(filtros.busca ?? "");

  return produtos.filter((p) => {
    // Filtro vazio e o "todas" do seletor: ausencia de criterio, nao um valor
    // a casar. Compara-lo como valor deixaria a lista sempre vazia.
    if (filtros.categoriaId && p.categoriaId !== filtros.categoriaId) return false;
    if (filtros.status && p.status !== filtros.status) return false;
    if (filtros.estoque === "sem" && p.emEstoque) return false;

    if (!termo) return true;

    // Nome, marca e categoria: e por onde a dona procura. O slug fica de fora
    // de proposito — ela pensa no produto pelo nome, nao pelo endereco.
    const alvo = normalizarBusca(`${p.nome} ${p.marcaNome} ${p.categoriaNome}`);
    return alvo.includes(termo);
  });
}
