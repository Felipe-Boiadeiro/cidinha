import type { Metadata } from "next";
import { InstitutionalShell } from "@/components/institucional/PageShell";

export const metadata: Metadata = {
  title: "Sobre nós",
  description:
    "A Cidinha Multimarcas reúne marcas de beleza e autocuidado com curadoria própria, atendimento próximo e produtos originais.",
  alternates: { canonical: "/sobre" },
};

export default function SobrePage() {
  return (
    <InstitutionalShell
      eyebrow="Sua curadoria de beleza"
      title="Sobre a Cidinha"
      description="Beleza, escolha e confiança — não como slogan, mas como método."
      breadcrumbLabel="Sobre nós"
    >
      <p>
        A Cidinha nasceu de um jeito simples de entender beleza: produto bom é
        aquele que faz sentido para <strong>você</strong>. Não o mais caro, nem
        o mais falado — o que combina com a sua pele, a sua rotina e o seu
        momento.
      </p>

      <h2>Por que multimarcas</h2>
      <p>
        Nenhuma marca sozinha acerta em tudo. Uma tem o melhor hidratante
        corporal, outra domina perfumaria, outra resolve cabelo cacheado como
        ninguém. Trabalhar com várias marcas nos deixa livres para indicar o
        que realmente funciona, em vez de empurrar o que temos em estoque.
      </p>

      <h2>Como escolhemos cada produto</h2>
      <p>
        Antes de entrar na loja, todo item passa por três perguntas:
      </p>
      <ul>
        <li>
          <strong>É original?</strong> Compramos apenas de distribuidores
          oficiais. Cosmético falsificado não é só desperdício de dinheiro —
          é risco para a sua pele.
        </li>
        <li>
          <strong>Entrega o que promete?</strong> Testamos e ouvimos quem já
          usou antes de recomendar.
        </li>
        <li>
          <strong>Vale o preço?</strong> Nem todo produto caro é bom, nem todo
          barato é ruim. O que importa é a relação entre o que custa e o que
          resolve.
        </li>
      </ul>

      <h2>Atendimento de gente</h2>
      <p>
        Ficou em dúvida entre duas opções? Chame a gente no WhatsApp. Você vai
        falar com alguém que conhece os produtos e que prefere perder uma venda
        a te vender a coisa errada.
      </p>

      <h2>Compra segura</h2>
      <p>
        Enviamos para todo o Brasil, com frete grátis acima de R$199. Seus
        dados trafegam criptografados e não são compartilhados com terceiros
        além do necessário para entregar o seu pedido.
      </p>
    </InstitutionalShell>
  );
}
