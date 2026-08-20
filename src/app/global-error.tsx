"use client";

import { useEffect } from "react";

/**
 * Última rede de proteção.
 *
 * Só dispara quando o próprio layout raiz falha — nesse ponto o `<html>` e o
 * `<body>` da aplicação não existem, e por isso este arquivo precisa
 * declará-los. Também não pode contar com o CSS global nem com as fontes,
 * já que a falha pode estar justamente ali: os estilos vão embutidos.
 *
 * As cores são as oficiais da marca, escritas à mão em vez de tokens, pela
 * mesma razão.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[global] falha no layout raiz:", error);
  }, [error]);

  return (
    <html lang="pt-BR">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FDF6EF",
          color: "#362A26",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          padding: "1.5rem",
        }}
      >
        <main style={{ maxWidth: "28rem", textAlign: "center" }}>
          <h1
            style={{
              margin: 0,
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: "1.75rem",
              lineHeight: 1.3,
              color: "#5A1D33",
            }}
          >
            Estamos com um problema
          </h1>

          <p
            style={{
              marginTop: "1rem",
              fontSize: "0.9375rem",
              lineHeight: 1.7,
              color: "#6B5852",
            }}
          >
            A loja não conseguiu carregar. Já registramos a falha — tente
            novamente em instantes.
          </p>

          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "2rem",
              minHeight: "3rem",
              padding: "0 1.75rem",
              border: "none",
              borderRadius: "0.375rem",
              backgroundColor: "#5A1D33",
              color: "#FDF6EF",
              fontSize: "0.75rem",
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Tentar novamente
          </button>

          {error.digest && (
            <p
              style={{
                marginTop: "2rem",
                fontSize: "0.75rem",
                color: "#6B5852",
              }}
            >
              Código do erro: <code>{error.digest}</code>
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
