import { defineConfig, env } from "prisma/config";

/**
 * Configuração do Prisma — Fase 2.
 *
 * A partir do Prisma 7 a URL de conexão sai do `schema.prisma` e vem para cá.
 * `DATABASE_URL` ainda não existe: o banco (Neon — ADR-009) não foi
 * provisionado. O schema e a migration são versionados mesmo assim, para que
 * `prisma migrate deploy` funcione no dia em que a string existir, sem
 * ninguém precisar reconstruir a modelagem.
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
