import type { Metadata } from "next";
import { InstitutionalShell } from "@/components/institucional/PageShell";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description:
    "Como a Cidinha Multimarcas coleta, usa e protege os seus dados pessoais.",
  alternates: { canonical: "/privacidade" },
};

export default function PrivacidadePage() {
  return (
    <InstitutionalShell
      eyebrow="Seus dados"
      title="Política de privacidade"
      breadcrumbLabel="Política de privacidade"
      notice="Este texto é provisório e ainda precisa de validação jurídica antes da loja entrar no ar. Ele descreve a intenção da Cidinha, não um documento legal definitivo."
    >
      <h2>Que dados coletamos</h2>
      <p>
        Coletamos apenas o necessário para concluir a sua compra e falar com
        você: nome, e-mail, telefone, CPF e endereço de entrega. Dados de
        pagamento são processados diretamente pelo provedor de pagamento e{" "}
        <strong>não passam pelos nossos servidores</strong>.
      </p>

      <h2>Para que usamos</h2>
      <ul>
        <li>Processar e entregar o seu pedido</li>
        <li>Enviar confirmação de compra e código de rastreio</li>
        <li>Responder ao seu contato quando você nos procura</li>
        <li>Cumprir obrigações fiscais e legais</li>
      </ul>

      <h2>Com quem compartilhamos</h2>
      <p>
        Somente com quem é necessário para o pedido chegar: transportadora,
        provedor de pagamento e serviço de e-mail. Não vendemos nem cedemos
        seus dados para terceiros com finalidade comercial.
      </p>

      <h2>Seus direitos (LGPD)</h2>
      <p>
        Você pode solicitar acesso, correção ou exclusão dos seus dados a
        qualquer momento, além da portabilidade e da revogação de
        consentimento.
      </p>
      <p>
        Para exercer qualquer um deles, <a href="/contato">fale conosco</a>.
        Respondemos em até <strong>15 dias</strong>, que é o prazo do artigo 19
        da LGPD. Diga qual direito você quer exercer e o e-mail que usou nas
        compras, para conseguirmos localizar seus dados.
      </p>

      <h2>Cookies</h2>
      <p>
        Usamos armazenamento essencial no seu navegador para manter o carrinho
        e os favoritos funcionando. Isso não identifica você e não é
        compartilhado com ninguém.
      </p>
      <p>
        Cookies de análise só são carregados <strong>depois</strong> de você
        aceitar, num aviso que aparece na parte de baixo da tela. Enquanto você
        não decide, nenhum script de terceiro é baixado. Recusar não muda nada
        no seu acesso à loja, e você pode mudar de ideia limpando os dados do
        site no seu navegador.
      </p>
    </InstitutionalShell>
  );
}
