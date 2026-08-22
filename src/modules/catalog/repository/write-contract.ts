import type { EntradaProduto, EntradaCategoria } from "../validacao";
import type { ProductStatus } from "../types";

/**
 * Linha da listagem do PAINEL.
 *
 * Diferente de `ProductListItem`: traz `status` e os IDs de categoria e marca,
 * que a vitrine nao usa e o formulario precisa. E inclui rascunho e arquivado
 * — a vitrine so enxerga `active`, e um painel que escondesse o rascunho
 * deixaria a dona sem como voltar ao produto que comecou a cadastrar ontem.
 */
export interface ProdutoDoPainel {
  id: string;
  slug: string;
  nome: string;
  status: ProductStatus;
  categoriaId: string;
  categoriaNome: string;
  marcaNome: string;
  preco: number;
  precoPromocional?: number;
  promocaoAtiva: boolean;
  imagemUrl?: string;
  emEstoque: boolean;
}

/** O produto no formato que o formulario preenche. */
export interface ProdutoParaEdicao extends EntradaProduto {
  id: string;
}

/**
 * FRONTEIRA DE ESCRITA.
 *
 * Separado de `CatalogRepository` de proposito. Ler e escrever tem publicos
 * diferentes: a vitrine inteira le, e so o painel escreve. Um contrato so
 * obrigaria o repositorio de seed — que serve a vitrine — a declarar metodos
 * de escrita que ele nao pode honrar.
 *
 * EXISTE UMA IMPLEMENTACAO SO, a de Postgres. O seed NAO ganha escrita: gravar
 * em memoria some no request seguinte, e na Vercel cada request pode cair em
 * outra instancia. Seria o botao que finge salvar, ja recusado tres vezes
 * neste projeto. Sem DATABASE_URL, `obterRepositorioDeEscrita()` devolve null
 * e as telas mostram o formulario desabilitado com o motivo.
 *
 * `criarProduto` devolve o SLUG, nao o id: e com ele que a tela redireciona
 * para a ficha recem-criada, e e o que a dona reconhece.
 */
export interface CatalogWriteRepository {
  /** TODOS os produtos, inclusive rascunho e arquivado. */
  listarProdutosDoPainel(): Promise<ProdutoDoPainel[]>;

  /** O produto pelo slug, em qualquer situacao. `null` se nao existir. */
  obterProdutoParaEdicao(slug: string): Promise<ProdutoParaEdicao | null>;

  criarProduto(entrada: EntradaProduto): Promise<string>;
  atualizarProduto(id: string, entrada: EntradaProduto): Promise<void>;

  /** Tira da loja, mantem no painel. Reversivel. */
  arquivarProduto(id: string): Promise<void>;

  /** Apaga de vez. So oferecido de dentro do arquivo. */
  excluirProduto(id: string): Promise<void>;

  criarCategoria(entrada: EntradaCategoria): Promise<string>;
  atualizarCategoria(id: string, entrada: EntradaCategoria): Promise<void>;

  /**
   * LANCA quando ha produto vinculado, em vez de apagar em cascata.
   *
   * A relacao Product.categoryId e obrigatoria, entao o Postgres recusaria de
   * qualquer forma. A tela consulta `contarProdutosDaCategoria` antes e
   * desabilita o botao — isto aqui e a segunda barreira, para o caso de a
   * contagem ter mudado entre a consulta e o clique.
   */
  excluirCategoria(id: string): Promise<void>;

  contarProdutosDaCategoria(id: string): Promise<number>;
}
