import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatCard } from "@/components/admin/StatCard";
import { Icon } from "@/components/ui/Icon";
import { getAllProducts } from "@/modules/catalog/data";
import { formatPrice } from "@/modules/catalog/format";
import { calcularMetricas } from "@/modules/admin/metrics";

export const metadata = { title: "Estoque" };

export default async function AdminEstoque() {
  const produtos = await getAllProducts();
  const m = calcularMetricas(produtos);

  const semEstoque = produtos.filter((p) => !p.inStock);
  const disponiveis = produtos.filter((p) => p.inStock);

  return (
    <AdminShell
      title="Estoque"
      description="Situação de disponibilidade do catálogo e a receita que está parada."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Disponíveis"
          value={String(disponiveis.length)}
          hint="prontos para venda"
          icon="shield"
        />
        <StatCard
          label="Esgotados"
          value={String(semEstoque.length)}
          hint="precisam de reposição"
          icon="package"
          tom={semEstoque.length > 0 ? "alerta" : "neutro"}
        />
        <StatCard
          label="Receita parada"
          value={formatPrice(m.valorParado)}
          hint="soma dos itens esgotados"
          icon="seal"
          tom={m.valorParado > 0 ? "alerta" : "neutro"}
        />
      </div>

      {/*
        O seed só tem o sinal binário `inStock`. Quando a entidade Inventory
        existir no banco (Fase 2), esta tela passa a mostrar quantidade
        disponível, reservada e o limiar de alerta — por isso a nota.
      */}
      <p className="mt-6 flex max-w-3xl items-start gap-3 rounded-lg border border-border bg-surface-raised px-5 py-4 text-sm leading-relaxed text-ink-muted">
        <Icon name="package" size={18} className="mt-0.5 shrink-0 text-brand-tertiary" />
        <span>
          Hoje o catálogo guarda apenas <strong className="text-ink">disponível ou esgotado</strong>.
          Quantidade em mãos, quantidade reservada e limiar de alerta chegam
          com a entidade <code>Inventory</code> no banco, na Fase 2 — junto
          com a regra de expiração de reserva de 15 minutos já definida no
          modelo de domínio.
        </span>
      </p>

      <section aria-labelledby="esgotados" className="mt-10">
        <h2 id="esgotados" className="font-display text-xl">
          Esgotados ({semEstoque.length})
        </h2>

        {semEstoque.length === 0 ? (
          <p className="mt-4 rounded-lg border border-border bg-surface-raised p-6 text-sm text-ink-muted">
            Nenhum produto esgotado. Catálogo inteiro disponível.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-border rounded-lg border border-border bg-surface-raised">
            {semEstoque.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div className="min-w-0">
                  <Link
                    href={`/admin/produtos/${p.slug}`}
                    className="text-sm font-medium text-ink hover:text-brand-primary"
                  >
                    {p.name}
                  </Link>
                  <p className="text-xs text-ink-muted">
                    {p.brandName} · <span className="num">{p.variantLabel}</span>{" "}
                    · <span className="num">
                      {formatPrice(p.promotionalPrice ?? p.price)}
                    </span>
                  </p>
                </div>
                <span className="shrink-0 rounded-xs bg-error-50 px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.1em] text-error-700">
                  Repor
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminShell>
  );
}
