import type { Metadata } from "next";
import { InstitutionalShell } from "@/components/institucional/PageShell";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { whatsappUrl, SUPPORT_EMAIL, INSTAGRAM_HANDLE } from "@/lib/contato";

export const metadata: Metadata = {
  title: "Fale conosco",
  description:
    "Fale com a Cidinha Multimarcas por WhatsApp, e-mail ou Instagram. Ajudamos você a escolher o produto certo.",
  alternates: { canonical: "/contato" },
};

export default function ContatoPage() {
  const whatsapp = whatsappUrl();

  return (
    <InstitutionalShell
      eyebrow="Estamos por aqui"
      title="Fale conosco"
      description="Dúvida sobre um produto, um pedido ou uma troca? A gente responde."
      breadcrumbLabel="Contato"
    >
      {whatsapp && (
        <p>
          O canal mais rápido é o WhatsApp — é por lá que atendemos no dia a
          dia e onde conseguimos indicar produto de verdade, olhando o seu
          caso.
        </p>
      )}

      <div className="not-prose my-8 flex flex-col gap-3 sm:flex-row">
        {whatsapp && (
          <Button href={whatsapp} size="lg">
            <Icon name="whatsapp" size={18} />
            Chamar no WhatsApp
          </Button>
        )}
        {SUPPORT_EMAIL && (
          <Button href={`mailto:${SUPPORT_EMAIL}`} variant="outline" size="lg">
            <Icon name="mail" size={18} />
            Enviar e-mail
          </Button>
        )}
      </div>

      <h2>Canais</h2>
      {whatsapp || SUPPORT_EMAIL || INSTAGRAM_HANDLE ? (
        <ul>
          {whatsapp && (
            <li>
              <strong>WhatsApp:</strong> atendimento e indicação de produtos
            </li>
          )}
          {SUPPORT_EMAIL && (
            <li>
              <strong>E-mail:</strong>{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
            </li>
          )}
          {INSTAGRAM_HANDLE && (
            <li>
              <strong>Instagram:</strong>{" "}
              <a
                href={`https://instagram.com/${INSTAGRAM_HANDLE}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                @{INSTAGRAM_HANDLE}
              </a>
            </li>
          )}
        </ul>
      ) : (
        <p>
          Os canais de atendimento ainda estão sendo configurados e aparecem
          aqui assim que forem definidos.
        </p>
      )}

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
