"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { useFavorites } from "@/modules/favorites/store";

/**
 * Cabeçalho principal.
 *
 * Mobile-first: em telas pequenas a navegação vira um drawer lateral e a
 * busca é acionada por ícone — não é o layout de desktop reduzido
 * (Constitution §3 / RNF06). Em desktop a busca é um campo sempre visível,
 * conforme princípio "busca eficiente, não escondida atrás de um ícone".
 *
 * Logo: arquivo OFICIAL de D:\projeto_cidinha\logos, com o fundo chapado
 * convertido em transparência. Nenhuma parte da marca foi redesenhada
 * (ADR-012).
 */

const NAV_LINKS = [
  { label: "Início", href: "/" },
  { label: "Categorias", href: "/categorias", hasSubmenu: true },
  { label: "Marcas", href: "/marcas" },
  { label: "Promoções", href: "/promocoes" },
  { label: "Presentes", href: "/presentes" },
  { label: "Sobre nós", href: "/sobre" },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { count: favoritesCount } = useFavorites();
  const menuId = useId();
  const mobileSearchRef = useRef<HTMLInputElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Fecha o drawer com Escape e devolve o foco ao botão que o abriu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (searchOpen) mobileSearchRef.current?.focus();
  }, [searchOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="container-brand flex min-h-[4.5rem] items-center gap-4 py-3 lg:min-h-20">
        {/* Menu mobile */}
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-expanded={menuOpen}
          aria-controls={menuId}
          className="-ml-2 flex size-11 items-center justify-center rounded-sm text-brand-primary transition-colors hover:bg-surface-sunken lg:hidden"
        >
          <Icon name="menu" title="Abrir menu de navegação" />
        </button>

        {/* Logo oficial */}
        <Link
          href="/"
          className="shrink-0 transition-opacity hover:opacity-80"
          aria-label="Cidinha Multimarcas — página inicial"
        >
          <Image
            src="/brand/logo-completa.png"
            alt="Cidinha Multimarcas"
            width={720}
            height={446}
            priority
            className="h-12 w-auto lg:h-16"
          />
        </Link>

        {/* Navegação desktop */}
        <nav
          aria-label="Navegação principal"
          className="ml-4 hidden lg:block xl:ml-8"
        >
          <ul className="flex items-center gap-1 xl:gap-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "flex min-h-11 items-center gap-1 rounded-sm px-3 text-2xs font-semibold uppercase tracking-[0.12em]",
                    "text-ink transition-colors hover:text-brand-primary",
                  )}
                >
                  {link.label}
                  {link.hasSubmenu && (
                    <Icon name="chevron-down" size={14} className="opacity-60" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Busca desktop */}
        <form
          role="search"
          action="/busca"
          className="ml-auto hidden max-w-xs flex-1 lg:block"
        >
          <label htmlFor="busca-desktop" className="sr-only">
            Buscar produtos
          </label>
          <div className="relative">
            <input
              id="busca-desktop"
              name="q"
              type="search"
              placeholder="Buscar produtos..."
              className="h-11 w-full rounded-xl border border-border bg-surface-raised pl-4 pr-11 text-sm text-ink placeholder:text-ink-muted/70 focus:border-brand-primary focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1 top-1 flex size-9 items-center justify-center rounded-lg text-brand-primary transition-colors hover:bg-surface-sunken"
            >
              <Icon name="search" size={18} title="Buscar" />
            </button>
          </div>
        </form>

        {/* Ações */}
        <div className="ml-auto flex items-center gap-0.5 lg:ml-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-expanded={searchOpen}
            className="flex size-11 items-center justify-center rounded-sm text-brand-primary transition-colors hover:bg-surface-sunken lg:hidden"
          >
            <Icon name="search" title="Buscar produtos" />
          </button>

          <Link
            href="/conta"
            className="hidden size-11 items-center justify-center rounded-sm text-brand-primary transition-colors hover:bg-surface-sunken sm:flex"
          >
            <Icon name="user" title="Minha conta" />
          </Link>

          <Link
            href="/favoritos"
            className="relative flex size-11 items-center justify-center rounded-sm text-brand-primary transition-colors hover:bg-surface-sunken"
          >
            <Icon name="heart" title="Favoritos" />
            <CounterBadge count={favoritesCount} label="itens nos favoritos" />
          </Link>

          <Link
            href="/carrinho"
            className="relative flex size-11 items-center justify-center rounded-sm text-brand-primary transition-colors hover:bg-surface-sunken"
          >
            <Icon name="bag" title="Sacola de compras" />
            {/* Sem contador: o carrinho só ganha estado real na Fase 3 —
                exibir um número fixo seria informação falsa. */}
          </Link>
        </div>
      </div>

      {/* Busca mobile expansível */}
      {searchOpen && (
        <div className="border-t border-border bg-surface-raised lg:hidden">
          <form role="search" action="/busca" className="container-brand py-3">
            <label htmlFor="busca-mobile" className="sr-only">
              Buscar produtos
            </label>
            <div className="relative">
              <input
                ref={mobileSearchRef}
                id="busca-mobile"
                name="q"
                type="search"
                placeholder="Buscar produtos..."
                className="h-12 w-full rounded-xl border border-border bg-surface pl-4 pr-12 text-base text-ink placeholder:text-ink-muted/70 focus:border-brand-primary focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-1 top-1 flex size-10 items-center justify-center rounded-lg text-brand-primary"
              >
                <Icon name="search" size={18} title="Buscar" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Drawer de navegação mobile */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          menuOpen ? "visible" : "invisible",
        )}
        aria-hidden={!menuOpen}
      >
        <div
          className={cn(
            "absolute inset-0 bg-brown-900/40 transition-opacity duration-300",
            menuOpen ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setMenuOpen(false)}
        />
        <nav
          id={menuId}
          aria-label="Navegação principal"
          className={cn(
            "absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col bg-surface shadow-raised transition-transform duration-300",
            menuOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <Image
              src="/brand/simbolo.png"
              alt=""
              width={320}
              height={312}
              className="h-9 w-auto"
            />
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                menuButtonRef.current?.focus();
              }}
              className="flex size-11 items-center justify-center rounded-sm text-brand-primary hover:bg-surface-sunken"
            >
              <Icon name="close" title="Fechar menu" />
            </button>
          </div>

          <ul className="flex-1 overflow-y-auto px-3 py-4">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 items-center justify-between rounded-sm px-3 font-display text-lg text-brand-primary transition-colors hover:bg-surface-sunken"
                >
                  {link.label}
                  <Icon
                    name="chevron-right"
                    size={16}
                    className="text-brand-accent"
                  />
                </Link>
              </li>
            ))}
          </ul>

          <div className="border-t border-border px-5 py-4">
            <Link
              href="/conta"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center gap-3 text-sm font-medium text-ink"
            >
              <Icon name="user" size={20} className="text-brand-primary" />
              Entrar na minha conta
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

function CounterBadge({ count, label }: { count: number; label: string }) {
  if (count <= 0) return null;
  return (
    <span className="absolute right-1 top-1 flex min-w-[1.15rem] items-center justify-center rounded-full bg-brand-accent px-1 text-[0.625rem] font-bold leading-[1.15rem] text-brand-primary">
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">
        {count} {label}
      </span>
    </span>
  );
}
