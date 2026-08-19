import { Icon } from "@/components/ui/Icon";
import { storeSettings, formatPrice } from "@/modules/catalog/data";

/**
 * Barra promocional do topo — referência: design/Home.jpg.
 *
 * Em mobile a segunda mensagem é ocultada (não há espaço para duas linhas
 * sem quebrar a hierarquia); a mensagem de frete, que é a mais relevante
 * comercialmente, permanece sempre visível.
 */
export function AnnouncementBar() {
  return (
    <div className="bg-brand-primary text-ink-inverse">
      <div className="container-brand flex min-h-11 items-center justify-center gap-6 py-2.5 text-center">
        <p className="flex items-center gap-2 text-2xs sm:text-xs">
          <Icon name="truck" size={16} className="shrink-0 opacity-80" />
          <span>
            <strong className="font-semibold">Frete grátis</strong>
            <span className="hidden sm:inline">
              {" "}
              nas compras acima de{" "}
              {formatPrice(storeSettings.freeShippingThreshold)} para todo o
              Brasil
            </span>
            <span className="sm:hidden">
              {" "}
              acima de {formatPrice(storeSettings.freeShippingThreshold)}
            </span>
          </span>
        </p>

        <span aria-hidden="true" className="hidden lg:block">
          <Icon name="sparkle" size={10} className="text-brand-accent" />
        </span>

        <p className="hidden items-center gap-2 text-xs lg:flex">
          <Icon name="seal" size={16} className="shrink-0 opacity-80" />
          <span>
            <strong className="font-semibold">
              {storeSettings.welcomeDiscountPercentage}% OFF
            </strong>{" "}
            na primeira compra
          </span>
          <span aria-hidden="true" className="opacity-40">
            |
          </span>
          <span>
            Cupom:{" "}
            <strong className="font-semibold tracking-[0.08em]">
              {storeSettings.welcomeCoupon}
            </strong>
          </span>
        </p>
      </div>
    </div>
  );
}
