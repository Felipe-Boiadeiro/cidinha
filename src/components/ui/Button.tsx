import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * Botão da Cidinha — variantes extraídas do kit de UI oficial
 * (design/d79160f3, seção "Botões" e "Estados").
 *
 * Contraste: todas as combinações fundo/texto abaixo foram validadas em
 * docs/design-system/design-system.md#validação-de-contraste. Em particular,
 * a variante `tertiary` usa `olive-800` (não o oliva claro da paleta), que
 * falharia WCAG AA com texto claro por cima.
 */

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "outline-accent"
  | "tertiary"
  | "link";

export type ButtonSize = "sm" | "md" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2.5 whitespace-nowrap font-sans font-semibold uppercase " +
  "tracking-[0.08em] transition-colors duration-200 " +
  "disabled:pointer-events-none disabled:opacity-50";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-primary text-ink-inverse rounded-sm hover:bg-brand-primary-hover " +
    "active:bg-brand-primary-hover shadow-subtle",
  secondary:
    "bg-brand-accent text-brand-primary rounded-sm hover:bg-brand-accent-hover " +
    "active:bg-brand-accent-hover",
  outline:
    "border border-brand-primary text-brand-primary rounded-sm " +
    "hover:bg-brand-primary hover:text-ink-inverse",
  "outline-accent":
    "border border-brand-accent text-brand-primary rounded-sm " +
    "hover:bg-brand-accent hover:text-brand-primary",
  tertiary:
    "bg-brand-tertiary text-ink-inverse rounded-sm hover:brightness-110",
  link:
    "text-brand-primary underline-offset-8 hover:underline px-0 " +
    "decoration-brand-accent decoration-2",
};

const SIZES: Record<ButtonSize, string> = {
  // min-h garante a área de toque de 44px exigida em mobile (RNF05).
  sm: "min-h-11 px-5 text-2xs",
  md: "min-h-12 px-7 text-xs",
  lg: "min-h-14 px-9 text-sm",
};

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

type ButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & {
    href?: never;
  };

type ButtonAsLink = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps> & {
    href: string;
  };

export function Button(props: ButtonAsButton | ButtonAsLink) {
  const {
    variant = "primary",
    size = "md",
    className,
    children,
    ...rest
  } = props;

  const classes = cn(
    BASE,
    VARIANTS[variant],
    variant === "link" ? "min-h-11 text-xs" : SIZES[size],
    className,
  );

  if ("href" in rest && rest.href) {
    const { href, ...anchorProps } = rest as ButtonAsLink;
    const isExternal = href.startsWith("http") || href.startsWith("https");

    if (isExternal) {
      return (
        <a
          href={href}
          className={classes}
          rel="noopener noreferrer"
          target="_blank"
          {...anchorProps}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...anchorProps}>
        {children}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = rest as ButtonAsButton;
  return (
    <button type={type} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
