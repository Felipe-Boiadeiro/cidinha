"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Badge, ProductBadgeTag } from "@/components/ui/Badge";
import { Rating } from "@/components/ui/Rating";
import { formatPrice } from "@/modules/catalog/format";
import type { ProductListItem } from "@/modules/catalog/types";
import { cn } from "@/lib/cn";
import { useFavorites } from "@/modules/favorites/store";

/**
 * Card de produto — kit de UI oficial, seção "Cards de produto".
 *
 * Nota de contraste: o nome da marca aparece em coral na referência, mas
 * coral sobre creme mede 1.70:1 e falharia WCAG AA. Aqui a marca usa vinho
 * com entrelinha ampla — mantém a hierarquia tipográfica pretendida sem
 * quebrar acessibilidade (ver Design System, "Validação de contraste").
 *
 * Interatividade: favoritar e adicionar à sacola têm estado real com
 * feedback visual. A persistência entra na Fase 2/3 (carrinho e favoritos
 * com backend) — aqui o estado é local e a assinatura já é a definitiva.
 */

type CartState = "idle" | "loading" | "added";

interface ProductCardProps {
  /**
   * Nível do título do card.
   *
   * `h3` por padrão, que é o caso da Home: o card fica sob um `h2` de seção
   * ("Produtos em destaque"). Nas páginas de LISTAGEM — catálogo, categoria,
   * marca, busca, favoritos — não existe seção intermediária: o card vem
   * direto sob o `h1` da página, e manter `h3` pularia o nível 2.
   *
   * Pular degrau quebra a navegação por títulos de quem usa leitor de tela,
   * que é como essas pessoas varrem uma página longa.
   */
  titleAs?: "h2" | "h3";
  product: ProductListItem;
  /** Prioriza o carregamento da imagem (usar apenas nos primeiros do grid). */
  priority?: boolean;
}

