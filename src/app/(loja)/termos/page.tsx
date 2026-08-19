import type { Metadata } from "next";
import { InstitutionalShell } from "@/components/institucional/PageShell";

export const metadata: Metadata = {
  title: "Termos de uso",
  description:
    "Condições de uso do site e de compra na Cidinha Multimarcas.",
  alternates: { canonical: "/termos" },
};

export default function TermosPage() {
  return (
    <InstitutionalShell
      eyebrow="Regras do jogo"
      title="Termos de uso"
      breadcrumbLabel="Termos de uso"
      notice="Este texto é provisório e ainda precisa de validação jurídica antes da loja entrar no ar. Ele descreve a intenção da Cidinha, não um documento legal definitivo."
    >
      <h2>Sobre estes termos</h2>
      <p>
        Ao navegar e comprar neste site, você concorda com as condições
        descritas aqui. Se não concordar com algum ponto, entre em contato
        antes de finalizar a compra.
      </p>

      <h2>Produtos, preços e disponibilidade</h2>
      <p>
        Preços e disponibilidade podem mudar sem aviso prévio. O valor que vale
        é o exibido no momento em que você finaliza o pedido. Imagens são
        ilustrativas e podem ter pequenas variações em relação à embalagem
        recebida.
      </p>

      <h2>Pedidos</h2>
      <p>
        Podemos cancelar um pedido em caso de erro evidente de preço, falta de
        estoque ou suspeita de fraude. Nessas situações, o valor pago é
        devolvido integralmente.
      </p>

      <h2>Uso do site</h2>
      <p>
        O conteúdo do site — textos, imagens e identidade visual — pertence à
        Cidinha Multimarcas ou às marcas parceiras, e não pode ser reproduzido
        sem autorização.
      </p>

      <h2>Foro</h2>
      <p>
        Estes termos são regidos pela legislação brasileira, incluindo o Código
        de Defesa do Consumidor.
      </p>
    </InstitutionalShell>
  );
}
