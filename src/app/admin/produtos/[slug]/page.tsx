import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { Icon } from "@/components/ui/Icon";
import {
  getProductBySlug,
  getAllProducts,
  getCategories,
} from "@/modules/catalog/data";
import { formatPrice } from "@/modules/catalog/format";

export const metadata = { title: "Detalhe do produto" };

export async function generateStaticParams() {
  const produtos = await getAllProducts();
  return produtos.map((p) => ({ slug: p.slug }));
}

/**
 * Ficha do produto no painel.
 *
 * Os campos aparecem em formulário DESABILITADO, não em texto corrido, por
 * dois motivos: o layout já é o definitivo (quando a persistência chegar,
 * basta habilitar) e fica evidente para o operador que aquilo é editável em
 * princípio, só não agora.
 *
 * A alternativa — formulário habilitado que perde tudo no próximo request —
 * seria pior que não ter formulário: daria a impressão de que o trabalho foi
 * salvo. Sem banco não existe salvar, e a tela precisa dizer isso.
 */
export default async function AdminProdutoDetalhe({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const produto = await getProductBySlug(slug);
  if (!produto) notFound();

  // A categoria pelo NOME, não pelo slug. "perfumes" em minúscula é
  // identificador de URL; quem opera o painel lê "Perfumes", que é como a
  // categoria aparece em todo o resto do site.
  const categorias = await getCategories();
  const nomeDaCategoria =
    categorias.find((c) => c.slug === produto.categorySlug)?.name ??
    produto.categorySlug;

  return (
    <AdminShell
      title={produto.name}
      description={`${produto.brandName} · ${nomeDaCategoria}`}
    >
      <Link
        href="/admin/produtos"
        className="mb-6 inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
      >
        <Icon name="arrow-right" size={14} className="rotate-180" />
        Voltar para produtos
      </Link>

      {/* Aviso de persistência — a razão de o formulário estar desabilitado */}
      <p className="mb-8 flex max-w-3xl items-start gap-3 rounded-lg border border-brand-accent/50 bg-surface-raised px-5 py-4 text-sm leading-relaxed text-ink-muted">
        <Icon name="seal" size={18} className="mt-0.5 shrink-0 text-brand-accent" />
        <span>
          <strong className="font-semibold text-ink">
            Edição indisponível nesta fase.
          </strong>{" "}
          O catálogo vive em memória até o banco de dados entrar (Fase 2), e
          qualquer alteração se perderia na próxima requisição. Preferimos
          desabilitar a mostrar um formulário que finge salvar. O layout já é
          o definitivo: quando a persistência chegar, os campos são habilitados
          sem redesenho.
        </span>
      </p>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        {/* Imagens */}
        <section aria-labelledby="imagens">
          <h2 id="imagens" className="mb-3 text-eyebrow text-ink-muted">
            Imagens ({produto.images.length})
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {produto.images.map((img, i) => (
              <figure key={img.url + i} className="overflow-hidden rounded-lg border border-border">
                <Image
                  src={img.url}
                  alt={img.altText}
                  width={300}
                  height={300}
                  className="aspect-square w-full object-cover"
                />
                <figcaption className="bg-surface-raised px-3 py-2 text-xs leading-snug text-ink-muted">
                  {img.altText}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Campos */}
        <div className="space-y-8">
          <fieldset disabled className="space-y-4">
            <legend className="mb-3 text-eyebrow text-ink-muted">
              Dados do produto
            </legend>

            <Campo label="Nome" value={produto.name} />
            <Campo label="Slug" value={produto.slug} />
            <Campo label="Marca" value={produto.brandName} />
            <Campo label="Categoria" value={nomeDaCategoria} />
            <Campo
              label="Descrição curta"
              value={produto.shortDescription ?? "—"}
            />
            <Campo label="Descrição" value={produto.description} multiline />
          </fieldset>

          {/* Variações */}
          <section aria-labelledby="variacoes">
            <h2 id="variacoes" className="mb-3 text-eyebrow text-ink-muted">
              Variações ({produto.variants.length})
            </h2>
            <div className="overflow-x-auto rounded-lg border border-border bg-surface-raised">
              <table className="w-full min-w-[26rem] text-left text-sm">
                <thead className="border-b border-border">
                  <tr className="text-2xs uppercase tracking-[0.1em] text-ink-muted">
                    <th scope="col" className="px-4 py-2.5 font-semibold">Opção</th>
                    <th scope="col" className="px-4 py-2.5 text-right font-semibold">Preço</th>
                    <th scope="col" className="px-4 py-2.5 text-right font-semibold">Promocional</th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">Estoque</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {produto.variants.map((v) => (
                    <tr key={v.id}>
                      <td className="num px-4 py-2.5 font-medium text-ink">{v.label}</td>
                      <td className="num px-4 py-2.5 text-right text-ink-muted">
                        {formatPrice(v.price)}
                      </td>
                      <td className="num px-4 py-2.5 text-right text-ink">
                        {v.promotionalPrice ? formatPrice(v.promotionalPrice) : "—"}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`rounded-xs px-2 py-1 text-2xs font-semibold uppercase tracking-[0.1em] ${
                            v.inStock
                              ? "bg-success-50 text-success-700"
                              : "bg-error-50 text-error-700"
                          }`}
                        >
                          {v.inStock ? "Disponível" : "Esgotado"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Atributos */}
          {Object.keys(produto.attributes).length > 0 && (
            <section aria-labelledby="atributos">
              <h2 id="atributos" className="mb-3 text-eyebrow text-ink-muted">
                Atributos
              </h2>
              <dl className="divide-y divide-border rounded-lg border border-border bg-surface-raised">
                {Object.entries(produto.attributes).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                    <dt className="text-ink-muted">{k}</dt>
                    <dd className="text-right text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <Link
            href={`/produto/${produto.slug}`}
            className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
          >
            Ver na loja
            <Icon name="arrow-right" size={14} />
          </Link>
        </div>
      </div>
    </AdminShell>
  );
}

function Campo({
  label,
  value,
  multiline,
}: {
  label: string;
  value: string;
  multiline?: boolean;
}) {
  const id = `campo-${label.toLowerCase().replace(/\s+/g, "-")}`;
  const classe =
    "w-full rounded-sm border border-border bg-surface-sunken px-3 py-2.5 text-sm text-ink disabled:cursor-not-allowed";

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs text-ink-muted">
        {label}
      </label>
      {multiline ? (
        <textarea id={id} defaultValue={value} rows={4} className={classe} />
      ) : (
        <input id={id} type="text" defaultValue={value} className={classe} />
      )}
    </div>
  );
}
