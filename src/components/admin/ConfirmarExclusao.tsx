"use client";

import { useRef } from "react";
import { Icon } from "@/components/ui/Icon";

/**
 * Confirmação de ação destrutiva.
 *
 * Usa o `<dialog>` nativo com `showModal()`, e não uma div com posição fixa.
 * O elemento nativo já traz prender o foco dentro, fechar no Escape, e o
 * `aria-modal` que faz o leitor de tela ignorar o resto da página — três
 * coisas que uma reimplementação erra em silêncio e que só aparecem quando
 * alguém que navega por teclado fica preso atrás do diálogo.
 *
 * O texto de `consequencia` é obrigatório e específico: "tem certeza?" não
 * diz se o produto volta depois.
 */
export function ConfirmarExclusao({
  rotuloDoBotao,
  titulo,
  consequencia,
  rotuloDeConfirmacao,
  acao,
  camposOcultos,
  desabilitado,
}: {
  rotuloDoBotao: string;
  titulo: string;
  consequencia: string;
  rotuloDeConfirmacao: string;
  acao: (formData: FormData) => void | Promise<void>;
  camposOcultos: Record<string, string>;
  desabilitado?: boolean;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        disabled={desabilitado}
        onClick={() => dialogo.current?.showModal()}
        className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-border px-4 text-xs font-semibold uppercase tracking-[0.1em] text-error-700 transition-colors hover:border-error-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Icon name="trash" size={15} />
        {rotuloDoBotao}
      </button>

      <dialog
        ref={dialogo}
        className="max-w-md rounded-lg border border-border bg-surface-raised p-0 text-ink backdrop:bg-brand-primary/40"
      >
        <div className="p-6">
          <h2 className="font-display text-xl text-brand-primary">{titulo}</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            {consequencia}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <form action={acao}>
              {Object.entries(camposOcultos).map(([nome, valor]) => (
                <input key={nome} type="hidden" name={nome} value={valor} />
              ))}
              <button
                type="submit"
                className="min-h-11 rounded-sm bg-error-700 px-5 text-xs font-semibold uppercase tracking-[0.1em] text-ink-inverse transition-opacity hover:opacity-90"
              >
                {rotuloDeConfirmacao}
              </button>
            </form>

            {/* Cancelar vem depois e sem destaque de cor, mas é o alvo do foco
                inicial do diálogo por ser o primeiro elemento focável seguro. */}
            <button
              type="button"
              onClick={() => dialogo.current?.close()}
              className="min-h-11 rounded-sm border border-border px-5 text-xs font-semibold uppercase tracking-[0.1em] text-ink transition-colors hover:border-brand-primary"
            >
              Cancelar
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
