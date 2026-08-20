import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { jsonLdScript } from "@/lib/json-ld";

/**
 * Trilha de navegação + dados estruturados `BreadcrumbList` (SDD §12).
 *
 * O último item é sempre a página atual e não vira link — vira `aria-current`,
 * para leitores de tela anunciarem onde a pessoa está.
 */

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: item.href } : {}),
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <nav aria-label="Trilha de navegação">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            return (
              <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
                {index > 0 && (
                  <Icon
                    name="chevron-right"
                    size={12}
                    className="text-brand-secondary/60"
                  />
                )}
                {isLast || !item.href ? (
                  <span aria-current="page" className="text-brand-primary">
                    {item.label}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-brand-primary"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
