import type { Metadata } from "next";
import { InstitutionalShell } from "@/components/institucional/PageShell";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { storeSettings } from "@/modules/catalog/data";

export const metadata: Metadata = {
  title: "Fale conosco",
  description:
    "Fale com a Cidinha Multimarcas por WhatsApp, e-mail ou Instagram. Ajudamos você a escolher o produto certo.",
  alternates: { canonical: "/contato" },
};

export default function ContatoPage() {
  const whatsappUrl = `https://wa.me/${storeSettings.whatsappNumber}`;

  return (
    <InstitutionalShell
      eyebrow="Estamos por aqui"
      title="Fale conosco"
      description="Dúvida sobre um produto, um pedido ou uma troca? A gente responde."
      breadcrumbLabel="Contato"
    >
      <p>
        O canal mais rápido é o WhatsApp — é por lá que atendemos no dia a dia
        e onde conseguimos indicar produto de verdade, olhando o seu caso.
      </p>

      <div className="not-prose my-8 flex flex-col gap-3 sm:flex-row">
        <Button href={whatsappUrl} size="lg">
          <Icon name="whatsapp" size={18} />
          Chamar no WhatsApp
        </Button>
        <Button href={`mailto:${storeSettings.supportEmail}`} variant="outline" size="lg">
          <Icon name="mail" size={18} />
          Enviar e-mail
        </Button>
      </div>

      <h2>Canais</h2>
      <ul>
        <li>
          <strong>WhatsApp:</strong> atendimento e indicação de produtos
        </li>
        <li>
          <strong>E-mail:</strong>{" "}
          <a href={`mailto:${storeSettings.supportEmail}`}>
            {storeSettings.supportEmail}
          </a>
        </li>
        <li>
          <strong>Instagram:</strong>{" "}
          <a
            href={`https://instagram.com/${storeSettings.instagramHandle}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            @{storeSettings.instagramHandle}
          </a>
        </li>
      </ul>

      <h2>Sobre o seu pedido</h2>
      <p>
        Para agilizar, tenha o número do pedido em mãos. Se a dúvida for sobre
        prazo, confira antes a página de{" "}
        <a href="/entrega">prazos e entrega</a> — boa parte das respostas está
        lá.
      </p>
    </InstitutionalShell>
  );
}
