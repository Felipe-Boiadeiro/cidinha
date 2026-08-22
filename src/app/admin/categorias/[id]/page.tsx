import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { Icon } from "@/components/ui/Icon";
import { CategoriaForm } from "@/components/admin/CategoriaForm";
import { ConfirmarExclusao } from "@/components/admin/ConfirmarExclusao";
import { carregarContexto } from "@/components/admin/carregar-produto";
import { getCategories, getAllProducts } from "@/modules/catalog/data";
import { excluirCategoria } from "../actions";

export const metadata = { title: "Editar categoria" };

export default async function AdminCategoriaDetalhe({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, contexto, categorias, produtos] = await Promise.all([
    params,
    carregarContexto(),
    getCategories(),
    getAllProducts(),
  ]);

  const categoria = categorias.find((c) => c.id === id);
  if (!categoria) notFound();

  const vinculados = produtos.filter((p) => p.categorySlug === categoria.slug).length;

  return (
    <AdminShell
      title={categoria.name}
      description={`Endereço na loja: /categoria/${categoria.slug}`}
    >
      <Link
        href="/admin/categorias"
        className="mb-6 inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
      >
        <Icon name="arrow-right" size={14} className="rotate-180" />
        Voltar para categorias
      </Link>

      <CategoriaForm
        valores={{
          id: categoria.id,
          nome: categoria.name,
          slug: categoria.slug,
          iconKey: categoria.iconKey ?? "",
        }}
        podeEscrever={contexto.podeEscrever}
        motivoDeBloqueio={contexto.motivoDeBloqueio}
      />

      {contexto.podeEscrever && (
        <section
          aria-labelledby="excluir-categoria"
          className="mt-12 max-w-xl rounded-lg border border-error-700/30 bg-error-50/40 p-6"
        >
          <h2 id="excluir-categoria" className="font-display text-lg text-error-700">
            Excluir categoria
          </h2>

          {vinculados > 0 ? (
            <>
              {/*
               * BLOQUEADO, com o caminho para destravar.
               *
               * Um botao que estoura erro depois do clique faria a dona
               * descobrir o problema no pior momento. Aqui ela ve a contagem
               * antes, e o link ja abre a lista filtrada por esta categoria —
               * que e exatamente onde ela precisa ir para mover os produtos.
               */}
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                <strong className="text-ink">
                  {vinculados} {vinculados === 1 ? "produto usa" : "produtos usam"}
                </strong>{" "}
                esta categoria. Mova {vinculados === 1 ? "esse produto" : "esses produtos"}{" "}
                para outra categoria antes de excluir.
              </p>

              <Link
                href={`/admin/produtos?categoria=${categoria.id}`}
                className="mt-4 inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
              >
                Ver {vinculados === 1 ? "o produto" : "os produtos"}
                <Icon name="arrow-right" size={14} />
              </Link>
            </>
          ) : (
            <>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Nenhum produto usa esta categoria, então ela pode sair sem
                deixar nada para trás.
              </p>

              <div className="mt-4">
                <ConfirmarExclusao
                  rotuloDoBotao="Excluir categoria"
                  titulo="Excluir esta categoria?"
                  consequencia={`"${categoria.name}" sai do banco de dados. Como nenhum produto a usa, nada mais é afetado. Isto não tem volta.`}
                  rotuloDeConfirmacao="Excluir"
                  acao={excluirCategoria}
                  camposOcultos={{ id: categoria.id }}
                />
              </div>
            </>
          )}
        </section>
      )}
    </AdminShell>
  );
}
