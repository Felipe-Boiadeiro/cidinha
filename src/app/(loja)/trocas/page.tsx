import type { Metadata } from "next";
import { InstitutionalShell } from "@/components/institucional/PageShell";

export const metadata: Metadata = {
  title: "Trocas e devoluções",
  description:
    "Política de trocas e devoluções da Cidinha Multimarcas, incluindo o direito de arrependimento.",
  alternates: { canonical: "/trocas" },
};

export default function TrocasPage() {
  return (
    <InstitutionalShell
      eyebrow="Se não der certo"
      title="Trocas e devoluções"
      breadcrumbLabel="Trocas e devoluções"
      notice="Este texto é provisório e ainda precisa de validação jurídica antes da loja entrar no ar. Ele descreve a intenção da Cidinha, não um documento legal definitivo."
    >
      <h2>Direito de arrependimento</h2>
      <p>
        Compras feitas pela internet podem ser devolvidas em até{" "}
        <strong>7 dias corridos</strong> a partir do recebimento, conforme o
        Código de Defesa do Consumidor. Nesse caso, o produto precisa estar sem
        uso e com o lacre intacto.
      </p>

      <h2>Produto com defeito ou avaria</h2>
      <p>
        Se o produto chegar danificado ou com defeito de fabricação, fale com a
        gente em até 7 dias. Cuidamos da troca sem custo de frete para você.
      </p>

      <h2>Produtos de higiene pessoal e cosméticos</h2>
      <p>
        Por razões sanitárias, produtos abertos ou com lacre rompido não podem
        ser trocados, exceto em caso de defeito. É por isso que preferimos
        ajudar você a escolher certo antes da compra — chame no WhatsApp se
        tiver dúvida.
      </p>

      <h2>Como solicitar</h2>
      <ul>
        <li>Entre em contato pelo WhatsApp ou e-mail com o número do pedido</li>
        <li>Descreva o motivo e, se for defeito, envie fotos</li>
        <li>Combinamos a coleta ou o envio, conforme o caso</li>
        <li>O reembolso acontece pelo mesmo meio de pagamento usado</li>
      </ul>
    </InstitutionalShell>
  );
}
