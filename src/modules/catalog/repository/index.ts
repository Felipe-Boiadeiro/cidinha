import type { CatalogRepository } from "./contract";
import type { CatalogWriteRepository } from "./write-contract";
import { criarSeedRepository } from "./seed-repository";
import { criarPrismaRepository } from "./prisma-repository";
import { criarPrismaWriteRepository } from "./prisma-write-repository";

export type { CatalogRepository } from "./contract";
export type { CatalogWriteRepository } from "./write-contract";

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

/**
 * Repositorio de ESCRITA — ou `null` quando não ha onde gravar.
 *
 * Não existe versão em memória, e a ausencia e a resposta certa: escrita em
 * memória some no request seguinte, e na Vercel cada request pode cair em
 * outra instancia. O painel leria "salvo" e nada teria sido salvo.
 *
 * O `null` e o que mantem o painel INTACTO sem banco: as telas o consultam e,
 * quando não ha, renderizam o formulario desabilitado com o motivo — o mesmo
 * tratamento que já usavam antes desta funcionalidade existir.
 */
export function obterRepositorioDeEscrita(): CatalogWriteRepository | null {
  return process.env.DATABASE_URL ? criarPrismaWriteRepository() : null;
}
