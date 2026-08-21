import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { Icon } from "@/components/ui/Icon";
import { getCategories, getAllProducts } from "@/modules/catalog/data";
import { formatPrice } from "@/modules/catalog/format";
import { calcularMetricas } from "@/modules/admin/metrics";

export const metadata = { title: "Categorias" };

export default async function AdminCategorias() {
  const [categorias, produtos] = await Promise.all([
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
      description="Como o catálogo se distribui entre as categorias. Categoria vazia é sinal de curadoria a fazer."
    >
      <div className="overflow-x-auto rounded-lg border border-border bg-surface-raised">
        <table className="w-full min-w-[42rem] text-left text-sm">
          <caption className="sr-only">
            Categorias com número de produtos, ticket médio e itens esgotados
          </caption>
          <thead className="border-b border-border">
            <tr className="text-2xs uppercase tracking-[0.1em] text-ink-muted">
              <th scope="col" className="px-5 py-3 font-semibold">Categoria</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Produtos</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Ticket médio</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Esgotados</th>
              <th scope="col" className="px-5 py-3 font-semibold">Na loja</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {linhas.map(({ categoria, total, ticketMedio, semEstoque }) => (
              <tr key={categoria.id} className="hover:bg-surface-sunken/60">
                <td className="px-5 py-3">
                  <span className="flex items-center gap-2.5 font-medium text-ink">
                    <Icon
                      name={categoria.iconKey as "perfume"}
                      size={16}
                      className="text-brand-tertiary"
                    />
                    {categoria.name}
                  </span>
                </td>
                <td className="num px-5 py-3 text-right text-ink">
                  {total === 0 ? (
                    <span className="text-error-700">0</span>
                  ) : (
                    total
                  )}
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
                  <Link
                    href={`/categoria/${categoria.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
                  >
                    Ver
                    <Icon name="arrow-right" size={13} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
