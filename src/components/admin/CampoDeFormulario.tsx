import type { ReactNode } from "react";

/**
 * Campo de formulário do painel.
 *
 * Existe para que a ligação entre rótulo, campo, dica e erro seja feita UMA
 * vez, certa, em vez de repetida em cada campo. É onde `aria-describedby` e
 * `aria-invalid` são montados — esquecê-los em um campo faz o leitor de tela
 * anunciar o rótulo e calar sobre o erro logo abaixo.
 */
export function CampoDeFormulario({
  id,
  label,
  erro,
  dica,
  obrigatorio,
  children,
}: {
  id: string;
  label: string;
  erro?: string;
  dica?: string;
  obrigatorio?: boolean;
  /** Recebe os atributos de acessibilidade já calculados. */
  children: (props: {
    id: string;
    "aria-describedby"?: string;
    "aria-invalid"?: true;
    className: string;
  }) => ReactNode;
}) {
  const idErro = `${id}-erro`;
  const idDica = `${id}-dica`;

  // A ordem importa: o leitor de tela lê na sequência informada, e o erro
  // vem primeiro por ser o que exige ação.
  const descritores = [erro ? idErro : null, dica ? idDica : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-ink">
        {label}
        {obrigatorio && (
          <span className="ml-1 text-error-700" aria-hidden>
            *
          </span>
        )}
      </label>

      {children({
        id,
        "aria-describedby": descritores || undefined,
        "aria-invalid": erro ? true : undefined,
        className: [
          "min-h-12 w-full rounded-sm border bg-surface px-3.5 py-2.5 text-sm text-ink",
          "outline-none focus-visible:ring-2 focus-visible:ring-brand-accent",
          "disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-ink-muted",
          erro ? "border-error-700" : "border-border focus-visible:border-brand-primary",
        ].join(" "),
      })}

      {dica && (
        <p id={idDica} className="mt-1.5 text-xs leading-relaxed text-ink-muted">
          {dica}
        </p>
      )}

      {erro && (
        <p id={idErro} className="mt-1.5 text-xs font-medium text-error-700">
          {erro}
        </p>
      )}
    </div>
  );
}
