import { Icon } from "./Icon";
import { cn } from "@/lib/cn";

/**
 * Avaliação em estrelas — kit de UI oficial, seção "Estrelas (avaliação)".
 *
 * Acessibilidade: as estrelas são decorativas; a nota é comunicada por texto
 * real ("4,7 de 5 — 128 avaliações"), nunca só por cor ou forma (WCAG 1.4.1).
 */

interface RatingProps {
  average: number;
  count: number;
  className?: string;
  /** Oculta o contador, mantendo apenas as estrelas e a nota. */
  compact?: boolean;
}

export function Rating({ average, count, className, compact }: RatingProps) {
  const rounded = Math.round(average);
  const formatted = average.toFixed(1).replace(".", ",");

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <Icon
            key={i}
            name="star"
            size={14}
            className={
              i < rounded
                ? "fill-brand-accent text-brand-accent"
                : "text-cream-100"
            }
          />
        ))}
      </span>
      <span className="text-xs text-ink-muted">
        <span className="sr-only">Avaliação: </span>
        <span className="num">{formatted}</span>
        <span className="sr-only"> de 5</span>
        {!compact && (
          <>
            {" "}
            <span aria-hidden="true">·</span>{" "}
            <span className="num">{count}</span>{" "}
            {count === 1 ? "avaliação" : "avaliações"}
          </>
        )}
      </span>
    </div>
  );
}
