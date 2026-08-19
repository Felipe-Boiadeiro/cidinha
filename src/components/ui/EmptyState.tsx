import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";

/**
 * Estado vazio reutilizável.
 *
 * Nunca é só "nada encontrado": diz o que aconteceu, o que a pessoa pode
 * fazer a seguir e oferece uma saída concreta. Estado vazio bem resolvido é
 * requisito de UX do projeto, não enfeite.
 */
export function EmptyState({
  icon = "bag",
  title,
  description,
  action,
}: {
  icon?: IconName;
  title: string;
  description: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-dashed border-border bg-surface-raised px-6 py-16 text-center">
      <Icon name={icon} size={36} className="text-brand-secondary" />
      <p className="mt-4 font-display text-xl text-brand-primary">{title}</p>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">
        {description}
      </p>
      {action && (
        <Button href={action.href} variant="outline" size="md" className="mt-6">
          {action.label}
          <Icon name="arrow-right" size={16} />
        </Button>
      )}
    </div>
  );
}
