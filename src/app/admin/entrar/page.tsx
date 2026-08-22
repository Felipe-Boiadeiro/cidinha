import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { FormularioDeEntrada } from "@/components/admin/FormularioDeEntrada";
import { autenticacaoConfigurada, temSessaoValida } from "@/lib/admin-guard";

export const metadata = { title: "Entrar" };

/**
 * Tela de entrada do painel.
 *
 * Fora do `AdminShell` de propósito: a casca traz a navegação inteira do
 * painel, e oferecer atalho para Produtos e Estoque a quem ainda não entrou
 * seria mostrar as portas antes de conferir a chave.
 */
export default async function AdminEntrar() {
  // Quem já tem sessão não precisa ver formulário de login.
  if (await temSessaoValida()) redirect("/admin");

  const configurada = autenticacaoConfigurada();

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-5 py-12">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/brand/simbolo.png"
            alt=""
            width={320}
            height={312}
            className="h-12 w-auto"
          />
          <h1 className="mt-4 text-2xl">Painel da Cidinha</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Área de administração da loja.
          </p>
        </div>

        {configurada ? (
          <FormularioDeEntrada />
        ) : (
          /*
           * Ambiente sem senha configurada. Mostrar um campo de senha aqui
           * seria pedir algo que nada valida — a pessoa digitaria, seria
           * recusada, e não teria como descobrir por quê.
           */
          <p className="mt-8 flex items-start gap-3 rounded-lg border border-brand-accent/50 bg-surface-raised px-5 py-4 text-sm leading-relaxed text-ink-muted">
            <Icon
              name="seal"
              size={18}
              className="mt-0.5 shrink-0 text-brand-accent"
            />
            <span>
              <strong className="font-semibold text-ink">
                Este ambiente não tem senha configurada.
              </strong>{" "}
              O painel segue aberto em modo somente leitura, como antes. Para
              habilitar a edição, defina <code>ADMIN_PASSWORD</code> e{" "}
              <code>ADMIN_SESSION_SECRET</code> no ambiente.
            </span>
          </p>
        )}

        <Link
          href="/"
          className="mt-8 flex min-h-11 items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
        >
          <Icon name="arrow-right" size={14} className="rotate-180" />
          Voltar para a loja
        </Link>
      </div>
    </main>
  );
}
