"use client";

import { useSyncExternalStore } from "react";
import { CHAVE_CONSENTIMENTO, type Consentimento } from "./analytics";

/**
 * Escolha da visitante sobre rastreamento.
 *
 * Segue o mesmo padrão de `modules/favorites/store.ts`, e pela mesma razão:
 * `useSyncExternalStore` resolve a hidratação sem um `useEffect` que só troca
 * estado. No servidor e no primeiro render do cliente o snapshot é
 * `"pendente"`; só depois de assinar a store passa a refletir o
 * `localStorage`.
 *
 * Isso importa mais aqui do que nos favoritos: enquanto o valor é
 * `"pendente"`, nenhum script de rastreamento é montado. O padrão é o que
 * preserva a privacidade, nunca o que preserva a métrica.
 */

type Estado = Consentimento | "pendente";

let valor: Estado = "pendente";
let hidratado = false;
const ouvintes = new Set<() => void>();

function ler(): Estado {
  try {
    const bruto = window.localStorage.getItem(CHAVE_CONSENTIMENTO);
    return bruto === "aceito" || bruto === "recusado" ? bruto : "pendente";
  } catch {
    // localStorage bloqueado: sem conseguir lembrar a escolha, não rastreamos.
    return "pendente";
  }
}

function emitir() {
  for (const ouvinte of ouvintes) ouvinte();
}

function assinar(ouvinte: () => void): () => void {
  if (!hidratado) {
    hidratado = true;
    valor = ler();
    // Duas abas abertas: decidir numa precisa valer na outra.
    window.addEventListener("storage", (evento) => {
      if (evento.key === CHAVE_CONSENTIMENTO) {
        valor = ler();
        emitir();
      }
    });
  }
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

function snapshot(): Estado {
  return valor;
}

/** No servidor a escolha é sempre desconhecida — e a referência é estável. */
function snapshotServidor(): Estado {
  return "pendente";
}

export function registrarConsentimento(escolha: Consentimento) {
  valor = escolha;
  try {
    window.localStorage.setItem(CHAVE_CONSENTIMENTO, escolha);
  } catch {
    // Não conseguir gravar não impede a escolha valer nesta sessão.
  }
  emitir();
}

export function useConsentimento(): Estado {
  return useSyncExternalStore(assinar, snapshot, snapshotServidor);
}
