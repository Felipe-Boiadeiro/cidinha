import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { whatsappUrl, SUPPORT_EMAIL, INSTAGRAM_HANDLE } from "@/lib/contato";

/**
 * Rodapé.
 *
 * Usa o SÍMBOLO oficial (não a logo completa): o wordmark "Cidinha" é vinho
 * e desapareceria sobre o fundo vinho do rodapé. O símbolo, em coral e
 * oliva, mantém contraste. Nenhuma parte da marca foi redesenhada (ADR-012).
 *
 * Bandeiras de cartão aparecem como rótulos de texto, não como logotipos —
 * não temos licença de uso das marcas das bandeiras.
 */

const NAV_COLUMNS = [
  {
    title: "Comprar",
    links: [
      { label: "Todos os produtos", href: "/catalogo" },
      { label: "Categorias", href: "/categorias" },
      { label: "Marcas", href: "/marcas" },
      { label: "Promoções", href: "/promocoes" },
      { label: "Presentes", href: "/presentes" },
    ],
  },
  {
    title: "Atendimento",
    links: [
      { label: "Fale conosco", href: "/contato" },
      { label: "Perguntas frequentes", href: "/faq" },
      { label: "Prazos e entrega", href: "/entrega" },
      { label: "Trocas e devoluções", href: "/trocas" },
      { label: "Acompanhar pedido", href: "/conta" },
    ],
  },
  {
    title: "A Cidinha",
    links: [
      { label: "Sobre nós", href: "/sobre" },
      { label: "Política de privacidade", href: "/privacidade" },
      { label: "Termos de uso", href: "/termos" },
    ],
  },
];

const PAYMENT_METHODS = ["Pix", "Boleto", "Visa", "Mastercard", "Elo", "Hipercard"];

export function Footer() {
  const year = new Date().getFullYear();
  const whatsapp = whatsappUrl();

  return (
    <footer className="mt-auto bg-brand-primary text-ink-inverse">
      <div className="container-brand py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_2fr]">
          {/* Marca e contato */}
          <div>
            <Image
              src="/brand/simbolo.png"
              alt="Cidinha Multimarcas"
              width={320}
              height={312}
              className="h-16 w-auto"
            />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-inverse/75">
              Beleza, escolha e confiança. As melhores marcas de beleza e
              autocuidado, selecionadas com carinho.
            </p>

            <ul className="mt-6 space-y-3 text-sm">
              {whatsapp && (
                <li>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-3 text-ink-inverse/85 transition-colors hover:text-brand-accent"
                  >
                    <Icon name="whatsapp" size={18} className="text-brand-accent" />
                    Atendimento pelo WhatsApp
                  </a>
                </li>
              )}
              {SUPPORT_EMAIL && (
                <li>
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="inline-flex min-h-11 items-center gap-3 text-ink-inverse/85 transition-colors hover:text-brand-accent"
                  >
                    <Icon name="mail" size={18} className="text-brand-accent" />
                    {SUPPORT_EMAIL}
                  </a>
                </li>
              )}
            </ul>

            <ul className="mt-4 flex items-center gap-1">
              {INSTAGRAM_HANDLE && (
                <li>
                  <a
                    href={`https://instagram.com/${INSTAGRAM_HANDLE}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex size-11 items-center justify-center rounded-sm transition-colors hover:bg-ink-inverse/10"
                  >
                    <Icon name="instagram" size={20} title="Instagram da Cidinha" />
                  </a>
                </li>
              )}
              {whatsapp && (
                <li>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex size-11 items-center justify-center rounded-sm transition-colors hover:bg-ink-inverse/10"
                  >
                    <Icon name="whatsapp" size={20} title="WhatsApp da Cidinha" />
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Navegação */}
          <nav aria-label="Rodapé">
            <div className="grid gap-8 sm:grid-cols-3">
              {NAV_COLUMNS.map((column) => (
                <div key={column.title}>
                  <h2 className="text-eyebrow text-brand-accent">
                    {column.title}
                  </h2>
                  <ul className="mt-4 space-y-1">
                    {column.links.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="flex min-h-9 items-center text-sm text-ink-inverse/80 transition-colors hover:text-ink-inverse"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
        </div>

        {/* Pagamento e segurança */}
        <div className="mt-12 grid gap-6 border-t border-ink-inverse/15 pt-8 sm:grid-cols-2">
          <div>
            <h2 className="text-eyebrow text-brand-accent">Formas de pagamento</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {PAYMENT_METHODS.map((method) => (
                <li
                  key={method}
                  className="rounded-xs border border-ink-inverse/20 px-3 py-1.5 text-xs text-ink-inverse/85"
                >
                  {method}
                </li>
              ))}
            </ul>
          </div>

          <div className="sm:text-right">
            <h2 className="text-eyebrow text-brand-accent">Compra segura</h2>
            <p className="mt-3 inline-flex items-center gap-2.5 text-sm text-ink-inverse/85">
              <Icon name="shield" size={18} className="text-brand-accent" />
              Ambiente protegido e dados criptografados
            </p>
          </div>
        </div>
      </div>

      {/* Assinatura legal */}
      <div className="border-t border-ink-inverse/15">
        <div className="container-brand flex flex-col gap-2 py-6 text-xs text-ink-inverse/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Cidinha Multimarcas. Todos os direitos reservados.</p>
          <p>Beleza · Escolha · Confiança</p>
        </div>
      </div>
    </footer>
  );
}