export function ProductCard({
  product,
  priority,
  titleAs: TituloDoCard = "h3",
}: ProductCardProps) {
  const { has, toggle } = useFavorites();
  const favorited = has(product.id);
  const [cartState, setCartState] = useState<CartState>("idle");

  const currentPrice = product.promotionalPrice ?? product.price;

  async function handleAddToCart() {
    if (!product.inStock || cartState !== "idle") return;
    setCartState("loading");
    // Fase 3 substitui por chamada real ao serviço de carrinho.
    await new Promise((r) => setTimeout(r, 550));
    setCartState("added");
    setTimeout(() => setCartState("idle"), 2200);
  }

  return (
    // w-full: o <li> do grid é um flex container, então sem largura explícita
    // o card se dimensionaria pelo conteúdo (nomes longos gerando cards mais
    // largos) em vez de ocupar a coluna — desalinhando as imagens da grade.
    <article className="group flex h-full w-full flex-col overflow-hidden rounded-lg border border-border bg-surface-raised transition-shadow duration-300 hover:shadow-card">
      {/* ---------- Imagem ---------- */}
      {/* shrink-0: sem isso o contêiner de proporção fixa é comprimido pelo
          flex quando os cards têm alturas de conteúdo diferentes, e as
          imagens deixam de alinhar entre si na grade. */}
      <div className="relative aspect-square shrink-0 overflow-hidden bg-surface-sunken">
        {/* `absolute inset-0`: o link precisa ser o contêiner posicionado da
            imagem `fill`. Sem isso ela se ancorava no div de fora — funcionava
            por acaso, e o Next avisava a cada render. Tirar o `relative` do
            div faria a imagem escapar para a página inteira. */}
        <Link
          href={`/produto/${product.slug}`}
          tabIndex={-1}
          aria-hidden="true"
          className="absolute inset-0"
        >
          {product.image ? (
            <Image
              src={product.image.url}
              alt={product.image.altText}
              fill
              priority={priority}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={cn(
                "object-cover transition-transform duration-500 group-hover:scale-[1.04]",
                !product.inStock && "opacity-60 grayscale-[35%]",
              )}
            />
          ) : (
            /*
             * SEM FOTO — e a ausencia e dita, nao disfarcada.
             *
             * Nada de `<img>` com src vazio: o navegador requisita a propria
             * pagina e desenha o icone de imagem quebrada. E nada de foto de
             * banco no lugar: seria anunciar um produto com a imagem de outro.
             *
             * `aria-hidden` porque quem usa leitor de tela ja ouve o nome do
             * produto no link ao lado; repetir "foto em breve" em cada card de
             * uma grade de vinte produtos seria ruido.
             */
            <span
              aria-hidden="true"
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-brand-tertiary"
            >
              <Icon name="image" size={28} />
              <span className="text-2xs uppercase tracking-[0.12em]">
                Foto em breve
              </span>
            </span>
          )}
        </Link>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className="pointer-events-auto flex flex-wrap gap-1.5">
            {product.badge && <ProductBadgeTag badge={product.badge} />}
            {!product.inStock && <Badge variant="esgotado">Esgotado</Badge>}
          </span>

          <button
            type="button"
            onClick={() => toggle(product.id)}
            aria-pressed={favorited}
            className="pointer-events-auto flex size-11 items-center justify-center rounded-full bg-surface-raised/90 text-brand-primary shadow-subtle backdrop-blur-sm transition-colors hover:bg-surface-raised"
          >
            <Icon
              name={favorited ? "heart-filled" : "heart"}
              size={19}
              className={favorited ? "text-brand-accent" : undefined}
              title={
                favorited
                  ? `Remover ${product.name} dos favoritos`
                  : `Adicionar ${product.name} aos favoritos`
              }
            />
          </button>
        </div>
      </div>

      {/* ---------- Conteúdo ---------- */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-2xs font-semibold uppercase tracking-[0.14em] text-brand-primary/70">
          {product.brandName}
        </p>

        <TituloDoCard className="mt-1.5 font-display text-base leading-snug sm:text-lg">
          <Link
            href={`/produto/${product.slug}`}
            className="transition-colors hover:text-brand-primary-hover"
          >
            {product.name}
          </Link>
        </TituloDoCard>

        {product.shortDescription && (
          <p className="mt-1 text-xs text-ink-muted">
            {product.shortDescription}
          </p>
        )}

        {product.rating && (
          <Rating
            average={product.rating.average}
            count={product.rating.count}
            compact
            className="mt-2.5"
          />
        )}

        {/* Preço — empurrado para a base para alinhar cards de alturas diferentes */}
        <div className="mt-auto pt-4">
          {product.promotionalPrice && (
            <p className="flex items-center gap-2">
              <span className="num text-xs text-ink-muted line-through">
                {formatPrice(product.price)}
              </span>
              {product.discountPercentage && (
                <Badge variant="desconto" className="num">
                  {product.discountPercentage}% OFF
                </Badge>
              )}
            </p>
          )}

          <p className="preco mt-1 text-xl text-brand-primary sm:text-2xl">
            {formatPrice(currentPrice)}
          </p>
        </div>

        {/* ---------- Ação ---------- */}
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!product.inStock || cartState !== "idle"}
          aria-live="polite"
          className={cn(
            "mt-4 flex min-h-12 w-full items-center justify-center gap-2.5 rounded-sm px-4",
            "text-2xs font-semibold uppercase tracking-[0.1em] transition-colors duration-200",
            !product.inStock
              ? "cursor-not-allowed bg-surface-sunken text-ink-muted"
              : cartState === "added"
                ? "bg-success-700 text-ink-inverse"
                : "bg-brand-primary text-ink-inverse hover:bg-brand-primary-hover",
          )}
        >
          {!product.inStock ? (
            "Avise-me quando chegar"
          ) : cartState === "loading" ? (
            <>
              <Spinner />
              Adicionando...
            </>
          ) : cartState === "added" ? (
            <>
              <Icon name="shield" size={16} />
              Adicionado à sacola
            </>
          ) : (
            <>
              <Icon name="bag" size={16} />
              Adicionar à sacola
            </>
          )}
        </button>
      </div>
    </article>
  );
}

function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
    />
  );
}
