import { describe } from "vitest";
import { verificarContrato } from "./contract-suite";
import { criarPrismaRepository } from "./prisma-repository";

/**
 * A implementação Postgres submetida à MESMA suíte do repositório de seed.
 *
 * PULADO quando não há DATABASE_URL: quem clona o repositório e roda
 * `npm test` não deve precisar subir Postgres para ver a suíte verde. Em
 * troca, quem MEXER neste arquivo tem de rodar com banco — caso pulado não é
 * prova de nada, e tratá-lo como prova seria pior que não ter o teste.
 *
 * Para rodar:
 *   docker run -d --name cidinha-db -e POSTGRES_PASSWORD=verify \
 *     -e POSTGRES_DB=cidinha -p 5433:5432 postgres:16
 *   export DATABASE_URL="postgresql://postgres:verify@localhost:5433/cidinha?schema=public"
 *   npx prisma migrate deploy && npm run db:seed && npm test
 */
const temBanco = Boolean(process.env.DATABASE_URL);

describe.skipIf(!temBanco)("com Postgres", () => {
  verificarContrato("Postgres", async () => criarPrismaRepository());
});
