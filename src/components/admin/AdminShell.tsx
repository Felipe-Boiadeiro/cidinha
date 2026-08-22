import Image from "next/image";
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";

/**
 * Casca do painel administrativo.
 *
 * Fora do route group da loja: o admin é uma ferramenta de trabalho, não uma
 * vitrine, então prioriza densidade de informação sobre respiro editorial.
 * O ADR-010 permite essa divergência visual — o que não pode divergir são os
 * princípios técnicos (acessibilidade, responsividade, tokens).
 *
 * O aviso de rota desprotegida é permanente e deliberado: não existe
 * autenticação ainda (Auth.js entra na Fase 2). Simular um login que não
 * valida nada seria pior que não ter login — daria falsa sensação de
 * segurança a quem opera.
 */

const NAV = [
  { label: "Visão geral", href: "/admin", icon: "seal" as IconName },
  { label: "Produtos", href: "/admin/produtos", icon: "bag" as IconName },
  { label: "Estoque", href: "/admin/estoque", icon: "package" as IconName },
  { label: "Categorias", href: "/admin/categorias", icon: "kit" as IconName },
  { label: "Marcas", href: "/admin/marcas", icon: "sparkle" as IconName },
  { label: "Avaliações", href: "/admin/avaliacoes", icon: "star" as IconName },
];

export function AdminShell({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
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
        {/* Aviso permanente — a rota não tem proteção nenhuma ainda. */}
        <div className="border-b border-error-700/30 bg-error-50 px-5 py-3 lg:px-8">
          <p className="flex items-start gap-2.5 text-xs leading-relaxed text-error-700">
            <Icon name="shield" size={16} className="mt-0.5 shrink-0" />
            <span>
              <strong className="font-semibold">Rota sem proteção.</strong>{" "}
              A autenticação com controle de acesso entra na Fase 2, junto com
              o banco de dados. Até lá, qualquer pessoa com o endereço acessa
              esta página — não use com dados reais.
            </span>
          </p>
        </div>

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
