import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

/**
 * Conteúdo da página 404.
 *
 * Existe como componente porque há DUAS fronteiras de "não encontrado":
 * uma dentro do grupo `(loja)`, que atende `notFound()` chamado pelas rotas
 * de produto/categoria/marca, e outra na raiz, para URLs que não casam com
 * rota nenhuma. Sem a fronteira do grupo, o `error.tsx` da loja captura o
 * `notFound()` antes dela e a resposta vira 200 — foi exatamente o que os
 * testes pegaram.
 */
export function NotFoundContent() {
  return (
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
        Essa página saiu de <em className="font-normal not-italic">circulação</em>
      </h1>

      <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
        O link pode ter mudado de lugar ou o produto pode ter saído do
        catálogo. Que tal continuar de onde a gente sabe que tem coisa boa?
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
  );
}
