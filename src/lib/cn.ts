/**
 * Junta classes condicionalmente.
 *
 * Implementação mínima em vez de `clsx`/`tailwind-merge`: as classes deste
 * projeto são controladas na origem (variantes fechadas em cada componente),
 * então não há conflito de utilitários a resolver. Regra 2 da Constitution —
 * não introduzir dependências desnecessárias.
 */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
