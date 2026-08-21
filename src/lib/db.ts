import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

/**
 * Cliente Prisma único.
 *
 * A partir do Prisma 7 a conexão passa obrigatoriamente por um driver adapter
 * — aqui `@prisma/adapter-pg`, sobre o driver `pg`. Não existe mais o caminho
 * de passar só a URL para o construtor.
 *
 * O cliente é criado SOB DEMANDA, nunca no carregamento do módulo: sem
 * `DATABASE_URL` a loja roda inteira sobre o seed em memória (ADR-011), e
 * instanciar aqui na importação faria o build quebrar em um ambiente que
 * legitimamente não tem banco.
 *
 * A instância fica no `globalThis` fora de produção porque o Next recarrega o
 * módulo a cada alteração de arquivo; sem o cache, cada recarga abriria um
 * novo pool e o Postgres passaria a recusar conexão depois de algumas dezenas
 * de edições — falha intermitente e difícil de associar à causa. Em produção o
 * módulo carrega uma vez, então poluir o `globalThis` lá seria efeito
 * colateral sem ganho.
 */
const globalParaPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function obterDb(): PrismaClient {
  if (globalParaPrisma.prisma) return globalParaPrisma.prisma;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "obterDb() foi chamado sem DATABASE_URL. Isto indica que o seletor de " +
        "repositório escolheu Postgres sem haver banco configurado — ver " +
        "src/modules/catalog/repository/index.ts",
    );
  }

  const cliente = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  if (process.env.NODE_ENV !== "production") globalParaPrisma.prisma = cliente;

  return cliente;
}
