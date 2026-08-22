import Image from "next/image";
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import { autenticacaoConfigurada, temSessaoValida } from "@/lib/admin-guard";
import { sair } from "@/app/admin/entrar/actions";

/**
 * Casca do painel administrativo.
 *
 * Fora do route group da loja: o admin é uma ferramenta de trabalho, não uma
 * vitrine, então prioriza densidade de informação sobre respiro editorial.
 * O ADR-010 permite essa divergência visual — o que não pode divergir são os
 * princípios técnicos (acessibilidade, responsividade, tokens).
 *
 * O AVISO DO TOPO TEM DUAS VERSÕES, e a escolha entre elas não é estética.
 *
 * Sem `ADMIN_PASSWORD`, o aviso vermelho de rota aberta continua — porque
 * continua verdadeiro: qualquer pessoa com o endereço entra.
 *
 * Com a senha configurada, aquele texto passaria a MENTIR, e um aviso falso é
 * pior que nenhum: treina quem opera a ignorar o que está escrito em vermelho.
 * No lugar dele entra o que é verdade agora — há senha, mas ela é única e não
 * distingue quem entrou. Perfis de acesso continuam dependendo do Auth.js.
 */

const NAV = [
  { label: "Visão geral", href: "/admin", icon: "seal" as IconName },
  { label: "Produtos", href: "/admin/produtos", icon: "bag" as IconName },
  { label: "Estoque", href: "/admin/estoque", icon: "package" as IconName },
  { label: "Categorias", href: "/admin/categorias", icon: "kit" as IconName },
  { label: "Marcas", href: "/admin/marcas", icon: "sparkle" as IconName },
  { label: "Avaliações", href: "/admin/avaliacoes", icon: "star" as IconName },
];

export async function AdminShell({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  const protegido = autenticacaoConfigurada();
  const comSessao = protegido && (await temSessaoValida());

  return (
    <div className="flex min-h-screen flex-col bg-surface lg:flex-row">
      {/* Navegação */}
      <aside className="border-b border-border bg-surface-raised lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3 px-5 py-4 lg:py-6">
          <Image
            src="/brand/simbolo.png"
            alt=""
            width={320}
            height={312}
            className="h-8 w-auto"
          />
          <div>
            <p className="font-display text-lg leading-none text-brand-primary">
              Cidinha
            </p>
            <p className="text-[0.625rem] uppercase tracking-[0.16em] text-ink-muted">
              Painel
            </p>
          </div>
        </div>

        <nav aria-label="Navegação do painel" className="px-3 pb-4">
          <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {NAV.map((item) => (
              <li key={item.href} className="shrink-0 lg:shrink">
                <Link
                  href={item.href}
                  className="flex min-h-11 items-center gap-2.5 whitespace-nowrap rounded-sm px-3 text-sm text-ink transition-colors hover:bg-surface-sunken hover:text-brand-primary"
                >
                  <Icon name={item.icon} size={17} className="text-brand-tertiary" />
                  {item.label}
                </Link>
              </li>
            ))}

            {/* Volta para a loja: no mobile entra na própria lista rolável,
                porque o rodapé da barra lateral não existe nesse layout — sem
                isto, quem abre o painel no celular fica sem saída. */}
            <li className="shrink-0 lg:hidden">
              <Link
                href="/"
                className="flex min-h-11 items-center gap-2.5 whitespace-nowrap rounded-sm px-3 text-sm text-ink-muted transition-colors hover:bg-surface-sunken hover:text-brand-primary"
              >
                <Icon name="arrow-right" size={15} className="rotate-180" />
                Voltar para a loja
              </Link>
            </li>
          </ul>
        </nav>

        <div className="hidden border-t border-border px-5 py-4 lg:block">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2 text-xs text-ink-muted transition-colors hover:text-brand-primary"
          >
            <Icon name="arrow-right" size={14} className="rotate-180" />
            Voltar para a loja
          </Link>
        </div>
      </aside>

      {/* Conteúdo */}
      <div className="min-w-0 flex-1">
        {protegido ? (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-brand-accent/50 bg-surface-raised px-5 py-3 lg:px-8">
            <p className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-muted">
              <Icon
                name="shield"
                size={16}
                className="mt-0.5 shrink-0 text-brand-accent"
              />
              <span>
                <strong className="font-semibold text-ink">
                  Senha única, sem perfis de acesso.
                </strong>{" "}
                Todo mundo que tem a senha pode tudo, e o painel não registra
                quem fez o quê. Perfis separados dependem do Auth.js, na Fase 2.
              </span>
            </p>

            {comSessao && (
              <form action={sair}>
                <button
                  type="submit"
                  className="min-h-11 shrink-0 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
                >
                  Sair
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="border-b border-error-700/30 bg-error-50 px-5 py-3 lg:px-8">
            <p className="flex items-start gap-2.5 text-xs leading-relaxed text-error-700">
              <Icon name="shield" size={16} className="mt-0.5 shrink-0" />
              <span>
                <strong className="font-semibold">Rota sem proteção.</strong>{" "}
                Este ambiente não tem <code>ADMIN_PASSWORD</code> configurada,
                então qualquer pessoa com o endereço acessa esta página. O
                painel está em somente leitura — não use com dados reais.
              </span>
            </p>
          </div>
        )}

        <main className="px-5 py-8 lg:px-8 lg:py-10">
          <header className="mb-8">
            <h1 className="text-2xl sm:text-3xl">{title}</h1>
            {description && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
                {description}
              </p>
            )}
          </header>

          {children}
        </main>
      </div>
    </div>
  );
}
