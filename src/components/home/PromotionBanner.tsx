import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PROMO_IMAGE } from "@/modules/catalog/data";
import { whatsappUrl } from "@/lib/contato";

/**
 * Faixa editorial — único bloco da Home em fundo vinho.
 *
 * Serve como pausa visual entre duas seções claras. Texto creme sobre vinho
 * mede 11.12:1.
 *
 * ANTES era a "oferta de boas-vindas": 10% na primeira compra com o cupom
 * BEMVINDA10. A dona confirmou que esse cupom não existe, então a seção
 * inteira era uma promessa que a loja não honraria no carrinho. O bloco foi
 * mantido pelo papel que cumpre no ritmo da página, e o conteúdo trocado por
 * algo que é verdade: a curadoria e o atendimento direto.
 */
export function PromotionBanner() {
  const whatsapp = whatsappUrl(
    "Olá! Vim pelo site e gostaria de ajuda para escolher.",
  );

  return (
    <section aria-labelledby="promo-titulo" className="container-brand py-6">
      <div className="relative overflow-hidden rounded-xl bg-brand-primary">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          {/* Texto */}
          <div className="px-6 py-12 sm:px-10 lg:py-16 xl:px-16">
            <p className="flex items-center gap-2.5 text-brand-accent">
              <Icon name="sparkle" size={11} />
              <span className="text-eyebrow">Escolhido a dedo</span>
            </p>

            <h2
              id="promo-titulo"
              className="mt-4 text-3xl text-ink-inverse sm:text-4xl"
            >
              Na dúvida,
              <br />
              <em className="font-normal italic text-brand-accent">
                a gente ajuda a escolher
              </em>
            </h2>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-inverse/80 sm:text-base">
              Conta o que você procura e a gente indica o produto certo para o
              seu caso — sem empurrar o que não faz sentido.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              {whatsapp && (
                <Button href={whatsapp} variant="secondary" size="lg">
                  <Icon name="whatsapp" size={18} />
                  Falar no WhatsApp
                </Button>
              )}
              <Button href="/catalogo" variant="link" size="lg">
                <span className="text-ink-inverse">Ver o catálogo</span>
                <Icon name="arrow-right" size={18} className="text-brand-accent" />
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
