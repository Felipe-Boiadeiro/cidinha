import type { Metadata } from "next";
import { InstitutionalShell } from "@/components/institucional/PageShell";

export const metadata: Metadata = {
  title: "Prazos e entrega",
  description:
    "Como funcionam o frete, os prazos e o rastreio dos pedidos da Cidinha Multimarcas.",
  alternates: { canonical: "/entrega" },
};

export default function EntregaPage() {
  return (
    <InstitutionalShell
      eyebrow="Como chega até você"
      title="Prazos e entrega"
      breadcrumbLabel="Prazos e entrega"
      notice="Este texto é provisório e ainda precisa de validação jurídica antes da loja entrar no ar. Ele descreve a intenção da Cidinha, não um documento legal definitivo."
    >
      <h2>Frete grátis</h2>
      <p>
        Pedidos acima de <strong>R$199</strong> têm frete grátis para todo o
        Brasil. Abaixo desse valor, o frete é calculado no carrinho a partir do
        seu CEP, com as opções de prazo e preço das transportadoras
        disponíveis.
      </p>

      <h2>Prazo de postagem</h2>
      <p>
        Separamos e postamos o pedido em até <strong>2 dias úteis</strong> após
        a confirmação do pagamento. Pagamentos por Pix costumam ser confirmados
        na hora; boleto pode levar até 3 dias úteis para compensar.
      </p>

      <h2>Prazo de entrega</h2>
      <p>
        O prazo depende da região e da transportadora escolhida, e aparece no
        checkout antes de você finalizar a compra. O prazo começa a contar a
        partir da postagem, não do momento do pedido.
      </p>

      <h2>Rastreio</h2>
      <p>
        Assim que o pedido é postado, enviamos o código de rastreio por e-mail.
        Você também encontra o código na área de pedidos da sua conta.
      </p>

      <h2>Endereço incorreto</h2>
      <p>
        Se o endereço estiver errado, fale com a gente o quanto antes. Depois
        de postado, alterar o destino depende da transportadora e nem sempre é
        possível.
      </p>
    </InstitutionalShell>
  );
}
