/**
 * Nomes de icone do design system — FONTE UNICA.
 *
 * Vive fora de `Icon.tsx` porque quem valida nao pode importar o componente:
 * `validacao.ts` e um modulo puro, e arrastar React para dentro dele o
 * tornaria impossivel de testar sem DOM.
 *
 * Array em vez de so um tipo porque a validacao precisa da lista EM TEMPO DE
 * EXECUCAO — um `type` desaparece na compilacao e nao serve para conferir o
 * que a dona escolheu no formulario.
 */
export const NOMES_DE_ICONE = [
  "search",
  "user",
  "heart",
  "heart-filled",
  "bag",
  "menu",
  "close",
  "chevron-down",
  "chevron-right",
  "arrow-right",
  "truck",
  "package",
  "seal",
  "shield",
  "whatsapp",
  "instagram",
  "facebook",
  "star",
  "sparkle",
  "leaf",
  "perfume",
  "lipstick",
  "hair",
  "dropper",
  "body",
  "gift",
  "kit",
  "mail",
  "phone",

  // Acoes do painel. Entraram com a area de gestao de produtos: sao os unicos
  // icones do conjunto que nunca aparecem na vitrine.
  "plus",
  "pencil",
  "trash",
  "image",
  "check",
  "grip",
] as const;

export type IconName = (typeof NOMES_DE_ICONE)[number];
