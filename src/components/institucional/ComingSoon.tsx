import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { whatsappUrl } from "@/lib/contato";

/**
 * Estado "em breve" para etapas que ainda não existem (carrinho, conta).
 *
 * O cabeçalho já linka para essas rotas, e um 404 numa demo passaria a
 * impressão de site quebrado. Aqui a página assume honestamente que a etapa
 * ainda não está pronta e oferece o caminho que FUNCIONA hoje: comprar pelo
 * WhatsApp.
 */
export function ComingSoon({
  title,
  description,
  phase,
}: {
  title: string;
  description: string;
  phase: string;
}) {
  const whatsapp = whatsappUrl(
    "Olá! Vi um produto no site e gostaria de finalizar a compra por aqui.",
  );

  return (
    <div className="container-brand flex flex-col items-center py-20 text-center lg:py-28">
      <Image
        src="/brand/simbolo.png"
        alt=""
        width={320}
        height={312}
        className="h-16 w-auto opacity-90"
      />

      <p className="mt-8 flex items-center gap-2.5 text-brand-secondary-text">
        <Icon name="sparkle" size={11} className="text-brand-accent" />
        <span className="text-eyebrow">Em breve</span>
      </p>

      <h1 className="mt-4 max-w-xl text-3xl sm:text-4xl">{title}</h1>

      <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
        {description}
      </p>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        {whatsapp ? (
          <Button href={whatsapp} size="lg">
            <Icon name="whatsapp" size={18} />
            Comprar pelo WhatsApp
          </Button>
        ) : (
          <Button href="/contato" size="lg">
            Falar com a loja
          </Button>
        )}
        <Button href="/catalogo" variant="outline" size="lg">
          Continuar navegando
        </Button>
      </div>

      <p className="mt-10 text-xs text-ink-muted">
        Etapa prevista para a {phase} do projeto.
      </p>
    </div>
  );
}
