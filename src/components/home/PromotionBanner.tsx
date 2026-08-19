import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PROMO_IMAGE, storeSettings } from "@/modules/catalog/data";

/**
 * Faixa de promoção — único bloco da Home em fundo vinho.
 *
 * Serve como pausa visual entre duas seções claras e concentra a oferta
 * comercial (cupom de boas-vindas). Texto creme sobre vinho mede 11.12:1.
 */
export function PromotionBanner() {
  return (
    <section aria-labelledby="promo-titulo" className="container-brand py-6">
      <div className="relative overflow-hidden rounded-xl bg-brand-primary">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          {/* Texto */}
          <div className="px-6 py-12 sm:px-10 lg:py-16 xl:px-16">
            <p className="flex items-center gap-2.5 text-brand-accent">
              <Icon name="sparkle" size={11} />
              <span className="text-eyebrow">Oferta de boas-vindas</span>
            </p>

            <h2
              id="promo-titulo"
              className="mt-4 text-3xl text-ink-inverse sm:text-4xl"
            >
              {storeSettings.welcomeDiscountPercentage}% de desconto
              <br />
              <em className="font-normal italic text-brand-accent">
                na sua primeira compra
              </em>
            </h2>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-inverse/80 sm:text-base">
              Use o cupom abaixo no carrinho e comece a cuidar de você com
              quem escolhe cada produto a dedo.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <p className="inline-flex items-center gap-3 self-start rounded-sm border border-dashed border-brand-accent px-5 py-3">
                <Icon name="seal" size={18} className="text-brand-accent" />
                <span className="font-display text-xl tracking-[0.14em] text-ink-inverse">
                  {storeSettings.welcomeCoupon}
                </span>
              </p>
              <Button href="/promocoes" variant="secondary" size="lg">
                Ver promoções
                <Icon name="arrow-right" size={18} />
              </Button>
            </div>
          </div>

          {/* Imagem */}
          <div className="relative hidden min-h-80 lg:block lg:min-h-[26rem]">
            <Image
              src={PROMO_IMAGE.url}
              alt={PROMO_IMAGE.altText}
              fill
              sizes="(max-width: 1024px) 0px, 50vw"
              className="object-cover"
            />
            {/* Degradê de leitura entre a foto e o painel vinho */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-brand-primary via-brand-primary/40 to-transparent"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
