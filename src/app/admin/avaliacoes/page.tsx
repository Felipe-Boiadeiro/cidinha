import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { Icon } from "@/components/ui/Icon";
import { Rating } from "@/components/ui/Rating";
import { getFilaDeModeracao } from "@/modules/reviews/data";
import type { Review } from "@/modules/reviews/types";
import { formatarDataCurta } from "@/lib/data-br";

export const metadata = { title: "Avaliações" };

/**
 * Moderação de avaliações.
 *
 * O campo `status` existe no schema e no módulo de avaliações desde o começo;
 * faltava a tela. Ela entra agora porque a regra da fila é decidível sem
 * banco — e assim, quando as primeiras avaliações reais chegarem, não há nada
 * novo para construir.
 *
 * OS BOTÕES ESTÃO DESABILITADOS, com o motivo dito na tela: aprovar grava, e
 * gravar exige banco. Mesmo tratamento do formulário de produto. Um botão que
 * aceita clique e perde a decisão no próximo request é pior que um botão
 * desligado, porque dá a impressão de que a avaliação foi publicada.
 *
 * A tela hoje mostra ESTADO VAZIO: a loja está abrindo e não recebeu nenhuma
 * avaliação. Popular o seed com avaliações pendentes só para a tela ter o que
 * exibir seria o mesmo erro das notas fictícias que foram removidas.
 */
export default async function AdminAvaliacoes() {
  const fila = await getFilaDeModeracao();

  return (
    <AdminShell
      title="Avaliações"
      description="O que as clientes escreveram sobre os produtos, e o que ainda espera sua decisão."
    >
      <p className="flex max-w-[68ch] items-start gap-3 rounded-lg border border-brand-accent/50 bg-surface-raised px-5 py-4 text-sm leading-relaxed text-ink-muted">
        <Icon name="seal" size={18} className="mt-0.5 shrink-0 text-brand-accent" />
        <span>
          <strong className="font-semibold text-ink">
            Aprovar e rejeitar depende do banco de dados.
          </strong>{" "}
          A decisão precisa ser gravada, e a persistência entra na Fase 2. Os
          botões estão desabilitados de propósito — um botão que aceita clique
          e perde a decisão no próximo request faria você acreditar que a
          avaliação foi publicada.
        </span>
      </p>

      {fila.total === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-lg border border-dashed border-border bg-surface-raised px-6 py-16 text-center">
          <Icon name="star" size={36} className="text-brand-secondary" />
          <p className="mt-4 font-display text-lg text-brand-primary">
            Nenhuma avaliação ainda
          </p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
            A loja está começando e nenhuma cliente avaliou um produto até
            agora. Assim que a primeira chegar, ela aparece aqui esperando sua
            decisão — e a página do produto passa a mostrar nota e comentários
            sozinha.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          <Secao
            titulo="Esperando sua decisão"
            descricao="Da mais antiga para a mais nova: quem escreveu primeiro espera resposta há mais tempo."
            avaliacoes={fila.pendentes}
            vazio="Nada pendente no momento."
            comAcoes
          />
          <Secao
            titulo="Publicadas"
            descricao="Aparecem na página do produto e contam para a nota média."
            avaliacoes={fila.aprovadas}
            vazio="Nenhuma avaliação publicada ainda."
          />
          <Secao
            titulo="Rejeitadas"
            descricao="Ficam guardadas para consulta, mas não aparecem na loja."
            avaliacoes={fila.rejeitadas}
            vazio="Nenhuma avaliação rejeitada."
          />
        </div>
      )}
    </AdminShell>
  );
}

function Secao({
  titulo,
  descricao,
  avaliacoes,
  vazio,
  comAcoes = false,
}: {
  titulo: string;
  descricao: string;
  avaliacoes: Review[];
  vazio: string;
  comAcoes?: boolean;
}) {
  return (
    <section aria-labelledby={`secao-${titulo}`}>
      <h2 id={`secao-${titulo}`} className="font-display text-xl">
        {titulo}{" "}
        <span className="num text-base text-ink-muted">
          ({avaliacoes.length})
        </span>
      </h2>
      <p className="mt-1 text-sm text-ink-muted">{descricao}</p>

      {avaliacoes.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-border px-5 py-6 text-sm text-ink-muted">
          {vazio}
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {avaliacoes.map((a) => (
            <li
              key={a.id}
              className="rounded-lg border border-border bg-surface-raised p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="font-medium text-ink">{a.authorName}</p>
                <p className="num text-xs text-ink-muted">
                  {formatarDataCurta(a.createdAt)}
                </p>
              </div>

              <Rating average={a.rating} count={1} compact className="mt-2" />

              {a.comment && (
                <p className="mt-3 max-w-[68ch] text-sm leading-relaxed text-ink-muted">
                  {a.comment}
                </p>
              )}

              <Link
                href={`/produto/${a.productSlug}`}
                className="mt-3 inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
              >
                Ver o produto
                <Icon name="arrow-right" size={15} />
              </Link>

              {comAcoes && (
                <div className="mt-4 flex gap-3 border-t border-border pt-4">
                  <button
                    type="button"
                    disabled
                    className="min-h-11 cursor-not-allowed rounded-sm border border-border px-4 text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted opacity-60"
                  >
                    Aprovar
                  </button>
                  <button
                    type="button"
                    disabled
                    className="min-h-11 cursor-not-allowed rounded-sm border border-border px-4 text-xs font-semibold uppercase tracking-[0.1em] text-ink-muted opacity-60"
                  >
                    Rejeitar
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
