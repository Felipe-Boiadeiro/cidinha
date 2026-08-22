/**
 * Nomes de icone do design system — FONTE ÚNICA.
 *
 * Vive fora de `Icon.tsx` porque quem valida não pode importar o componente:
 * `validacao.ts` e um modulo puro, e arrastar React para dentro dele o
 * tornaria impossível de testar sem DOM.
 *
 * Array em vez de so um tipo porque a validação precisa da lista EM TEMPO DE
 * EXECUCAO — um `type` desaparece na compilacao e não serve para conferir o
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

  // Ações do painel. Entraram com a area de gestao de produtos: são os unicos
  // icones do conjunto que nunca aparecem na vitrine.
  "plus",
  "pencil",
  "trash",
  "image",
  "check",
  "grip",
] as const;

export type IconName = (typeof NOMES_DE_ICONE)[number];
