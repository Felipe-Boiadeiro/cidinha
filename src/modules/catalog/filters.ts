/**
 * Faixas de preço dos filtros.
 *
 * Vive fora do componente porque é consumido dos DOIS lados: o componente de
 * filtro (client) desenha as opções, e a página (server) traduz o parâmetro
 * da URL em limites para a consulta. Manter aqui evita que o servidor
 * importe um módulo `"use client"` inteiro só para ler uma constante.
 */

export interface PriceRange {
  id: string;
  label: string;
  min?: number;
  max?: number;
}

export const PRICE_RANGES: PriceRange[] = [
  { id: "ate-100", label: "Até R$100", max: 100 },
  { id: "100-200", label: "R$100 a R$200", min: 100, max: 200 },
  { id: "200-350", label: "R$200 a R$350", min: 200, max: 350 },
  { id: "acima-350", label: "Acima de R$350", min: 350 },
];

/** Converte o id de faixa vindo da URL nos limites da consulta. */
export function priceRangeToBounds(id: string | null | undefined): {
  minPrice?: number;
  maxPrice?: number;
} {
  const range = PRICE_RANGES.find((r) => r.id === id);
  if (!range) return {};
  return { minPrice: range.min, maxPrice: range.max };
}
