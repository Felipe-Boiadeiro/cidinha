import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { HERO_IMAGE, storeSettings } from "@/modules/catalog/data";
import { whatsappUrl } from "@/lib/contato";

/**
 * Hero da Home.
 *
 * Direção extraída de design/Home.jpg — não é cópia literal: mantém os
 * princípios de composição (divisão assimétrica, título editorial serifado
 * com segunda linha em itálico, imagem sangrando à direita, arco como moldura
 * do produto, selo de parcelamento) com execução própria.
 *
 * Mobile: coluna única com o texto primeiro — a imagem não é o layout de
 * desktop encolhido.
 */
export function Hero() {
  // Sem número configurado o botão leva a /contato, que reúne os canais que
  // de fato existem. Um link para número inexistente é pior que caminho algum.
  const whatsapp = whatsappUrl(
    "Olá! Vim pelo site da Cidinha e gostaria de ajuda para escolher um produto.",
  );

  return (
    <section
      aria-labelledby="hero-titulo"
      className="relative overflow-hidden bg-surface"
    >
      {/* Halo quente atrás da composição — sutil, sem gradiente chamativo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-0 hidden size-[46rem] rounded-full bg-brand-accent/10 blur-3xl lg:block"
      />

      <div className="container-brand relative grid items-center gap-10 py-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:py-20">
        {/* ---------------- Coluna de texto ---------------- */}
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-brand-accent px-4 py-2 text-brand-primary">
            <Icon name="sparkle" size={12} className="text-brand-accent" />
            <span className="text-eyebrow">Beleza · Escolha · Confiança</span>
          </p>

          <h1
            id="hero-titulo"
            className="mt-6 text-4xl leading-[1.08] text-brand-primary sm:text-5xl 2xl:text-6xl"
          >
            Cuidados que
            <br />
            <em className="font-normal italic">te fazem bem</em>
          </h1>

          {/* Ornamento separador — elemento gráfico da identidade */}
          <div
            aria-hidden="true"
            className="mt-7 flex max-w-xs items-center gap-3"
          >
            <span className="h-px flex-1 bg-brand-secondary/40" />
            <Icon name="sparkle" size={11} className="text-brand-accent" />
            <span className="h-px flex-1 bg-brand-secondary/40" />
          </div>

          <p className="mt-7 max-w-md text-base leading-relaxed text-ink-muted sm:text-lg">
            As melhores marcas de beleza e autocuidado, selecionadas com
            carinho para realçar sua beleza todos os dias.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button href="/catalogo" size="lg">
              Comprar agora
              <Icon name="arrow-right" size={18} />
            </Button>
            {whatsapp ? (
              <Button href={whatsapp} variant="outline-accent" size="lg">
                <Icon name="whatsapp" size={18} className="text-brand-accent" />
                Comprar pelo WhatsApp
              </Button>
            ) : (
              <Button href="/contato" variant="outline-accent" size="lg">
                Falar com a loja
              </Button>
            )}
          </div>
        </div>

        {/* ---------------- Coluna visual ---------------- */}
        <div className="relative">
          <div className="relative mx-auto aspect-4/5 w-full max-w-lg sm:aspect-square lg:max-w-none">
            {/* Arco — moldura orgânica citada na referência */}
            <div
              aria-hidden="true"
              className="absolute inset-x-6 top-0 bottom-10 rounded-t-full bg-olive-600/20 sm:inset-x-16 lg:inset-x-12"
            />
            <Image
              src={HERO_IMAGE.url}
              alt={HERO_IMAGE.altText}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="rounded-t-[14rem] object-cover object-center"
            />
          </div>

          {/* Selo de parcelamento */}
          <div className="absolute right-2 top-4 flex size-24 flex-col items-center justify-center rounded-full bg-brand-tertiary text-center text-ink-inverse shadow-card sm:right-6 sm:size-28 lg:right-0">
            <Icon name="leaf" size={14} className="opacity-80" />
            <span className="mt-1 text-[0.5rem] font-semibold uppercase tracking-[0.14em]">
              Parcele em até
            </span>
            <span className="font-display text-2xl leading-none">
              {storeSettings.maxInstallments}x
            </span>
            <span className="text-[0.5rem] font-semibold uppercase tracking-[0.14em]">
              Sem juros
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
