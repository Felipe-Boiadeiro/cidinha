import { Rating } from "@/components/ui/Rating";
import type { AvaliacaoResumo, Review } from "@/modules/reviews/types";

/**
 * Bloco de avaliações da página de produto.
 *
 * Dois estados, ambos reais: com avaliações mostra média, distribuição e
 * comentários; sem avaliações diz que ainda não houve nenhuma. Não existe
 * formulário de envio aqui — o RF25 pede avaliação de produto COMPRADO, o que
 * exige login e verificação de compra (Fase 2/3). Um formulário aberto agora
 * seria um caminho que a documentação não autoriza.
 */

const NOTAS = [5, 4, 3, 2, 1] as const;

function formatarData(iso: string): string {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export function ProductReviews({
  reviews,
  resumo,
}: {
  reviews: Review[];
  resumo: AvaliacaoResumo | null;
}) {
  return (
    <section
      aria-labelledby="avaliacoes-titulo"
      className="mt-16 border-t border-border pt-12"
    >
      <h2 id="avaliacoes-titulo" className="font-display text-2xl">
        Avaliações
      </h2>

      {resumo === null ? (
        <div className="mt-6 rounded-lg border border-border bg-surface-raised p-8 text-center">
          <p className="text-sm text-ink">
            Este produto ainda não recebeu avaliações.
          </p>
          <p className="mx-auto mt-2 max-w-prose text-sm leading-relaxed text-ink-muted">
            As avaliações ficam disponíveis para quem comprou o produto. Assim
            que as primeiras chegarem, elas aparecem aqui.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,20rem)_1fr] lg:gap-16">
          <div>
            {/*
              Decorativo: o `Rating` logo abaixo já anuncia "Avaliação: 5,0 de
              5". Sem `aria-hidden` o leitor de tela ouviria a nota duas vezes
              seguidas.
            */}
            <p
              aria-hidden="true"
              className="num-forte text-5xl text-brand-primary"
            >
              {resumo.media.toFixed(1).replace(".", ",")}
            </p>
            <Rating
              average={resumo.media}
              count={resumo.total}
              className="mt-2"
            />

            <ul className="mt-6 space-y-2">
              {NOTAS.map((nota) => {
                const quantidade = resumo.distribuicao[nota];
                const porcentagem =
                  resumo.total > 0 ? (quantidade / resumo.total) * 100 : 0;
                return (
                  <li key={nota} className="flex items-center gap-3 text-xs">
                    <span className="w-20 shrink-0 text-ink-muted">
                      <span className="num">{nota}</span>{" "}
                      {nota === 1 ? "estrela" : "estrelas"}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-2 flex-1 overflow-hidden rounded-full bg-surface-sunken"
                    >
                      <span
                        className="block h-full rounded-full bg-brand-accent"
                        style={{ width: `${porcentagem}%` }}
                      />
                    </span>
                    <span className="num w-8 shrink-0 text-right text-ink-muted">
                      {quantidade}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <ul className="divide-y divide-border">
            {reviews.map((review) => (
              <li key={review.id} className="py-6 first:pt-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">
                    {review.authorName}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {formatarData(review.createdAt)}
                  </p>
                </div>
                <Rating
                  average={review.rating}
                  count={1}
                  compact
                  className="mt-2"
                />
                {review.comment && (
                  <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-muted">
                    {review.comment}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
