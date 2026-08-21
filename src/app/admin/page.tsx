import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatCard } from "@/components/admin/StatCard";
import { Icon } from "@/components/ui/Icon";
import { getAllProducts } from "@/modules/catalog/data";
import { formatPrice } from "@/modules/catalog/format";
import { calcularMetricas, produtosComEstoqueBaixo } from "@/modules/admin/metrics";

export const metadata = { title: "Visão geral" };

export default async function AdminDashboard() {
  const produtos = await getAllProducts();
  const m = calcularMetricas(produtos);
  const reposicao = produtosComEstoqueBaixo(produtos, 5);

  return (
    <AdminShell
      title="Visão geral"
      description="Retrato do catálogo neste momento. Os números vêm do mesmo dado que a loja exibe."
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Produtos"
          value={String(m.total)}
          hint={`${m.marcasAtivas} marcas · ${m.categoriasAtivas} categorias com produto`}
          icon="bag"
        />
        <StatCard
          label="Ticket médio"
          value={formatPrice(m.ticketMedio)}
          hint="média do preço efetivo"
          icon="seal"
        />
        <StatCard
          label="Em promoção"
          value={String(m.emPromocao)}
          hint={`${Math.round((m.emPromocao / Math.max(m.total, 1)) * 100)}% do catálogo`}
          icon="sparkle"
        />
        <StatCard
          label="Sem estoque"
          value={String(m.semEstoque)}
          hint={`${formatPrice(m.valorParado)} em receita parada`}
          icon="package"
          tom={m.semEstoque > 0 ? "alerta" : "neutro"}
        />
      </div>

      {/* Reposição */}
      <section aria-labelledby="reposicao" className="mt-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="reposicao" className="font-display text-xl">
            Precisa de reposição
          </h2>
          <Link
            href="/admin/estoque"
            className="flex min-h-11 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
          >
            Ver estoque
            <Icon name="arrow-right" size={14} />
          </Link>
        </div>

        {reposicao.length === 0 ? (
          <p className="mt-4 rounded-lg border border-border bg-surface-raised p-6 text-sm text-ink-muted">
            Nenhum produto sem estoque. Catálogo completo disponível para venda.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-border rounded-lg border border-border bg-surface-raised">
            {reposicao.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div className="min-w-0">
                  <Link
                    href={`/admin/produtos/${p.slug}`}
                    className="text-sm font-medium text-ink hover:text-brand-primary"
                  >
                    {p.name}
                  </Link>
                  <p className="text-xs text-ink-muted">
                    {p.brandName} · <span className="num">{p.variantLabel}</span>
                  </p>
                </div>
                <span className="shrink-0 rounded-xs bg-error-50 px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.1em] text-error-700">
                  Esgotado
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="avaliacao" className="mt-10">
        <h2 id="avaliacao" className="font-display text-xl">
          Satisfação
        </h2>
        <p className="mt-3 rounded-lg border border-border bg-surface-raised p-6 text-sm leading-relaxed text-ink-muted">
          {m.avaliacaoMedia > 0 ? (
            <>
              Nota média de{" "}
              <strong className="font-display text-lg text-brand-primary">
                {m.avaliacaoMedia.toFixed(1).replace(".", ",")}
              </strong>{" "}
              entre os produtos já avaliados. Produtos sem nenhuma avaliação
              ficam de fora da média — incluí-los como zero daria uma leitura
              falsa.
            </>
          ) : (
            <>
              Nenhum produto recebeu avaliação ainda. Assim que os primeiros
              clientes avaliarem, a nota média aparece aqui.
            </>
          )}
        </p>
      </section>
    </AdminShell>
  );
}
