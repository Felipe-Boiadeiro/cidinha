import Link from "next/link";
import Image from "next/image";
import { AdminShell } from "@/components/admin/AdminShell";
import { Icon } from "@/components/ui/Icon";
import { getAllProducts } from "@/modules/catalog/data";
import { formatPrice } from "@/modules/catalog/format";
import { applyCatalogQuery, type SortKey } from "@/modules/catalog/query";

export const metadata = { title: "Produtos" };

export default async function AdminProdutos({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; estoque?: string; sort?: string }>;
}) {
  const [params, todos] = await Promise.all([searchParams, getAllProducts()]);

  const soSemEstoque = params.estoque === "sem";
  // Reaproveita a mesma consulta da loja — a regra de ordenação é uma só.
  const { items } = applyCatalogQuery(todos, {
    sort: (params.sort as SortKey) ?? "relevancia",
    perPage: 100,
    filters: soSemEstoque ? {} : undefined,
  });

  const lista = soSemEstoque ? items.filter((p) => !p.inStock) : items;

  return (
    <AdminShell
      title="Produtos"
      description={`${lista.length} de ${todos.length} produtos no catálogo.`}
    >
      {/* Filtro rápido */}
      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href="/admin/produtos"
          aria-current={!soSemEstoque ? "page" : undefined}
          className={`flex min-h-11 items-center rounded-sm border px-4 text-xs font-semibold uppercase tracking-[0.1em] ${
            !soSemEstoque
              ? "border-brand-primary bg-brand-primary text-ink-inverse"
              : "border-border text-ink hover:border-brand-primary"
          }`}
        >
          Todos
        </Link>
        <Link
          href="/admin/produtos?estoque=sem"
          aria-current={soSemEstoque ? "page" : undefined}
          className={`flex min-h-11 items-center rounded-sm border px-4 text-xs font-semibold uppercase tracking-[0.1em] ${
            soSemEstoque
              ? "border-brand-primary bg-brand-primary text-ink-inverse"
              : "border-border text-ink hover:border-brand-primary"
          }`}
        >
          Sem estoque
        </Link>
      </div>

      {/* Tabela rola em telas estreitas em vez de espremer as colunas */}
      <div className="overflow-x-auto rounded-lg border border-border bg-surface-raised">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <caption className="sr-only">
            Lista de produtos do catálogo com marca, categoria, preço e estoque
          </caption>
          <thead className="border-b border-border">
            <tr className="text-2xs uppercase tracking-[0.1em] text-ink-muted">
              <th scope="col" className="px-5 py-3 font-semibold">Produto</th>
              <th scope="col" className="px-5 py-3 font-semibold">Marca</th>
              <th scope="col" className="px-5 py-3 font-semibold">Categoria</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">Preço</th>
              <th scope="col" className="px-5 py-3 font-semibold">Estoque</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {lista.map((p) => (
              <tr key={p.id} className="hover:bg-surface-sunken/60">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <Image
                      src={p.image.url}
                      alt=""
                      width={40}
                      height={40}
                      className="size-10 shrink-0 rounded-sm object-cover"
                    />
                    <Link
                      href={`/admin/produtos/${p.slug}`}
                      className="font-medium text-ink hover:text-brand-primary"
                    >
                      {p.name}
                    </Link>
                  </div>
                </td>
                <td className="px-5 py-3 text-ink-muted">{p.brandName}</td>
                <td className="px-5 py-3 text-ink-muted">{p.categorySlug}</td>
                <td className="num px-5 py-3 text-right">
                  {p.promotionalPrice ? (
                    <>
                      <span className="text-xs text-ink-muted line-through">
                        {formatPrice(p.price)}
                      </span>{" "}
                      <span className="font-medium text-ink">
                        {formatPrice(p.promotionalPrice)}
                      </span>
                    </>
                  ) : (
                    <span className="text-ink">{formatPrice(p.price)}</span>
                  )}
                </td>
                <td className="px-5 py-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-xs px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.1em] ${
                      p.inStock
                        ? "bg-success-50 text-success-700"
                        : "bg-error-50 text-error-700"
                    }`}
                  >
                    <Icon name={p.inStock ? "shield" : "package"} size={12} />
                    {p.inStock ? "Disponível" : "Esgotado"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
