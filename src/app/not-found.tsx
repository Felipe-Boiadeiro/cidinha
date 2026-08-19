import Image from "next/image";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

/**
 * Página 404.
 *
 * Fica na raiz de `app/`, fora do route group `(loja)`, porque o Next só
 * aplica o layout do grupo a rotas conhecidas — uma URL inexistente não
 * pertence a grupo nenhum. Por isso a moldura é montada manualmente aqui:
 * é a única duplicação aceitável, e sem ela o 404 apareceria sem cabeçalho
 * nem rodapé, deixando o visitante sem saída.
 */
export default function NotFound() {
  return (
    <>
      <AnnouncementBar />
      <Header />

      <main id="conteudo" className="flex-1">
        <section className="container-brand flex flex-col items-center py-20 text-center lg:py-28">
          <Image
            src="/brand/simbolo.png"
            alt=""
            width={320}
            height={312}
            className="h-20 w-auto opacity-90"
          />

          <p className="mt-8 flex items-center gap-2.5 text-brand-secondary-text">
            <Icon name="sparkle" size={11} className="text-brand-accent" />
            <span className="text-eyebrow">Página não encontrada</span>
          </p>

          <h1 className="mt-4 max-w-2xl text-3xl sm:text-4xl">
            Essa página saiu de{" "}
            <em className="font-normal italic">circulação</em>
          </h1>

          <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
            O link pode ter mudado de lugar ou o produto pode ter saído do
            catálogo. Que tal continuar de onde a gente sabe que tem coisa
            boa?
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button href="/catalogo" size="lg">
              Ver o catálogo
              <Icon name="arrow-right" size={18} />
            </Button>
            <Button href="/" variant="outline" size="lg">
              Voltar para o início
            </Button>
          </div>

          <p className="mt-10 text-xs text-ink-muted">
            Procurando algo específico?{" "}
            <a
              href="/busca"
              className="text-brand-primary underline decoration-brand-accent underline-offset-4"
            >
              Use a busca
            </a>{" "}
            ou fale com a gente no WhatsApp.
          </p>
        </section>
      </main>

      <Footer />
    </>
  );
}
