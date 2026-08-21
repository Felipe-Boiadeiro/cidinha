import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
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
  titleAs,
}: {
  products: ProductListItem[];
  /** Quantos cards carregam a imagem com prioridade (acima da dobra). */
  priorityCount?: number;
  /** Repassado ao card: `h2` quando a grade é o conteúdo principal da página. */
  titleAs?: "h2" | "h3";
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

  /**
   * Com poucos produtos, a grade encolhe em LARGURA — não estica os cards.
   *
   * "Você também pode gostar" costuma trazer 2 itens (categorias pequenas).
   * Numa grade fixa de 4 colunas eles ficavam espremidos à esquerda com metade
   * da largura vazia. Deixar os 2 cards ocuparem meia tela cada resolvia o
   * vazio e criava coisa pior: card de produto com 662px de largura e imagem
   * de 662px de altura, fora de escala com todo o resto do site.
   *
   * Limitar a largura da lista mantém o card no tamanho de sempre e centra o
   * conjunto, que lê como seleção curta em vez de conteúdo que falhou.
   *
   * As classes são escritas por extenso porque o Tailwind varre o código em
   * busca de nomes literais: classe montada por interpolação não chega ao CSS.
   */
  const ajuste =
    products.length === 1
      ? "grid-cols-1 max-w-xs"
      : products.length === 2
        ? "grid-cols-2 max-w-2xl"
        : products.length === 3
          ? "grid-cols-2 lg:grid-cols-3 max-w-4xl"
          : "grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

  return (
    <ul
      className={cn(
        "grid gap-4 sm:gap-5",
        ajuste,
      )}
    >
      {products.map((product, index) => (
        <li key={product.id} className="flex">
          <ProductCard
            product={product}
            priority={index < priorityCount}
            titleAs={titleAs}
          />
        </li>
      ))}
    </ul>
  );
}
