import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon } from "@/components/ui/Icon";

/**
 * Casca das páginas institucionais.
 *
 * Largura de leitura limitada a ~65ch: linha longa demais faz o olho perder
 * a próxima linha. Este é o único lugar do site com prosa contínua, então a
 * regra tipográfica vale aqui e não na vitrine.
 */
export function InstitutionalShell({
  eyebrow,
  title,
  description,
  breadcrumbLabel,
  notice,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbLabel: string;
  /** Aviso destacado no topo (ex.: texto provisório a validar). */
  notice?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-brand py-8 lg:py-12">
      <Breadcrumb
        items={[{ label: "Início", href: "/" }, { label: breadcrumbLabel }]}
      />

      <div className="mt-6">
        <SectionHeading
          as="h1"
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
      </div>

      {notice && (
        <p className="mt-8 flex max-w-[65ch] items-start gap-3 rounded-lg border border-brand-accent/50 bg-surface-raised px-5 py-4 text-sm leading-relaxed text-ink-muted">
          <Icon name="seal" size={18} className="mt-0.5 shrink-0 text-brand-accent" />
          <span>{notice}</span>
        </p>
      )}

      <div className="prose-cidinha mt-10 max-w-[65ch]">{children}</div>
    </div>
  );
}
