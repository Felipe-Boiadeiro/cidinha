import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGrid } from "@/components/home/ProductGrid";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { getAllProducts } from "@/modules/catalog/data";
import { applyCatalogQuery } from "@/modules/catalog/query";
import { whatsappUrl } from "@/lib/contato";

export const metadata: Metadata = {
  title: "Presentes",
  description:
    "Sugestões de presente de beleza por faixa de preço, escolhidas pela curadoria da Cidinha Multimarcas.",
  alternates: { canonical: "/presentes" },
};

/**
 * Presentes não é uma categoria do catálogo — é um recorte por faixa de
 * preço, que é como as pessoas de fato escolhem presente ("tenho até R$100").
 * Por isso reutiliza applyCatalogQuery em vez de filtrar por categoria.
 */
const FAIXAS = [
  {
    id: "ate-100",
    title: "Até R$100",
    description: "Para o amigo secreto ou aquele mimo de última hora.",
    max: 100,
  },
  {
    id: "100-250",
    title: "De R$100 a R$250",
    description: "O presente que mostra que você pensou com carinho.",
    min: 100,
    max: 250,
  },
  {
    id: "acima-250",
    title: "Acima de R$250",
    description: "Para as datas que merecem algo memorável.",
    min: 250,
  },
];

export default async function PresentesPage() {
  const all = await getAllProducts();
  const whatsapp = whatsappUrl("Olá! Preciso de ajuda para escolher um presente.");

  return (
    <div className="container-brand py-8 lg:py-12">
      <Breadcrumb items={[{ label: "Início", href: "/" }, { label: "Presentes" }]} />

      <div className="mt-6">
        <SectionHeading
          as="h1"
          eyebrow="Para presentear"
          title="Presentes por faixa de preço"
          description="Separamos por quanto você quer investir — do mimo simples ao presente de data especial."
        />
      </div>

      <div className="mt-12 space-y-16">
        {FAIXAS.map((faixa) => {
          const { items } = applyCatalogQuery(all, {
            filters: { minPrice: faixa.min, maxPrice: faixa.max, onlyInStock: true },
            // Era "melhor avaliados"; sem avaliação isso virava ordem de
            // inserção fingindo ser curadoria. `relevancia` é a ordem curada
            // do catálogo — honesta sobre o que de fato é.
            sort: "relevancia",
            perPage: 4,
          });
          if (items.length === 0) return null;

          return (
            <section key={faixa.id} aria-labelledby={`faixa-${faixa.id}`}>
              <SectionHeading
                id={`faixa-${faixa.id}`}
                title={faixa.title}
                description={faixa.description}
                action={{
                  label: "Ver mais",
                  href: `/catalogo?preco=${faixa.id === "ate-100" ? "ate-100" : faixa.id === "100-250" ? "100-200" : "acima-350"}`,
                }}
              />
              <div className="mt-8">
                <ProductGrid products={items} />
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-16 rounded-lg border border-border bg-surface-raised p-8 text-center">
        <Icon name="sparkle" size={20} className="mx-auto text-brand-accent" />
        <h2 className="mt-3 font-display text-2xl text-brand-primary">
          Não sabe o que escolher?
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
          Conta pra gente para quem é e a gente ajuda a montar o presente
          certo — sem empurrar o que não faz sentido.
        </p>
        {whatsapp ? (
          <Button href={whatsapp} variant="outline-accent" size="lg" className="mt-6">
            <Icon name="whatsapp" size={18} className="text-brand-accent" />
            Pedir ajuda no WhatsApp
          </Button>
        ) : (
          <Button href="/contato" variant="outline-accent" size="lg" className="mt-6">
            Pedir ajuda
          </Button>
        )}
      </div>
    </div>
  );
}
