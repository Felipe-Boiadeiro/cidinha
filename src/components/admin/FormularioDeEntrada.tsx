"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { entrar, type EstadoEntrada } from "@/app/admin/entrar/actions";

/**
 * Formulário de entrada do painel.
 *
 * Cliente porque precisa de `useActionState` para mostrar o erro sem perder a
 * página. O erro aparece com `role="alert"`, então o leitor de tela anuncia a
 * recusa — sem isso, quem não enxerga a tela erra a senha e não recebe retorno
 * nenhum.
 */
export function FormularioDeEntrada() {
  const [estado, acao, enviando] = useActionState<EstadoEntrada, FormData>(
    entrar,
    {},
  );

  return (
    <form action={acao} className="mt-8 space-y-5">
      <div>
        <label
          htmlFor="senha"
          className="mb-1.5 block text-xs font-medium text-ink-muted"
        >
          Senha do painel
        </label>
        <input
          id="senha"
          name="senha"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          aria-describedby={estado.erro ? "erro-senha" : undefined}
          aria-invalid={estado.erro ? true : undefined}
          className="min-h-12 w-full rounded-sm border border-border bg-surface px-3.5 text-sm text-ink outline-none focus-visible:border-brand-primary focus-visible:ring-2 focus-visible:ring-brand-accent"
        />
      </div>

      {estado.erro && (
        <p
          id="erro-senha"
          role="alert"
          className="flex items-start gap-2.5 rounded-sm border border-error-700/30 bg-error-50 px-4 py-3 text-sm leading-relaxed text-error-700"
        >
          <Icon name="shield" size={16} className="mt-0.5 shrink-0" />
          {estado.erro}
        </p>
      )}

      <Button type="submit" disabled={enviando} className="w-full">
        {enviando ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}
