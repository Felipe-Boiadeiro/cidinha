import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { EDITORIAL_IMAGE } from "@/modules/catalog/data";
import { whatsappUrl } from "@/lib/contato";

/**
 * Bloco institucional — traduz os selos da identidade ("Escolhido com
 * carinho", "Sua curadoria de beleza") em conteúdo de página.
 *
 * É o momento da Home em que a marca fala de si: curadoria, proximidade e
 * confiança, com o WhatsApp como canal humano de atendimento.
 */
const PILLARS = [
  {
    icon: "sparkle" as const,
    title: "Escolhido com carinho",
    text: "Cada produto passa por uma seleção nossa antes de entrar na loja.",
  },
  {
    icon: "seal" as const,
    title: "Sempre original",
    text: "Trabalhamos apenas com marcas e distribuidores oficiais.",
  },
  {
    icon: "whatsapp" as const,
    title: "Atendimento de gente",
    text: "Ficou em dúvida? Chame no WhatsApp e a gente ajuda a escolher.",
  },
];

export function InstitutionalSection() {
  const whatsapp = whatsappUrl("Olá! Gostaria de uma indicação de produto.");

  return (
    <section
      aria-labelledby="institucional-titulo"
      className="container-brand py-14 lg:py-20"
    >
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Imagem editorial */}
        <div className="relative order-last aspect-4/5 overflow-hidden rounded-t-[12rem] rounded-b-lg sm:aspect-3/2 lg:order-first lg:aspect-4/5">
          <Image
            src={EDITORIAL_IMAGE.url}
            alt={EDITORIAL_IMAGE.altText}
            fill
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover"
          />
        </div>

        {/* Texto */}
        <div>
          <p className="flex items-center gap-2.5 text-brand-secondary-text">
            <Icon name="sparkle" size={11} className="text-brand-accent" />
            <span className="text-eyebrow">Sua curadoria de beleza</span>
          </p>

          <h2
            id="institucional-titulo"
            className="mt-4 text-2xl sm:text-3xl 2xl:text-4xl"
          >
            Beleza que começa com{" "}
            <em className="font-normal italic">escolhas cuidadosas</em>
          </h2>

          <p className="mt-5 max-w-lg text-sm leading-relaxed text-ink-muted sm:text-base">
            A Cidinha nasceu de um jeito simples de entender beleza: produto
            bom é aquele que faz sentido para você. Por isso reunimos várias
            marcas em um só lugar e ajudamos você a escolher — sem pressa e
            sem empurrar o que você não precisa.
          </p>

          <ul className="mt-9 space-y-6">
            {PILLARS.map((pillar) => (
              <li key={pillar.title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-sunken text-brand-tertiary">
                  <Icon name={pillar.icon} size={19} />
                </span>
                <div>
                  <h3 className="font-display text-lg">{pillar.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                    {pillar.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button href="/sobre" variant="outline" size="lg">
              Conheça a Cidinha
            </Button>
            {whatsapp && (
              <Button href={whatsapp} variant="link">
                <Icon name="whatsapp" size={18} className="text-brand-accent" />
                Falar no WhatsApp
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
