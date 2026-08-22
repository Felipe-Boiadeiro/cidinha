import { describe } from "vitest";
import { verificarContratoDeEscrita } from "./write-contract-suite";
import { criarPrismaWriteRepository } from "./prisma-write-repository";
import { criarPrismaRepository } from "./prisma-repository";

/**
 * A implementação de escrita submetida a suite de contrato.
 *
 * PULADO sem DATABASE_URL, mesmo criterio de `prisma-repository.test.ts`: quem
 * clona o repositorio não deve precisar subir Postgres para ver a suite verde.
 * Em troca, quem MEXER na escrita tem de rodar com banco — caso pulado não e
 * prova de nada.
 *
 * Para rodar:
 *   docker run -d --name cidinha-admin-pg -e POSTGRES_PASSWORD=dev \
 *     -e POSTGRES_DB=cidinha -p 15432:5432 postgres:17-alpine
 *   export DATABASE_URL="postgresql://postgres:dev@localhost:15432/cidinha?schema=public"
 *   npx prisma migrate deploy && npm run db:seed && npm test
 */
const temBanco = Boolean(process.env.DATABASE_URL);

describe.skipIf(!temBanco)("com Postgres", () => {
  verificarContratoDeEscrita("Postgres", async () => ({
    escrita: criarPrismaWriteRepository(),
    leitura: criarPrismaRepository(),
  }));
});
