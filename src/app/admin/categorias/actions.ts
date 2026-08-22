"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirSessao } from "@/lib/admin-guard";
import { obterRepositorioDeEscrita } from "@/modules/catalog/repository";
import { getCategories } from "@/modules/catalog/data";
import { lerEntradaCategoria } from "@/modules/catalog/formulario";
import type { EntradaCategoria } from "@/modules/catalog/validacao";
import {
  validarCategoria,
  type EstadoDoFormulario,
} from "@/modules/catalog/validacao";
import { slugUnico } from "@/modules/catalog/slug";

/**
 * AÇÕES DE CATEGORIA.
 *
 * Mesma disciplina das ações de produto: `exigirSessao()` na primeira linha,
 * antes de tocar no FormData.
 *
 * Categoria não tem `status`, então `getCategories()` já devolve TODAS — o que
 * permite resolver colisão de slug aqui, antes de tentar gravar. Para produto
 * isso não é possível (a consulta filtra por `active`), e lá a colisão é
 * tratada pelo erro do banco.
 */

function revalidarCategorias() {
  // A categoria aparece no menu, na vitrine de categorias e nos filtros do
  // catálogo — não só no painel.
  revalidatePath("/", "layout");
  revalidatePath("/admin/categorias");
}

type Estado = EstadoDoFormulario<EntradaCategoria>;

export async function salvarCategoria(
  _anterior: Estado,
  formData: FormData,
): Promise<Estado> {
  await exigirSessao();

  const escrita = obterRepositorioDeEscrita();
  if (!escrita) {
    return {
      valores: lerEntradaCategoria(formData),
      mensagem:
        "Não há banco de dados configurado, então não existe onde gravar. " +
        "Defina DATABASE_URL para habilitar a edição.",
    };
  }

  const entrada = lerEntradaCategoria(formData);
  const existentes = await getCategories();

  const erros = validarCategoria(
    entrada,
    existentes.map((c) => ({ id: c.id, slug: c.slug })),
  );
  if (erros.length > 0) return { erros, valores: entrada };

  if (entrada.id) {
    await escrita.atualizarCategoria(entrada.id, entrada);
  } else {
    /*
     * Sufixo automático na CRIAÇÃO, e só nela.
     *
     * Aqui a validação já garantiu que não há colisão; isto cobre a corrida
     * entre a consulta e a gravação. Numa categoria nova o endereço exato não
     * importa a ninguém, então resolver em silêncio é melhor que devolver um
     * erro que a dona resolveria acrescentando um número na mão.
     */
    await escrita.criarCategoria({
      ...entrada,
      slug: slugUnico(entrada.slug, existentes.map((c) => c.slug)),
    });
  }

  revalidarCategorias();
  redirect("/admin/categorias?salvo=1");
}

export async function excluirCategoria(formData: FormData): Promise<void> {
  await exigirSessao();

  const escrita = obterRepositorioDeEscrita();
  if (!escrita) return;

  const id = String(formData.get("id"));

  /*
   * Conta ANTES de tentar apagar, em vez de capturar a falha.
   *
   * Um `catch` cego aqui reportaria "categoria vinculada" para QUALQUER erro
   * — banco fora do ar inclusive — e a dona passaria a procurar produtos numa
   * categoria vazia. Perguntar primeiro deixa a resposta ser específica, e o
   * erro inesperado sobe para a tela de erro, que é onde ele deve aparecer.
   *
   * A tela já desabilita o botão nesse caso; isto cobre o intervalo entre
   * abrir a tela e clicar, se um produto tiver sido movido para cá no meio.
   */
  const vinculados = await escrita.contarProdutosDaCategoria(id);
  if (vinculados > 0) {
    redirect(`/admin/categorias?erro=vinculada&quantos=${vinculados}`);
  }

  await escrita.excluirCategoria(id);

  revalidarCategorias();
  redirect("/admin/categorias?excluida=1");
}
