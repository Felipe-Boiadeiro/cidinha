"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirSessao } from "@/lib/admin-guard";
import { obterRepositorioDeEscrita } from "@/modules/catalog/repository";
import { getCategories, getBrands } from "@/modules/catalog/data";
import {
  lerEntradaProduto,
  lerValoresBrutos,
  type ValoresBrutosDoProduto,
} from "@/modules/catalog/formulario";
import {
  validarProduto,
  type EstadoDoFormulario,
} from "@/modules/catalog/validacao";

export type { EstadoDoFormulario };

/**
 * AÇÕES DE PRODUTO.
 *
 * TODA ação começa com `exigirSessao()`, na primeira linha, ANTES de ler o
 * FormData. Não é redundância com o `proxy.ts`: a Server Action é um POST com
 * endereço próprio, e quem o conhece a chama direto, sem passar por página
 * nenhuma. O proxy protege navegação; a fronteira de verdade é aqui.
 *
 * A ordem é sempre: sessão → validação → gravação → revalidação.
 */

/** Erro de unicidade do Postgres, repassado pelo Prisma. */
function ehSlugDuplicado(erro: unknown): boolean {
  return (
    typeof erro === "object" &&
    erro !== null &&
    "code" in erro &&
    (erro as { code: unknown }).code === "P2002"
  );
}

/**
 * Recalcula o que mudou na LOJA, não só no painel.
 *
 * Criar um produto altera a home, o catálogo, a página da categoria e a da
 * marca. Revalidar só `/admin/produtos` deixaria a vitrine mostrando o
 * catálogo antigo, e a dona concluiria que o cadastro não funcionou.
 */
function revalidarVitrine(slug?: string) {
  revalidatePath("/", "layout");
  revalidatePath("/admin/produtos");

  /*
   * O PADRAO DA ROTA, nao so o caminho literal.
   *
   * `revalidatePath("/produto/abc")` nao limpa a pagina de um produto gerado
   * por `generateStaticParams`: ela continua servida do cache. Arquivar um
   * produto tirava ele da consulta e a loja seguia respondendo 200 com a
   * pagina antiga — o produto sumia do catalogo e continuava acessivel por
   * link direto, que e o pior dos dois mundos.
   *
   * A forma com `"page"` invalida TODAS as instancias da rota dinamica. E mais
   * abrangente do que o necessario, e e o que de fato funciona.
   */
  revalidatePath("/produto/[slug]", "page");
  if (slug) revalidatePath(`/produto/${slug}`);
}

type Estado = EstadoDoFormulario<ValoresBrutosDoProduto>;

export async function salvarProduto(
  _anterior: Estado,
  formData: FormData,
): Promise<Estado> {
  await exigirSessao();

  /*
   * Os valores digitados voltam em TODA saida que nao seja sucesso.
   *
   * O React reseta os campos nao controlados apos a action; devolve-los faz
   * deles o novo defaultValue, e o formulario reaparece preenchido. Sem isto,
   * um erro em um campo custava o cadastro inteiro.
   */
  const valores = lerValoresBrutos(formData);

  const escrita = obterRepositorioDeEscrita();
  if (!escrita) {
    return {
      valores,
      mensagem:
        "Não há banco de dados configurado, então não existe onde gravar. " +
        "Defina DATABASE_URL para habilitar a edição.",
    };
  }

  const entrada = lerEntradaProduto(formData);
  const id = String(formData.get("id") ?? "").trim();

  const [categorias, marcas] = await Promise.all([getCategories(), getBrands()]);
  const erros = validarProduto(
    entrada,
    categorias.map((c) => c.id),
    marcas.map((b) => b.id),
  );
  if (erros.length > 0) return { erros, valores };

  let slugFinal = entrada.slug;

  try {
    if (id) {
      // Editar NÃO troca o slug — o repositório o ignora de propósito, porque
      // ele é o endereço do produto e trocá-lo quebra links já compartilhados.
      await escrita.atualizarProduto(id, entrada);
      slugFinal = String(formData.get("slugAtual") ?? entrada.slug);
    } else {
      slugFinal = await escrita.criarProduto(entrada);
    }
  } catch (erro) {
    if (ehSlugDuplicado(erro)) {
      // A mensagem do Postgres ("unique constraint violation") não diz nada a
      // quem está cadastrando. Vira erro do campo, e a tela leva o foco até ele.
      return {
        valores,
        erros: [
          {
            campo: "slug",
            mensagem:
              "Já existe um produto com este endereço. Edite o endereço para continuar.",
          },
        ],
      };
    }
    throw erro;
  }

  revalidarVitrine(slugFinal);

  // Fora do try: `redirect` sinaliza por exceção, e o catch acima a engoliria.
  redirect(`/admin/produtos/${slugFinal}?salvo=1`);
}

export async function arquivarProduto(formData: FormData): Promise<void> {
  await exigirSessao();

  const escrita = obterRepositorioDeEscrita();
  if (!escrita) return;

  await escrita.arquivarProduto(String(formData.get("id")));
  revalidarVitrine(String(formData.get("slug") ?? ""));
  redirect("/admin/produtos?arquivado=1");
}

export async function excluirProduto(formData: FormData): Promise<void> {
  await exigirSessao();

  const escrita = obterRepositorioDeEscrita();
  if (!escrita) return;

  // Só chega aqui pelo caminho do arquivo: a lista não oferece exclusão
  // definitiva direto, para o clique errado custar um arquivamento reversível
  // em vez de um produto perdido.
  await escrita.excluirProduto(String(formData.get("id")));
  revalidarVitrine();
  redirect("/admin/produtos?excluido=1");
}
