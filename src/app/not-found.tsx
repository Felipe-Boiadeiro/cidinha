import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { NotFoundContent } from "@/components/institucional/NotFoundContent";

/**
 * "Não encontrado" da raiz.
 *
 * Vale para URLs que não casam com rota nenhuma — e essas não pertencem a
 * grupo algum, então o Next não aplica o layout de `(loja)`. Por isso a
 * moldura é montada aqui: sem ela, a página de erro apareceria sem cabeçalho
 * nem rodapé, deixando o visitante sem saída.
 */
export default function NotFound() {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main id="conteudo" className="flex-1">
        <NotFoundContent />
      </main>
      <Footer />
    </>
  );
}
