import type { Metadata } from "next";
import { ComingSoon } from "@/components/institucional/ComingSoon";

export const metadata: Metadata = {
  title: "Sacola",
  robots: { index: false, follow: true },
};

export default function CarrinhoPage() {
  return (
    <ComingSoon
      title="A sacola ainda está sendo montada"
      description="O carrinho e o checkout completo — com cálculo de frete e pagamento — entram na próxima etapa. Enquanto isso, você pode fechar o pedido com a gente pelo WhatsApp, com o mesmo atendimento de sempre."
      phase="Fase 3"
    />
  );
}
