import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * Cabeçalho de seção — padrão editorial recorrente da marca:
 * micro-rótulo em caixa alta, título serifado e ornamento de estrela.
 */
interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  /** Link opcional "ver tudo", alinhado à direita em telas grandes. */
  action?: { label: string; href: string };
  align?: "left" | "center";
  id?: string;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  id,
  className,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between",
        centered && "sm:flex-col sm:items-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", centered && "text-center")}>
        {eyebrow && (
          <p
            className={cn(
              "flex items-center gap-2.5 text-brand-secondary-text",
              centered && "justify-center",
            )}
          >
            <Icon name="sparkle" size={11} className="text-brand-accent" />
            <span className="text-eyebrow">{eyebrow}</span>
          </p>
        )}
        <h2 id={id} className="mt-3 text-2xl sm:text-3xl">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            {description}
          </p>
        )}
      </div>

      {action && (
        <Link
          href={action.href}
          className="group inline-flex min-h-11 shrink-0 items-center gap-2 text-2xs font-semibold uppercase tracking-[0.12em] text-brand-primary underline-offset-8 hover:underline"
        >
          {action.label}
          <Icon
            name="arrow-right"
            size={16}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>
      )}
    </div>
  );
}
