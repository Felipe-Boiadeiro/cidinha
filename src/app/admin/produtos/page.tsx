import Link from "next/link";
import Image from "next/image";
import { AdminShell } from "@/components/admin/AdminShell";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/modules/catalog/format";
import { filtrarProdutosDoPainel } from "@/modules/admin/filtro-produtos";
import {
  carregarContexto,
  listarProdutosDoPainelOuVitrine,
} from "@/components/admin/carregar-produto";
import type { ProductStatus } from "@/modules/catalog/types";

export const metadata = { title: "Produtos" };

const SITUACOES: { valor: ProductStatus; rotulo: string; classe: string }[] = [
  { valor: "active", rotulo: "Na loja", classe: "bg-success-50 text-success-700" },
  { valor: "draft", rotulo: "Rascunho", classe: "bg-surface-sunken text-ink-muted" },
  { valor: "archived", rotulo: "Arquivado", classe: "bg-error-50 text-error-700" },
];

export default async function AdminProdutos({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    categoria?: string;
    status?: string;
    estoque?: string;
    salvo?: string;
    arquivado?: string;
    excluido?: string;
  }>;
}) {
  const [params, contexto, todos] = await Promise.all([
    searchParams,
    carregarContexto(),
    listarProdutosDoPainelOuVitrine(),
  ]);

  const lista = filtrarProdutosDoPainel(todos, {
    busca: params.q,
    categoriaId: params.categoria,
    status: params.status,
    estoque: params.estoque,
  });

  const soSemEstoque = params.estoque === "sem";
  const filtrando = Boolean(
    params.q || params.categoria || params.status || soSemEstoque,
  );

  return (
    <AdminShell
      title="Produtos"
      description={
        filtrando
          ? `${lista.length} de ${todos.length} produtos.`
          : `${todos.length} produtos no catálogo.`
      }
    >
      {(params.arquivado === "1" || params.excluido === "1") && (
        <p
          role="status"
          className="mb-6 flex items-start gap-3 rounded-lg border border-success-700/30 bg-success-50 px-5 py-4 text-sm leading-relaxed text-success-700"
        >
          <Icon name="check" size={18} className="mt-0.5 shrink-0" />
          {params.arquivado === "1"
            ? "Produto arquivado. Ele saiu da loja e continua guardado aqui."
            : "Produto apagado definitivamente."}
        </p>
      )}

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        {/*
         * Formulário GET, não campo com JavaScript.
         *
         * A busca vira endereço, então a dona pode guardar nos favoritos a
         * lista de rascunhos de skincare, e o botão Voltar do navegador faz o
         * que ela espera.
         */}
        <form method="get" className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="q" className="mb-1.5 block text-xs font-medium text-ink">
              Buscar
            </label>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={params.q ?? ""}
              placeholder="Nome, marca ou categoria"
              className="min-h-11 w-56 rounded-sm border border-border bg-surface px-3.5 text-sm text-ink outline-none focus-visible:border-brand-primary focus-visible:ring-2 focus-visible:ring-brand-accent"
            />
          </div>

          <div>
            <label htmlFor="categoria" className="mb-1.5 block text-xs font-medium text-ink">
              Categoria
            </label>
            <select
              id="categoria"
              name="categoria"
              defaultValue={params.categoria ?? ""}
              className="min-h-11 rounded-sm border border-border bg-surface px-3 text-sm text-ink outline-none focus-visible:border-brand-primary focus-visible:ring-2 focus-visible:ring-brand-accent"
            >
              <option value="">Todas</option>
              {contexto.categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="status" className="mb-1.5 block text-xs font-medium text-ink">
              Situação
            </label>
            <select
              id="status"
              name="status"
              defaultValue={params.status ?? ""}
              className="min-h-11 rounded-sm border border-border bg-surface px-3 text-sm text-ink outline-none focus-visible:border-brand-primary focus-visible:ring-2 focus-visible:ring-brand-accent"
            >
              <option value="">Todas</option>
              {SITUACOES.map((s) => (
                <option key={s.valor} value={s.valor}>
                  {s.rotulo}
                </option>
              ))}
            </select>
          </div>

          {/* Preserva o filtro de estoque ao submeter a busca — sem isto,
              filtrar por nome descartaria em silencio o "sem estoque". */}
          {soSemEstoque && <input type="hidden" name="estoque" value="sem" />}

          <button
            type="submit"
            className="min-h-11 rounded-sm border border-brand-primary px-5 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary transition-colors hover:bg-brand-primary hover:text-ink-inverse"
          >
            Filtrar
          </button>

          {/* Atalho de um clique, como link: vira endereco proprio, que a dona
              pode guardar nos favoritos. */}
          <Link
            href={soSemEstoque ? "/admin/produtos" : "/admin/produtos?estoque=sem"}
            aria-current={soSemEstoque ? "page" : undefined}
            className={`flex min-h-11 items-center rounded-sm border px-4 text-xs font-semibold uppercase tracking-[0.1em] ${
              soSemEstoque
                ? "border-brand-primary bg-brand-primary text-ink-inverse"
                : "border-border text-ink hover:border-brand-primary"
            }`}
          >
            Sem estoque
          </Link>

          {filtrando && (
            <Link
              href="/admin/produtos"
              className="min-h-11 self-center text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted hover:text-brand-primary"
            >
              Limpar
            </Link>
          )}
        </form>

        {contexto.podeEscrever && (
          <Button href="/admin/produtos/novo" size="sm">
            <Icon name="plus" size={16} />
            Novo produto
          </Button>
        )}
      </div>

      {lista.length === 0 ? (
        <div className="flex flex-col items-center rounded-lg border border-dashed border-border bg-surface-raised px-6 py-16 text-center">
          <Icon name="search" size={32} className="text-brand-secondary" />
          <p className="mt-4 font-display text-lg text-brand-primary">
            Nenhum produto com esses critérios
          </p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
            {/* O estado vazio diz o que fazer, não só que não achou. */}
            Tente um termo mais curto, ou limpe os filtros para ver o catálogo
            inteiro.
          </p>
          <Link
            href="/admin/produtos"
            className="mt-5 inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
          >
            Limpar filtros
            <Icon name="arrow-right" size={14} />
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface-raised">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <caption className="sr-only">
              Produtos do catálogo com marca, categoria, preço, situação e estoque
            </caption>
            <thead className="border-b border-border">
              <tr className="text-2xs uppercase tracking-[0.1em] text-ink-muted">
                <th scope="col" className="px-5 py-3 font-semibold">Produto</th>
                <th scope="col" className="px-5 py-3 font-semibold">Marca</th>
                <th scope="col" className="px-5 py-3 font-semibold">Categoria</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">Preço</th>
                <th scope="col" className="px-5 py-3 font-semibold">Situação</th>
                <th scope="col" className="px-5 py-3 font-semibold">Estoque</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {lista.map((p) => {
                const situacao = SITUACOES.find((s) => s.valor === p.status)!;

                return (
                  <tr key={p.id} className="hover:bg-surface-sunken/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        {p.imagemUrl ? (
                          <Image
                            src={p.imagemUrl}
                            alt=""
                            width={40}
                            height={40}
                            className="size-10 shrink-0 rounded-sm object-cover"
                          />
                        ) : (
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-surface-sunken text-ink-muted">
                            <Icon name="image" size={16} />
                          </span>
                        )}
                        <Link
                          href={`/admin/produtos/${p.slug}`}
                          className="font-medium text-ink hover:text-brand-primary"
                        >
                          {p.nome}
                        </Link>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-ink-muted">{p.marcaNome}</td>
                    <td className="px-5 py-3 text-ink-muted">{p.categoriaNome}</td>
                    <td className="num px-5 py-3 text-right">
                      {p.promocaoAtiva && p.precoPromocional !== undefined ? (
                        <>
                          <span className="text-xs text-ink-muted line-through">
                            {formatPrice(p.preco)}
                          </span>{" "}
                          <span className="font-medium text-ink">
                            {formatPrice(p.precoPromocional)}
                          </span>
                        </>
                      ) : (
                        <span className="text-ink">{formatPrice(p.preco)}</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded-xs px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.1em] ${situacao.classe}`}
                      >
                        {situacao.rotulo}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-xs px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.1em] ${
                          p.emEstoque
                            ? "bg-success-50 text-success-700"
                            : "bg-error-50 text-error-700"
                        }`}
                      >
                        <Icon name={p.emEstoque ? "shield" : "package"} size={12} />
                        {p.emEstoque ? "Disponível" : "Esgotado"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
