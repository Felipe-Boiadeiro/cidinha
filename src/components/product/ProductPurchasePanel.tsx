"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/modules/catalog/format";
import { cn } from "@/lib/cn";
import type { ProductDetail } from "@/modules/catalog/types";
import { whatsappUrl } from "@/lib/contato";

/**
 * Painel de compra: variação, preço e ação.
 *
 * Preço e variação andam juntos — trocar de tamanho muda o valor —, então
 * ficam no mesmo componente cliente. O resto da página segue no servidor.
 *
 * A troca de variação é anunciada por `aria-live`: quem usa leitor de tela
 * precisa saber que o preço mudou ao selecionar outro tamanho.
 */
export function ProductPurchasePanel({ product }: { product: ProductDetail }) {
  /**
   * Começa na variação QUE O CARD ANUNCIOU, não na primeira da lista.
   *
   * `product.variantLabel` é o tamanho cujo preço aparece no card do catálogo.
   * Abrindo em outra variação, quem clicava num card de R$ 189,90 chegava numa
   * página marcando R$ 149,90 — e o "de R$ 249,90" virava "de R$ 189,90".
   * Preço diferente do anunciado quebra confiança mesmo quando é mais barato,
   * porque o visitante deixa de saber qual dos dois vale.
   *
   * Se a variação anunciada estiver esgotada, cai para a primeira disponível:
   * abrir num tamanho que não dá para comprar seria pior.
   */
  const indiceAnunciado = product.variants.findIndex(
    (v) => v.label === product.variantLabel && v.inStock,
  );
  const primeiraDisponivel = product.variants.findIndex((v) => v.inStock);
  const inicial =
    indiceAnunciado >= 0
      ? indiceAnunciado
      : primeiraDisponivel >= 0
        ? primeiraDisponivel
        : 0;

  const [selected, setSelected] = useState(inicial);
  const [cartState, setCartState] = useState<"idle" | "loading" | "added">("idle");

  const variant = product.variants[selected];
  const price = variant.promotionalPrice ?? variant.price;
  const discount = variant.promotionalPrice
    ? Math.round(((variant.price - variant.promotionalPrice) / variant.price) * 100)
    : null;

  async function handleAdd() {
    if (!variant.inStock || cartState !== "idle") return;
    setCartState("loading");
    // Fase 3 troca por chamada real ao serviço de carrinho.
    await new Promise((r) => setTimeout(r, 550));
    setCartState("added");
    setTimeout(() => setCartState("idle"), 2400);
  }

  return (
    <div>
      {/* Preço */}
      <div aria-live="polite">
        {variant.promotionalPrice && (
          <p className="flex items-center gap-2.5">
            <span className="num text-sm text-ink-muted line-through">
              {formatPrice(variant.price)}
            </span>
            {discount && (
              <Badge variant="desconto" className="num">
                {discount}% OFF
              </Badge>
            )}
          </p>
        )}
        <p className="preco mt-1 text-4xl text-brand-primary">
          {formatPrice(price)}
        </p>
        <p className="mt-1 text-sm text-ink-muted">
        </p>
      </div>

      {/* Variações */}
      {product.variants.length > 1 && (
        <fieldset className="mt-8">
          <legend className="text-eyebrow text-brand-secondary-text">
            Escolha a opção
          </legend>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {product.variants.map((v, index) => (
              <label
                key={v.id}
                className={cn(
                  "num flex min-h-11 cursor-pointer items-center rounded-sm border px-4 text-sm transition-colors",
                  index === selected
                    ? "border-brand-primary bg-brand-primary text-ink-inverse"
                    : v.inStock
                      ? "border-border text-ink hover:border-brand-primary"
                      : "cursor-not-allowed border-border text-ink-muted line-through opacity-60",
                )}
              >
                <input
                  type="radio"
                  name="variacao"
                  className="sr-only"
                  checked={index === selected}
                  disabled={!v.inStock}
                  onChange={() => setSelected(index)}
                />
                {v.label}
                {!v.inStock && <span className="sr-only"> (esgotado)</span>}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {/* Ação */}
      <button
        type="button"
        onClick={handleAdd}
        disabled={!variant.inStock || cartState !== "idle"}
        aria-live="polite"
        className={cn(
          "mt-8 flex min-h-14 w-full items-center justify-center gap-2.5 rounded-sm px-6",
          "text-xs font-semibold uppercase tracking-[0.1em] transition-colors duration-200",
          !variant.inStock
            ? "cursor-not-allowed bg-surface-sunken text-ink-muted"
            : cartState === "added"
              ? "bg-success-700 text-ink-inverse"
              : "bg-brand-primary text-ink-inverse hover:bg-brand-primary-hover",
        )}
      >
        {!variant.inStock ? (
          "Avise-me quando chegar"
        ) : cartState === "loading" ? (
          <>
            <span
              aria-hidden="true"
              className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            />
            Adicionando...
          </>
        ) : cartState === "added" ? (
          <>
            <Icon name="shield" size={17} />
            Adicionado à sacola
          </>
        ) : (
          <>
            <Icon name="bag" size={17} />
            Adicionar à sacola
          </>
        )}
      </button>

      {whatsappUrl(
        `Olá! Tenho interesse no produto ${product.name} (${variant.label}).`,
      ) && (
        <a
          href={
            whatsappUrl(
              `Olá! Tenho interesse no produto ${product.name} (${variant.label}).`,
            )!
          }
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex min-h-12 w-full items-center justify-center gap-2.5 rounded-sm border border-brand-accent px-6 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary transition-colors hover:bg-brand-accent"
        >
          <Icon name="whatsapp" size={17} className="text-brand-accent" />
          Comprar pelo WhatsApp
        </a>
      )}
    </div>
  );
}
