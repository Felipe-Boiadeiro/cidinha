import type { Metadata } from "next";
import { ComingSoon } from "@/components/institucional/ComingSoon";

export const metadata: Metadata = {
  title: "Minha conta",
  robots: { index: false, follow: true },
};

export default function ContaPage() {
  return (
    <ComingSoon
      title="A área do cliente vem logo ali"
      description="Login, histórico de pedidos e endereços salvos chegam junto com o cadastro. Por enquanto, seus favoritos ficam guardados neste navegador e a gente acompanha seu pedido pelo WhatsApp."
      phase="Fase 2"
    />
  );
}
