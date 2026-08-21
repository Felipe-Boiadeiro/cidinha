import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * Cabeçalho de seção — padrão editorial recorrente da marca:
 * micro-rótulo em caixa alta, título serifado e ornamento de estrela.
 *
 * O NÍVEL do título é escolhido por quem usa. Por padrão é `h2`, que é o caso
 * comum: uma seção dentro de uma página que já tem seu `h1`. Quando este
 * componente carrega o título DA PÁGINA — como no catálogo e nas páginas
 * institucionais — quem chama passa `as="h1"`.
 *
 * Isto existia como defeito: o componente cravava `h2`, e as 7 páginas
 * institucionais mais o catálogo ficavam sem `h1` nenhum. A auditoria de
 * acessibilidade não pegou porque `page-has-heading-one` é regra de boa
 * prática no axe, e o filtro do projeto é por WCAG AA.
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
  /** Nível do título. `h1` quando este for o título da página. */
  as?: "h1" | "h2";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  id,
  className,
  as: Titulo = "h2",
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
        <Titulo id={id} className="mt-3 text-2xl sm:text-3xl">
          {title}
        </Titulo>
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
