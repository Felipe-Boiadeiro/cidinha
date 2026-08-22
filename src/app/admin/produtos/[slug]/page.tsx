import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { Icon } from "@/components/ui/Icon";
import { ProdutoForm } from "@/components/admin/ProdutoForm";
import { ConfirmarExclusao } from "@/components/admin/ConfirmarExclusao";
import { carregarContexto, carregarProduto } from "@/components/admin/carregar-produto";
import { arquivarProduto, excluirProduto } from "../actions";

export const metadata = { title: "Editar produto" };

/*
 * SEM `generateStaticParams`.
 *
 * A ficha do produto era pré-renderizada, o que gerava HTML do painel dentro
 * do build. Agora ela depende de sessão e do repositório de escrita, e nenhum
 * dos dois existe em tempo de build.
 */

export default async function AdminProdutoDetalhe({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ salvo?: string }>;
}) {
  const [{ slug }, busca, contexto] = await Promise.all([
    params,
    searchParams,
    carregarContexto(),
  ]);

  const produto = await carregarProduto(slug);
  if (!produto) notFound();

  const arquivado = produto.status === "archived";

  return (
    <AdminShell
      title={produto.nome}
      description={`Endereço na loja: /produto/${produto.slug}`}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/produtos"
          className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
        >
          <Icon name="arrow-right" size={14} className="rotate-180" />
          Voltar para produtos
        </Link>

        {produto.status === "active" && (
          <Link
            href={`/produto/${produto.slug}`}
            className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
          >
            Ver na loja
            <Icon name="arrow-right" size={14} />
          </Link>
        )}
      </div>

      {busca.salvo === "1" && (
        <p
          role="status"
          className="mb-8 flex max-w-3xl items-start gap-3 rounded-lg border border-success-700/30 bg-success-50 px-5 py-4 text-sm leading-relaxed text-success-700"
        >
          <Icon name="check" size={18} className="mt-0.5 shrink-0" />
          <span>
            <strong className="font-semibold">Alterações salvas.</strong>{" "}
            {produto.status === "draft"
              ? "O produto continua como rascunho e ainda não aparece na loja."
              : "A loja já mostra a versão nova."}
          </span>
        </p>
      )}

      <ProdutoForm
        valores={produto}
        categorias={contexto.categorias}
        marcas={contexto.marcas}
        podeEscrever={contexto.podeEscrever}
        motivoDeBloqueio={contexto.motivoDeBloqueio}
      />

      {contexto.podeEscrever && produto.id && (
        <section
          aria-labelledby="zona-de-risco"
          className="mt-12 rounded-lg border border-error-700/30 bg-error-50/40 p-6"
        >
          <h2 id="zona-de-risco" className="font-display text-lg text-error-700">
            Tirar da loja
          </h2>

          {arquivado ? (
            /*
             * A exclusão definitiva só existe DENTRO do arquivo.
             *
             * Quem quer apagar precisa arquivar primeiro. Assim o clique errado
             * na listagem custa um arquivamento reversível, nunca um produto
             * perdido — e chegar até aqui já é um segundo ato deliberado.
             */
            <>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
                Este produto está arquivado: não aparece na loja e continua
                guardado aqui. Para trazê-lo de volta, mude a situação para
                <strong className="text-ink"> Publicado na loja</strong> no
                formulário acima e salve.
              </p>

              <div className="mt-4">
                <ConfirmarExclusao
                  rotuloDoBotao="Apagar definitivamente"
                  titulo="Apagar este produto de vez?"
                  consequencia={
                    `"${produto.nome}" e todas as suas imagens saem do banco de ` +
                    "dados. Isto não tem volta — nem pelo arquivo, nem por aqui."
                  }
                  rotuloDeConfirmacao="Apagar de vez"
                  acao={excluirProduto}
                  camposOcultos={{ id: produto.id }}
                />
              </div>
            </>
          ) : (
            <>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
                Arquivar tira o produto da loja na hora e mantém tudo guardado
                aqui. Dá para trazer de volta quando quiser.
              </p>

              <form action={arquivarProduto} className="mt-4">
                <input type="hidden" name="id" value={produto.id} />
                <input type="hidden" name="slug" value={produto.slug} />
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-error-700/50 px-4 text-xs font-semibold uppercase tracking-[0.1em] text-error-700 transition-colors hover:border-error-700"
                >
                  <Icon name="package" size={15} />
                  Arquivar produto
                </button>
              </form>
            </>
          )}
        </section>
      )}
    </AdminShell>
  );
}
