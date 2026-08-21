import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FavoritesList } from "@/components/catalog/FavoritesList";
import { getAllProducts } from "@/modules/catalog/data";

export const metadata: Metadata = {
  title: "Meus favoritos",
  robots: { index: false, follow: true },
};

export default async function FavoritosPage() {
  // A lista completa vai para o cliente e ele filtra pelos ids salvos —
  // com um catálogo deste tamanho é mais barato que ida e volta ao servidor.
  // Na Fase 2, com Favorite no banco, isto vira consulta por usuário.
  const products = await getAllProducts();

  return (
    <div className="container-brand py-8 lg:py-12">
      <Breadcrumb items={[{ label: "Início", href: "/" }, { label: "Favoritos" }]} />

      <div className="mt-6">
        <SectionHeading
          as="h1"
          eyebrow="Sua lista"
          title="Meus favoritos"
          description="Os produtos que você guardou para decidir com calma."
        />
      </div>

      <div className="mt-10">
        <FavoritesList products={products} />
      </div>
    </div>
  );
}
