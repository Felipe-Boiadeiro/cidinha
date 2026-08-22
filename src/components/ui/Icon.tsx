import type { SVGProps } from "react";

/**
 * Sistema de ícones da Cidinha.
 *
 * Estilo outline de traço fino, conforme o kit de UI oficial
 * (design/d79160f3). São SVG inline em vez de uma biblioteca externa —
 * o conjunto é pequeno e fechado, e a regra 2 da Constitution proíbe
 * introduzir dependências desnecessárias.
 *
 * Acessibilidade: por padrão o ícone é decorativo (`aria-hidden`). Quando
 * carregar significado sozinho, passe `title` — o componente então expõe
 * `role="img"` com nome acessível.
 */

import type { IconName } from "./icon-names";

// Reexportado para nao quebrar os 20+ imports que ja apontam para aqui.
export type { IconName };

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: IconName;
  size?: number;
  /** Se presente, o ícone deixa de ser decorativo e ganha nome acessível. */
  title?: string;
}

/** Ícones desenhados com traço — herdam `currentColor`. */
const STROKE: Partial<Record<IconName, React.ReactNode>> = {
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-3.7 3.6-6 8-6s8 2.3 8 6" />
    </>
  ),
  heart: (
    <path d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7 2.7C19 15.6 12 20 12 20Z" />
  ),
  bag: (
    <>
      <path d="M5 8h14l-1 12H6L5 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,

  // --- Acoes do painel -----------------------------------------------------
  plus: <path d="M12 5v14M5 12h14" />,
  pencil: (
    <>
      <path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3Z" />
      <path d="m14.5 7.5 3 3" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="m6 7 1 13h10l1-13" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="8.5" cy="10" r="1.5" />
      <path d="m4 17 5-5 4 4 3-2 4 4" />
    </>
  ),
  check: <path d="m5 13 4 4L19 7" />,
  // Seis pontos: tracos de comprimento zero, que o strokeLinecap="round" do
  // componente arredonda. Sem o linecap redondo eles nao apareceriam.
  grip: <path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-right": <path d="m9 6 6 6-6 6" />,
  "arrow-right": <path d="M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5" />,
  truck: (
    <>
      <path d="M2 7h11v9H2zM13 10h4l3 3v3h-7z" />
      <circle cx="6" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </>
  ),
  package: (
    <>
      <path d="m12 3 8 4.2v9.6L12 21l-8-4.2V7.2L12 3Z" />
      <path d="m4 7.2 8 4.2 8-4.2M12 11.4V21" />
    </>
  ),
  seal: (
    <>
      <circle cx="12" cy="10" r="6" />
      <path d="m8.5 15.2-1 5.3 4.5-2.3 4.5 2.3-1-5.3" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v6c0 4.2-3 7.4-7 9-4-1.6-7-4.8-7-9V6l7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  star: (
    <path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 9.7l5.4-.8L12 4Z" />
  ),
  leaf: (
    <path d="M4 20c0-8 5-14 16-15 0 10-5 15-12 15H4Zm4-2c2-4 5-7 9-9" />
  ),
  perfume: (
    <>
      {/* Frasco com gargalo, tampa e borrifador */}
      <path d="M8.5 10.5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1z" />
      <path d="M10.75 7.5h2.5v2h-2.5zM10.25 4.5h3.5v3h-3.5z" />
      <path d="M16 6.5h1.5v2" />
    </>
  ),
  lipstick: (
    <>
      {/* Tubo com bala em bisel */}
      <path d="M9.5 12.5h5V20h-5z" />
      <path d="M10.5 12.5V7l3-2.5v8" />
    </>
  ),
  hair: (
    <>
      {/* Escova/pente — legível em tamanho pequeno */}
      <path d="M5.5 4.5v8a6.5 6.5 0 0 0 13 0v-8z" />
      <path d="M9 4.5v5M12 4.5v5M15 4.5v5" />
    </>
  ),
  dropper: (
    <>
      {/* Frasco conta-gotas com pipeta */}
      <path d="M9.5 9.5h5V19a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1z" />
      <path d="M10.75 6.5h2.5v3h-2.5zM10 4h4v2.5h-4z" />
      <path d="M9.5 13h5" />
    </>
  ),
  body: (
    <>
      {/* Frasco com válvula pump */}
      <path d="M9 10.5h6V20H9z" />
      <path d="M11 7.5h2v3h-2z" />
      <path d="M13 6h2.5v2" />
      <path d="M10.5 14h3" />
    </>
  ),
  gift: (
    <>
      <path d="M4 10h16v10H4zM4 10V7h16v3M12 7v13" />
      <path d="M12 7C10 7 8 6.5 8 5s2-1.5 4 2c2-3.5 4-3.5 4-2S14 7 12 7Z" />
    </>
  ),
  kit: (
    // Trio de frascos — distingue "Kits" de "Presentes" e da sacola
    <>
      <path d="M5.5 12h3.5v8H5.5zM10.25 8.5h3.5V20h-3.5zM15 13.5h3.5V20H15z" />
      <path d="M6.5 12v-1.5h1.5V12M11.25 8.5V7h1.5v1.5M16 13.5V12h1.5v1.5" />
    </>
  ),
  mail: (
    <>
      <path d="M3 6h18v12H3z" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  phone: (
    <path d="M6 3h4l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v4a1.5 1.5 0 0 1-1.7 1.5C10.8 18.7 5.3 13.2 4.5 4.7A1.5 1.5 0 0 1 6 3Z" />
  ),
};

/** Ícones sólidos — usam `fill` em vez de traço. */
const FILL: Partial<Record<IconName, React.ReactNode>> = {
  "heart-filled": (
    <path d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7 2.7C19 15.6 12 20 12 20Z" />
  ),
  sparkle: (
    <path d="M12 2c.5 5 5 9.5 10 10-5 .5-9.5 5-10 10-.5-5-5-9.5-10-10C7 11.5 11.5 7 12 2Z" />
  ),
  whatsapp: (
    <path d="M12.04 2A9.9 9.9 0 0 0 2.1 11.9c0 1.75.46 3.46 1.34 4.97L2 22l5.28-1.38a9.9 9.9 0 0 0 4.76 1.21h.01a9.9 9.9 0 0 0 9.93-9.9A9.9 9.9 0 0 0 12.04 2Zm0 18.06h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.11.82.83-3.04-.2-.31a8.2 8.2 0 1 1 6.97 3.86Zm4.5-6.15c-.24-.12-1.46-.72-1.68-.8-.23-.09-.39-.13-.55.12s-.64.8-.78.97c-.15.16-.29.18-.53.06a6.7 6.7 0 0 1-3.35-2.93c-.25-.43.25-.4.72-1.33.08-.16.04-.3-.02-.42-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.42.06-.64.3-.22.25-.84.83-.84 2.01s.86 2.33.98 2.5c.12.15 1.7 2.6 4.12 3.64 1.53.66 2.13.72 2.9.6.46-.07 1.46-.6 1.67-1.18.2-.58.2-1.07.14-1.18-.06-.1-.22-.16-.46-.28Z" />
  ),
  instagram: (
    <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.8 3.8 0 0 1-1.38-.9 3.8 3.8 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16Zm0 1.8c-3.15 0-3.5.01-4.74.07-1.14.05-1.76.24-2.17.4-.55.22-.94.47-1.35.88-.41.41-.66.8-.88 1.35-.16.41-.35 1.03-.4 2.17-.06 1.24-.07 1.59-.07 4.74s.01 3.5.07 4.74c.05 1.14.24 1.76.4 2.17.22.55.47.94.88 1.35.41.41.8.66 1.35.88.41.16 1.03.35 2.17.4 1.24.06 1.59.07 4.74.07s3.5-.01 4.74-.07c1.14-.05 1.76-.24 2.17-.4.55-.22.94-.47 1.35-.88.41-.41.66-.8.88-1.35.16-.41.35-1.03.4-2.17.06-1.24.07-1.59.07-4.74s-.01-3.5-.07-4.74c-.05-1.14-.24-1.76-.4-2.17a3.6 3.6 0 0 0-.88-1.35 3.6 3.6 0 0 0-1.35-.88c-.41-.16-1.03-.35-2.17-.4-1.24-.06-1.59-.07-4.74-.07Zm0 3.06a4.98 4.98 0 1 1 0 9.96 4.98 4.98 0 0 1 0-9.96Zm0 8.21a3.23 3.23 0 1 0 0-6.46 3.23 3.23 0 0 0 0 6.46Zm6.34-8.41a1.16 1.16 0 1 1-2.33 0 1.16 1.16 0 0 1 2.33 0Z" />
  ),
  facebook: (
    <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.5-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.45 2.9h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
  ),
};

export function Icon({ name, size = 24, title, ...props }: IconProps) {
  const isFilled = name in FILL;
  const a11y = title
    ? { role: "img" as const, "aria-label": title }
    : { "aria-hidden": true as const, focusable: false as const };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={isFilled ? "currentColor" : "none"}
      stroke={isFilled ? "none" : "currentColor"}
      strokeWidth={isFilled ? undefined : 1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...a11y}
      {...props}
    >
      {isFilled ? FILL[name] : STROKE[name]}
    </svg>
  );
}
