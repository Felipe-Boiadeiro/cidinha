import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { Icon } from "@/components/ui/Icon";
import { getBrands, getAllProducts } from "@/modules/catalog/data";
import { formatPrice } from "@/modules/catalog/format";
import { calcularMetricas } from "@/modules/admin/metrics";

export const metadata = { title: "Marcas" };

export default async function AdminMarcas() {
  const [marcas, produtos] = await Promise.all([getBrands(), getAllProducts()]);

  const linhas = marcas.map((b) => {
    const daMarca = produtos.filter((p) => p.brandSlug === b.slug);
    return { marca: b, ...calcularMetricas(daMarca) };
  });

  return (
    <AdminShell
      title="Marcas"
      description="Participação de cada marca no catálogo e como cada uma está avaliada."
    >
      <div className="overflow-x-auto rounded-lg border border-border bg-surface-raised">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <caption className="sr-only">
            Marcas com número de produtos, ticket médio, avaliação e esgotados
          </caption>
          <thead className="border-b border-border">
            <tr className="text-2xs uppercase tracking-[0.1em] text-ink-muted">
              <th scope="col" className="px-5 py-3 font-semibold">Marca</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Produtos</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Ticket médio</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Avaliação</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Esgotados</th>
              <th scope="col" className="px-5 py-3 font-semibold">Na loja</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {linhas.map(({ marca, total, ticketMedio, avaliacaoMedia, semEstoque }) => (
              <tr key={marca.id} className="hover:bg-surface-sunken/60">
                <td className="px-5 py-3 font-medium text-ink">{marca.name}</td>
                <td className="num px-5 py-3 text-right text-ink">{total}</td>
                <td className="num px-5 py-3 text-right text-ink-muted">
                  {total > 0 ? formatPrice(ticketMedio) : "—"}
                </td>
                <td className="num px-5 py-3 text-right text-ink-muted">
                  {avaliacaoMedia > 0
                    ? avaliacaoMedia.toFixed(1).replace(".", ",")
                    : "—"}
                </td>
                <td className="num px-5 py-3 text-right">
                  <span className={semEstoque > 0 ? "text-error-700" : "text-ink-muted"}>
                    {semEstoque}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <Link
                    href={`/marca/${marca.slug}`}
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
