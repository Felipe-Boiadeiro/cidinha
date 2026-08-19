import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * Cartão de métrica do dashboard.
 *
 * `tom="alerta"` destaca números que pedem ação (estoque parado), sem usar
 * só a cor para comunicar — o rótulo continua dizendo o que é (WCAG 1.4.1).
 */
export function StatCard({
  label,
  value,
  hint,
  icon,
  tom = "neutro",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: IconName;
  tom?: "neutro" | "alerta";
}) {
  return (
    <div
      className={cn(
        "rounded-lg border bg-surface-raised p-5",
        tom === "alerta" ? "border-error-700/30" : "border-border",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-eyebrow text-ink-muted">{label}</p>
        <Icon
          name={icon}
          size={18}
          className={tom === "alerta" ? "text-error-700" : "text-brand-tertiary"}
        />
      </div>
      <p
        className={cn(
          "mt-3 font-display text-3xl",
          tom === "alerta" ? "text-error-700" : "text-brand-primary",
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}
