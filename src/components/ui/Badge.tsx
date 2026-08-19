import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { ProductBadge } from "@/modules/catalog/types";

/**
 * Etiquetas de produto — kit de UI oficial, seção "Badges e Etiquetas".
 *
 * Nota de contraste: o badge sólido de tom oliva usa `olive-800`, não o
 * `olive-600` da paleta — texto claro sobre o oliva claro falha WCAG AA
 * (3.21:1). Ver Design System, "Validação de contraste".
 */

export type BadgeVariant =
  | "novo"
  | "oferta"
  | "mais-vendido"
  | "frete-gratis"
  | "vegano"
  | "lancamento"
  | "edicao-limitada"
  | "desconto"
  | "esgotado";

const VARIANTS: Record<BadgeVariant, string> = {
  novo: "bg-brand-tertiary text-ink-inverse",
  oferta: "bg-brand-accent text-brand-primary",
  "mais-vendido": "bg-brand-primary text-ink-inverse",
  "frete-gratis": "border border-brand-tertiary text-brand-tertiary",
  vegano: "border border-ink-muted text-ink-muted",
  lancamento: "border border-brand-accent text-brand-primary",
  "edicao-limitada": "border border-brand-primary text-brand-primary",
  desconto: "bg-brand-accent text-brand-primary",
  esgotado: "bg-surface-sunken text-ink-muted",
};

const LABELS: Record<ProductBadge, string> = {
  novo: "Novo",
  oferta: "Oferta",
  "mais-vendido": "Mais vendido",
  lancamento: "Lançamento",
  "edicao-limitada": "Edição limitada",
};

interface BadgeProps {
  variant: BadgeVariant;
  children: ReactNode;
  className?: string;
}

export function Badge({ variant, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-xs px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.12em]",
        VARIANTS[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function ProductBadgeTag({ badge }: { badge: ProductBadge }) {
  return <Badge variant={badge}>{LABELS[badge]}</Badge>;
}
