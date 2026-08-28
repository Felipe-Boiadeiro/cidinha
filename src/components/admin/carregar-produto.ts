import {
  getProductBySlug,
  getAllProducts,
  getCategories,
  getBrands,
} from "@/modules/catalog/data";
import type { ProdutoDoPainel } from "@/modules/catalog/repository/write-contract";
import { obterRepositorioDeEscrita } from "@/modules/catalog/repository";
import { autenticacaoConfigurada } from "@/lib/admin-guard";
import type { ValoresDoProduto } from "./ProdutoForm";

/**
 * O que o formulário de produto precisa para se desenhar.
 *
 * Um lugar só porque a tela de criar e a de editar carregam quase a mesma
 * coisa, e porque a decisão de PODER ESCREVER tem duas causas independentes —
 * banco e senha — que precisam ser explicadas com textos diferentes.
 */

export interface ContextoDoFormulario {
  categorias: { id: string; name: string }[];
  marcas: { id: string; name: string }[];
  podeEscrever: boolean;
  motivoDeBloqueio?: string;
}

/** Preço para o campo de texto: vírgula, que é como se digita aqui. */
function paraCampo(valor: number | undefined): string {
  if (valor === undefined) return "";
  return valor.toFixed(2).replace(".", ",");
}

export async function carregarContexto(): Promise<ContextoDoFormulario> {
  const [categorias, marcas] = await Promise.all([getCategories(), getBrands()]);
  const escrita = obterRepositorioDeEscrita();
  const temSenha = autenticacaoConfigurada();

  /*
   * DUAS CAUSAS, DUAS EXPLICAÇÕES.
   *
   * Dizer só "edição indisponível" faria a dona — ou quem for configurar o
   * ambiente — ficar sem saber o que destravar. Sem banco não há onde gravar;
   * sem senha, gravar seria abrir o catálogo para quem tiver o endereço.
   */
  let motivoDeBloqueio: string | undefined;
  if (!escrita) {
    motivoDeBloqueio =
      "Não há banco de dados configurado, então não existe onde gravar — e um " +
      "formulário que aceita digitação e perde tudo no próximo request seria " +
      "pior que um desabilitado. Defina DATABASE_URL para habilitar a edição.";
  } else if (!temSenha) {
    motivoDeBloqueio =
      "O banco está configurado, mas o painel não tem senha. Habilitar a " +
      "escrita agora deixaria qualquer pessoa com o endereço alterando o " +
      "catálogo. Defina ADMIN_PASSWORD e ADMIN_SESSION_SECRET.";
  }

  return {
    categorias: categorias.map((c) => ({ id: c.id, name: c.name })),
    marcas: marcas.map((b) => ({ id: b.id, name: b.name })),
    podeEscrever: Boolean(escrita) && temSenha,
    motivoDeBloqueio,
  };
}

/** Formulário vazio, com um produto nascendo como rascunho. */
export function valoresEmBranco(): ValoresDoProduto {
  return {
    nome: "",
    slug: "",
    descricao: "",
    descricaoCurta: "",
    categoriaId: "",
    marcaId: "",
    preco: "",
    precoPromocional: "",
    promocaoAtiva: false,
    // Nasce rascunho: ela preenche em duas sessões sem um produto pela metade
    // no ar.
    status: "draft",
    imagens: [{ url: "", altText: "" }],
  };
}

/**
 * Carrega um produto existente para o formulário.
 *
 * Com banco, usa `obterProdutoParaEdicao`, que enxerga rascunho e arquivado.
 * Sem banco, cai na leitura da vitrine — que só tem produto publicado, e cujos
 * ids de categoria e marca precisam ser resolvidos pelo slug. O painel em modo
 * de leitura continua funcionando como sempre funcionou.
 */
export async function carregarProduto(
  slug: string,
): Promise<ValoresDoProduto | null> {
  const escrita = obterRepositorioDeEscrita();

  if (escrita) {
    const p = await escrita.obterProdutoParaEdicao(slug);
    if (!p) return null;

    return {
      id: p.id,
      nome: p.nome,
      slug: p.slug,
      descricao: p.descricao,
      descricaoCurta: p.descricaoCurta ?? "",
      categoriaId: p.categoriaId,
      marcaId: p.marcaId,
      preco: paraCampo(p.preco),
      precoPromocional: paraCampo(p.precoPromocional),
      promocaoAtiva: p.promocaoAtiva,
      status: p.status,
      imagens: p.imagens,
    };
  }

  const p = await getProductBySlug(slug);
  if (!p) return null;

  const [categorias, marcas] = await Promise.all([getCategories(), getBrands()]);

  return {
    nome: p.name,
    slug: p.slug,
    descricao: p.description,
    descricaoCurta: p.shortDescription ?? "",
    categoriaId: categorias.find((c) => c.slug === p.categorySlug)?.id ?? "",
    marcaId: marcas.find((b) => b.slug === p.brandSlug)?.id ?? "",
    preco: paraCampo(p.price),
    precoPromocional: paraCampo(p.promotionalPrice),
    promocaoAtiva: p.promotionalPrice !== undefined,
    // A vitrine só entrega produto publicado, então esta é a única situação
    // possível por este caminho.
    status: "active",
    imagens: p.images.map((i) => ({ url: i.url, altText: i.altText })),
  };
}

/**
 * A listagem do painel, com ou sem banco.
 *
 * Com banco, vem de `listarProdutosDoPainel`, que enxerga rascunho e
 * arquivado. Sem banco, e derivada da vitrine — que so tem publicado, e por
 * isso todo item aparece como `active`. Não e disfarce: sem banco não existe
 * rascunho para mostrar, porque não existe onde cria-lo.
 */
export async function listarProdutosDoPainelOuVitrine(): Promise<ProdutoDoPainel[]> {
  const escrita = obterRepositorioDeEscrita();
  if (escrita) return escrita.listarProdutosDoPainel();

  const [produtos, categorias] = await Promise.all([getAllProducts(), getCategories()]);

  return produtos.map((p) => ({
    id: p.id,
    slug: p.slug,
    nome: p.name,
    status: "active" as const,
    categoriaId: categorias.find((c) => c.slug === p.categorySlug)?.id ?? "",
    categoriaNome: categorias.find((c) => c.slug === p.categorySlug)?.name ?? p.categorySlug,
    marcaNome: p.brandName,
    preco: p.price,
    precoPromocional: p.promotionalPrice,
    promocaoAtiva: p.promotionalPrice !== undefined,
    imagemUrl: p.image?.url,
    emEstoque: p.inStock,
  }));
}
