import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { getCategories, getAllProducts } from "@/modules/catalog/data";
import { formatPrice } from "@/modules/catalog/format";
import { calcularMetricas } from "@/modules/admin/metrics";
import { carregarContexto } from "@/components/admin/carregar-produto";

export const metadata = { title: "Categorias" };

export default async function AdminCategorias({
  searchParams,
}: {
  searchParams: Promise<{
    salvo?: string;
    excluida?: string;
    erro?: string;
    quantos?: string;
  }>;
}) {
  const [params, contexto, categorias, produtos] = await Promise.all([
    searchParams,
    carregarContexto(),
    getCategories(),
    getAllProducts(),
  ]);

  const linhas = categorias.map((c) => {
    const daCategoria = produtos.filter((p) => p.categorySlug === c.slug);
    return { categoria: c, ...calcularMetricas(daCategoria) };
  });

  return (
    <AdminShell
      title="Categorias"
      description="Como o catálogo se distribui entre as categorias. Categoria vazia não aparece no menu da loja."
    >
      {(params.salvo === "1" || params.excluida === "1") && (
        <p
          role="status"
          className="mb-6 flex items-start gap-3 rounded-lg border border-success-700/30 bg-success-50 px-5 py-4 text-sm leading-relaxed text-success-700"
        >
          <Icon name="check" size={18} className="mt-0.5 shrink-0" />
          {params.salvo === "1" ? "Categoria salva." : "Categoria excluída."}
        </p>
      )}

      {params.erro === "vinculada" && (
        /*
         * Só aparece na corrida: a tela de edição já bloqueia o botão quando há
         * produto vinculado. Isto cobre o caso de um produto ter sido movido
         * para cá enquanto aquela tela estava aberta.
         */
        <p
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-lg border border-error-700/30 bg-error-50 px-5 py-4 text-sm leading-relaxed text-error-700"
        >
          <Icon name="shield" size={18} className="mt-0.5 shrink-0" />
          <span>
            A categoria não foi excluída: {params.quantos ?? "alguns"} produto(s)
            passaram a usá-la. Mova esses produtos e tente de novo.
          </span>
        </p>
      )}

      {contexto.podeEscrever && (
        <div className="mb-6 flex justify-end">
          <Button href="/admin/categorias/nova" size="sm">
            <Icon name="plus" size={16} />
            Nova categoria
          </Button>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-border bg-surface-raised">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <caption className="sr-only">
            Categorias com número de produtos, ticket médio e itens esgotados
          </caption>
          <thead className="border-b border-border">
            <tr className="text-2xs uppercase tracking-[0.1em] text-ink-muted">
              <th scope="col" className="px-5 py-3 font-semibold">Categoria</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Produtos</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Ticket médio</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Esgotados</th>
              <th scope="col" className="px-5 py-3 font-semibold">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {linhas.map(({ categoria, total, ticketMedio, semEstoque }) => (
              <tr key={categoria.id} className="hover:bg-surface-sunken/60">
                <td className="px-5 py-3">
                  <span className="flex items-center gap-2.5 font-medium text-ink">
                    {categoria.iconKey ? (
                      <Icon
                        name={categoria.iconKey as IconName}
                        size={16}
                        className="text-brand-tertiary"
                      />
                    ) : (
                      <span className="size-4" aria-hidden />
                    )}
                    {categoria.name}
                  </span>
                </td>
                <td className="num px-5 py-3 text-right text-ink">
                  {total === 0 ? <span className="text-error-700">0</span> : total}
                </td>
                <td className="num px-5 py-3 text-right text-ink-muted">
                  {total > 0 ? formatPrice(ticketMedio) : "—"}
                </td>
                <td className="num px-5 py-3 text-right">
                  <span className={semEstoque > 0 ? "text-error-700" : "text-ink-muted"}>
                    {semEstoque}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <div className="flex flex-wrap justify-end gap-4">
                    {contexto.podeEscrever && (
                      <Link
                        href={`/admin/categorias/${categoria.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
                      >
                        <Icon name="pencil" size={13} />
                        Editar
                      </Link>
                    )}
                    <Link
                      href={`/categoria/${categoria.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted hover:text-brand-primary"
                    >
                      Ver na loja
                      <Icon name="arrow-right" size={13} />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
