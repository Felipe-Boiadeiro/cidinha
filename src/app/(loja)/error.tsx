"use client";

import { useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

/**
 * Fronteira de erro da loja.
 *
 * Sem isto, uma exceção em qualquer rota mostra a tela padrão do Next —
 * cinza, em inglês, sem saída. Aqui o visitante recebe a identidade da marca,
 * uma explicação honesta e dois caminhos: tentar de novo ou voltar ao
 * catálogo.
 *
 * `reset()` refaz a renderização do segmento que falhou. Vale para falha
 * transitória (rede, host de imagem fora do ar); se o erro for determinístico,
 * o botão de catálogo é a saída real.
 */
export default function LojaError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Fase 6 liga isto ao Sentry. Por ora o console é o que temos — e é
    // melhor do que engolir o erro em silêncio.
    console.error("[loja] erro não tratado:", error);
  }, [error]);

  return (
    <section className="container-brand flex flex-col items-center py-20 text-center lg:py-28">
      <Image
        src="/brand/simbolo.png"
        alt=""
        width={320}
        height={312}
        className="h-16 w-auto opacity-90"
      />

      <p className="mt-8 flex items-center gap-2.5 text-brand-secondary-text">
        <Icon name="sparkle" size={11} className="text-brand-accent" />
        <span className="text-eyebrow">Algo saiu do lugar</span>
      </p>

      <h1 className="mt-4 max-w-xl text-3xl sm:text-4xl">
        Não conseguimos carregar <em className="font-normal not-italic">esta página</em>
      </h1>

      <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
        Pode ter sido uma instabilidade passageira. Tente novamente — se
        continuar, é problema nosso e já estamos sabendo.
      </p>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Button onClick={reset} size="lg">
          <Icon name="arrow-right" size={18} />
          Tentar novamente
        </Button>
        <Button href="/catalogo" variant="outline" size="lg">
          Ir para o catálogo
        </Button>
      </div>

      {error.digest && (
        <p className="mt-10 text-xs text-ink-muted">
          Código do erro: <code className="font-mono">{error.digest}</code>
        </p>
      )}
    </section>
  );
}
