import { Icon } from "@/components/ui/Icon";
import { ProductCard } from "./ProductCard";
import type { ProductListItem } from "@/modules/catalog/types";

/**
 * Grade de produtos.
 *
 * Mobile começa em 2 colunas (não 1): em vitrine de beleza o cliente compara
 * produtos, e uma coluna única obrigaria rolagem excessiva.
 * Inclui estado vazio — requisito de UX (não entregar apenas telas felizes).
 */
export function ProductGrid({
  products,
  priorityCount = 0,
}: {
  products: ProductListItem[];
  /** Quantos cards carregam a imagem com prioridade (acima da dobra). */
  priorityCount?: number;
}) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-lg border border-dashed border-border bg-surface-raised px-6 py-16 text-center">
        <Icon name="bag" size={36} className="text-brand-secondary" />
        <p className="mt-4 font-display text-xl text-brand-primary">
          Nenhum produto por aqui ainda
        </p>
        <p className="mt-2 max-w-sm text-sm text-ink-muted">
          Estamos preparando uma nova seleção com muito carinho. Volte em breve
          para conferir as novidades.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => (
        <li key={product.id} className="flex">
          <ProductCard product={product} priority={index < priorityCount} />
        </li>
      ))}
    </ul>
  );
}
