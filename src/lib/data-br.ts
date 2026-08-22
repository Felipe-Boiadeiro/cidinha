/**
 * Formatação de data no fuso brasileiro.
 *
 * O PORQUÊ DO MEIO-DIA: `new Date("2026-08-12")` é interpretado pelo
 * JavaScript como meia-noite **UTC**. Ao formatar no horário de Brasília
 * (UTC−3), o relógio recua três horas e a data vira 11 de agosto — toda data
 * aparece um dia antes.
 *
 * Ancorar em `T12:00:00` resolve porque nenhum fuso do mundo desloca doze
 * horas inteiras: seja qual for o deslocamento, o dia permanece o mesmo. É
 * mais robusto que somar o offset na mão, que quebraria com horário de verão.
 *
 * Entrada é sempre data-só, no formato ISO `YYYY-MM-DD` — que é como
 * `Review.createdAt` guarda.
 */

function comoDataLocal(iso: string): Date {
  return new Date(`${iso}T12:00:00`);
}

/** `12/08/2026` — para tabela e lista, onde o espaço é curto. */
export function formatarDataCurta(iso: string): string {
  return comoDataLocal(iso).toLocaleDateString("pt-BR");
}

/** `12 de agosto de 2026` — para leitura corrida, como na página de produto. */
export function formatarDataPorExtenso(iso: string): string {
  return comoDataLocal(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}
