import type { CatalogRepository } from "./contract";
import { criarSeedRepository } from "./seed-repository";
import { criarPrismaRepository } from "./prisma-repository";

export type { CatalogRepository } from "./contract";

/**
 * Escolhe a origem dos dados pela presença de DATABASE_URL.
 *
 * O seed é o PADRÃO, não o caso degradado: enquanto a loja não tiver banco
 * provisionado, a vitrine precisa funcionar por completo (ADR-011). Quando a
 * string de conexão do Neon existir, basta defini-la — nenhuma linha de página
 * muda, porque as páginas consomem `data.ts`, que consome este seletor.
 *
 * As duas implementações são julgadas pela MESMA suíte (`contract-suite.ts`),
 * então trocar de origem não deve mudar o que a vitrine mostra.
 */
export function obterRepositorio(): CatalogRepository {
  return process.env.DATABASE_URL
    ? criarPrismaRepository()
    : criarSeedRepository();
}
