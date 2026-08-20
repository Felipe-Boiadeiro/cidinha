"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

/**
 * Fronteira de erro do painel.
 *
 * Separada da loja porque o público é outro: quem opera precisa do código do
 * erro para reportar, não de uma mensagem acolhedora.
 */
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[admin] erro não tratado:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-5">
      <div className="max-w-md text-center">
        <Icon name="shield" size={36} className="mx-auto text-error-700" />
        <h1 className="mt-5 text-2xl">Falha ao carregar o painel</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
          A página não pôde ser renderizada. Tente novamente; se persistir,
          registre o código abaixo ao reportar.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="flex min-h-11 items-center justify-center rounded-sm bg-brand-primary px-6 text-xs font-semibold uppercase tracking-[0.1em] text-ink-inverse hover:bg-brand-primary-hover"
          >
            Tentar novamente
          </button>
          <Link
            href="/admin"
            className="flex min-h-11 items-center justify-center rounded-sm border border-brand-primary px-6 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary"
          >
            Visão geral
          </Link>
        </div>

        {error.digest && (
          <p className="mt-8 text-xs text-ink-muted">
            Código: <code className="font-mono">{error.digest}</code>
          </p>
        )}
      </div>
    </div>
  );
}
