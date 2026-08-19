import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

/**
 * Layout de toda a loja.
 *
 * A moldura (barra promocional, cabeçalho, rodapé) vive aqui, não em cada
 * página — com ~20 rotas, repeti-la seria duplicação pura, e o `main` com
 * `id="conteudo"` precisa existir uma vez só para o link "pular para o
 * conteúdo" do layout raiz funcionar em qualquer página.
 */
export default function LojaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
