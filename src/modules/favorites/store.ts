"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Favoritos do visitante.
 *
 * Fase 1 guarda em `localStorage`: não há conta nem banco ainda. Na Fase 2,
 * com autenticação, isto passa a sincronizar com a entidade `Favorite` do
 * Domain Model — o hook mantém a assinatura, então os componentes não mudam.
 *
 * Usa `useSyncExternalStore` porque o mesmo dado aparece em vários lugares ao
 * mesmo tempo (contador do cabeçalho, coração de cada card, página de
 * favoritos): sem uma store compartilhada, favoritar num card não atualizaria
 * o contador.
 *
 * O hook também resolve a hidratação sozinho: durante o SSR e no primeiro
 * render do cliente ele usa `getServerSnapshot` (lista vazia), e só depois
 * de assinar passa a refletir o `localStorage`. Por isso não existe um estado
 * `mounted` aqui — ele seria redundante e criaria um efeito só para trocar
 * estado.
 *
 * Todo acesso ao `localStorage` é protegido: ele não existe no servidor e
 * pode lançar em modo privado — falhar aqui não pode derrubar a loja.
 */

const STORAGE_KEY = "cidinha:favoritos";

let ids: string[] = [];
let hydrated = false;
const listeners = new Set<() => void>();

function read(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((v): v is string => typeof v === "string")
      : [];
  } catch {
    return [];
  }
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Modo privado ou cota cheia: o estado segue em memória nesta sessão.
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  // Primeira assinatura hidrata a store. React consulta o snapshot de novo
  // logo após assinar, então a lista lida aqui já entra no render seguinte.
  if (!hydrated) {
    hydrated = true;
    ids = read();
    window.addEventListener("storage", (event) => {
      if (event.key === STORAGE_KEY) {
        ids = read();
        emit();
      }
    });
  }

  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): string[] {
  return ids;
}

/**
 * No servidor não há favoritos. A referência precisa ser estável entre
 * chamadas, senão o React entra em loop de render.
 */
const SERVER_SNAPSHOT: string[] = [];
function getServerSnapshot(): string[] {
  return SERVER_SNAPSHOT;
}

export function useFavorites() {
  const current = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const toggle = useCallback((id: string) => {
    ids = ids.includes(id) ? ids.filter((v) => v !== id) : [...ids, id];
    persist();
    emit();
  }, []);

  const has = useCallback((id: string) => current.includes(id), [current]);

  return {
    ids: current,
    count: current.length,
    toggle,
    has,
  };
}
