import type { Metadata } from "next";
import { InstitutionalShell } from "@/components/institucional/PageShell";
import { jsonLdScript } from "@/lib/json-ld";

export const metadata: Metadata = {
  title: "Perguntas frequentes",
  description:
    "Dúvidas comuns sobre pedidos, pagamento, entrega e trocas na Cidinha Multimarcas.",
  alternates: { canonical: "/faq" },
};

const PERGUNTAS = [
  {
    q: "Os produtos são originais?",
    a: "Sim. Compramos apenas de distribuidores oficiais das marcas. Cosmético falsificado é risco para a sua pele, não só prejuízo — por isso não abrimos mão disso.",
  },
  {
    q: "Quais formas de pagamento vocês aceitam?",
    a: "Pix, boleto e cartão de crédito, com parcelamento em até 6x sem juros. O Pix costuma ser confirmado na hora.",
  },
  {
    q: "Quando o frete é grátis?",
    a: "Em pedidos acima de R$199 para todo o Brasil. Abaixo disso, o valor aparece no carrinho depois que você informa o CEP.",
  },
  {
    q: "Em quanto tempo meu pedido chega?",
    a: "Postamos em até 2 dias úteis após a confirmação do pagamento. O prazo de transporte depende da região e aparece no checkout antes de você finalizar.",
  },
  {
    q: "Posso trocar um produto que já abri?",
    a: "Produtos de higiene e cosméticos com lacre rompido não podem ser trocados por razões sanitárias, exceto em caso de defeito de fabricação.",
  },
  {
    q: "Não sei qual produto escolher. Vocês ajudam?",
    a: "Ajudamos, e gostamos disso. Chame no WhatsApp contando o seu tipo de pele, cabelo ou o que você procura — indicamos o que faz sentido, mesmo que seja o mais barato.",
  },
];

export default function FaqPage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PERGUNTAS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(faqJsonLd) }}
      />
      <InstitutionalShell
        eyebrow="Tire suas dúvidas"
        title="Perguntas frequentes"
        breadcrumbLabel="Perguntas frequentes"
      >
        {PERGUNTAS.map((item) => (
          <section key={item.q}>
            <h2>{item.q}</h2>
            <p>{item.a}</p>
          </section>
        ))}
      </InstitutionalShell>
    </>
  );
}
