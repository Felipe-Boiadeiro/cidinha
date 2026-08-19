"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * Galeria da página de produto.
 *
 * As miniaturas são botões reais, não divs com onClick: recebem foco na
 * ordem natural do teclado e são anunciadas como controles. O estado de
 * seleção usa `aria-current`, para não depender só da borda colorida
 * (WCAG 1.4.1 — não comunicar apenas por cor).
 */
export function ProductGallery({
  images,
  productName,
}: {
  images: { url: string; altText: string }[];
  productName: string;
}) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-surface-sunken">
        <Image
          src={current.url}
          alt={current.altText}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover"
        />
      </div>

      {images.length > 1 && (
        <ul className="flex gap-3" role="list">
          {images.map((image, index) => (
            <li key={image.url + index}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-current={index === active ? "true" : undefined}
                aria-label={`Ver imagem ${index + 1} de ${images.length} de ${productName}`}
                className={cn(
                  "relative size-20 overflow-hidden rounded-sm border-2 transition-colors",
                  index === active
                    ? "border-brand-primary"
                    : "border-transparent hover:border-brand-secondary",
                )}
              >
                <Image
                  src={image.url}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
