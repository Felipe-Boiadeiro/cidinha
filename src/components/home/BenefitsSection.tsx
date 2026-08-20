import { Icon, type IconName } from "@/components/ui/Icon";
import { benefits } from "@/modules/catalog/data";

/**
 * Barra de confiança — 3 benefícios.
 *
 * Eram 4 até "Frete grátis acima de R$199" sair: a loja não oferece frete
 * grátis. Com 3 itens, o mobile passa a uma coluna só em vez de manter uma
 * grade de 2 com um item órfão embaixo.
 *
 * Na referência este bloco é um card claro que se sobrepõe à base do hero,
 * criando profundidade. Mantemos esse princípio em telas grandes; em mobile
 * ele vira uma grade de 2 colunas sem sobreposição, porque a sobreposição
 * comeria a imagem do hero na vertical.
 */
export function BenefitsSection() {
  return (
    <section aria-label="Vantagens da loja" className="bg-surface">
      <div className="container-brand">
        {/* relative z-10: o hero é posicionado, então sem contexto de empilhamento
            próprio este card ficaria por baixo dele ao sobrepor em desktop. */}
        <ul className="relative z-10 grid gap-x-4 gap-y-6 rounded-lg bg-surface-raised px-5 py-7 shadow-card sm:grid-cols-3 sm:gap-x-8 lg:-mt-12 lg:px-10 lg:py-8">
          {benefits.map((benefit, index) => (
            <li
              key={benefit.title}
              className={
                index > 0
                  ? "lg:border-l lg:border-border lg:pl-8"
                  : undefined
              }
            >
              <div className="flex items-center gap-3.5">
                <Icon
                  name={benefit.iconKey as IconName}
                  size={30}
                  className="shrink-0 text-brand-tertiary"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink sm:text-sm">
                    {benefit.title}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted sm:text-sm">
                    {benefit.description}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
