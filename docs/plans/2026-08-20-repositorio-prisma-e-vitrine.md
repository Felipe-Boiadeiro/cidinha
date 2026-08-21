# Repositório Prisma, varredura de pendências e passada de design

> **Para quem for executar:** use `superpowers:executing-plans` ou
> `superpowers:subagent-driven-development`. Os passos usam `- [ ]` para
> acompanhamento.

**Objetivo:** deixar a Fase 2 pronta para ligar assim que a `DATABASE_URL`
existir, fechar as perguntas em aberto que a própria implementação já
respondeu, e fazer uma passada de design na vitrine depois das remoções.

**Arquitetura:** a camada de dados (`src/modules/catalog/data.ts`) já expõe
funções `async` com as assinaturas finais — isso foi deliberado desde a Fase 1.
Introduzimos um **contrato de repositório** com duas implementações (seed em
memória e Prisma) e um **seletor** que escolhe pela presença de `DATABASE_URL`.
Uma **única suíte de contrato** roda contra as duas implementações, de modo que
elas não podem divergir em silêncio.

**Stack:** Next.js 16 (App Router), TypeScript 5, Prisma 7, Postgres 16,
Vitest, Playwright.

## Restrições globais

- Nenhuma página em `src/app/` pode ser alterada por causa da troca de origem
  de dados. Se uma página precisar mudar, o contrato está errado.
- As assinaturas exportadas hoje por `data.ts` são **congeladas**. São elas que
  as páginas consomem.
- Sem `DATABASE_URL`, o site continua funcionando exatamente como hoje. O seed
  é o padrão, não o caso degradado.
- Verificação de banco usa **container descartável** (`docker run postgres:16`
  em porta própria). O container `backend-db-1` é de outro projeto e **não pode
  ser tocado**.
- Toda tarefa termina com `lint`, `typecheck`, `build` e suíte passando.
- Nenhum dado comercial inventado. Sem parcelamento, frete grátis ou cupom —
  travado por `e2e/promessas.spec.ts`.

---

## Estrutura de arquivos

| Arquivo | Responsabilidade |
|---|---|
| `src/modules/catalog/repository/contract.ts` | Interface `CatalogRepository` — a fronteira |
| `src/modules/catalog/repository/seed-repository.ts` | Implementação sobre `catalog-seed.ts` (o código que hoje está em `data.ts`) |
| `src/modules/catalog/repository/prisma-repository.ts` | Implementação sobre Postgres |
| `src/modules/catalog/repository/index.ts` | Seletor por `DATABASE_URL` |
| `src/modules/catalog/repository/contract.test.ts` | Suíte única, roda contra as duas implementações |
| `src/modules/catalog/data.ts` | Passa a delegar ao repositório; assinaturas intactas |
| `prisma/seed.ts` | Popula o Postgres a partir do mesmo seed do catálogo |
| `src/lib/db.ts` | Cliente Prisma único (evita esgotar conexão em dev) |

---

## Tarefa 1 — Varredura das perguntas em aberto

Vem primeiro porque produz uma lista curta que **você pode levar à dona
enquanto o resto é construído**.

**Arquivos:** modificar `docs/open-questions.md`

- [ ] **Passo 1: separar o que já tem resposta**

Evidência levantada:

| # | Situação real |
|---|---|
| 7 | Responsividade mobile-first implementada e documentada em Design System §6 |
| 8 | Seções abaixo da dobra construídas e no ar |
| 9 | Select, Modal, Drawer, Header, Footer e painel de Filter existem em `src/components/` |
| 10 | Escala numérica em Design System §2, "definida na implementação (Fase 1)" |
| 11 | Escala de espaçamento em Design System §2 |
| 12 | `--color-success-700` `#3D5A38` (7.21:1) e `--color-error-700` `#9C3327` (6.72:1), com contraste medido |
| 13 | Breakpoints xs/sm/md/lg/xl/2xl na tabela de Design System §6 |
| 20 | Link `wa.me` implementado; API oficial paga segue sem necessidade |
| 24 | `public/brand/logo-completa.png` é RGBA 720×446 **com canal alfa** — o bloqueio caiu |

- [ ] **Passo 2: reescrever cada linha com status e data**

Trocar `TBD` por `**RESOLVIDO 2026-08-20:**` seguido da evidência e do arquivo
onde a decisão vive. Não apagar a pergunta — o histórico de por que ela existiu
é parte da documentação.

- [ ] **Passo 3: destacar o que só a dona responde**

Acrescentar seção no topo listando apenas: 1, 2, 3, 5, 6, 14, 16, 17, 18, 19,
21, 22, 23 — com uma frase de pergunta direta para cada, em linguagem de
negócio, não de engenharia.

- [ ] **Passo 4: conferir a numeração**

Os itens 24 e 25 aparecem na seção "Assets", antes de 14–23. Reordenar as
seções para a numeração ficar crescente.

- [ ] **Passo 5: commit**

```bash
git add docs/open-questions.md
git commit -m "docs: fecha as pendências que a implementação já respondeu"
```

---

## Tarefa 2 — Contrato de repositório e implementação de seed

Refatoração pura: nenhum comportamento muda. É o que torna a troca segura.

**Arquivos:**
- Criar: `src/modules/catalog/repository/contract.ts`
- Criar: `src/modules/catalog/repository/seed-repository.ts`
- Criar: `src/modules/catalog/repository/contract.test.ts`
- Modificar: `src/modules/catalog/data.ts`

**Interfaces produzidas:**

```ts
export interface CatalogRepository {
  getAllProducts(): Promise<ProductListItem[]>;
  getProductsByCategory(slug: string): Promise<ProductListItem[]>;
  getProductsByBrand(slug: string): Promise<ProductListItem[]>;
  getProductBySlug(slug: string): Promise<ProductDetail | null>;
  getCategories(): Promise<Category[]>;
  getBrands(): Promise<Brand[]>;
}
```

`getFeaturedProducts`, `getPromotionalProducts` e `getRelatedProducts`
**ficam fora do contrato**: são recortes derivados de `getAllProducts` por
funções puras já testadas em `query.ts`. Colocá-las no contrato obrigaria cada
implementação a repetir a mesma regra de negócio — e a duplicação divergiria.

- [ ] **Passo 1: escrever a suíte de contrato**

`contract.test.ts` exporta uma função que recebe qualquer implementação. Isto é
o coração da tarefa: a mesma suíte julga seed e Prisma.

```ts
import { describe, it, expect } from "vitest";
import type { CatalogRepository } from "./contract";

/**
 * Suíte única aplicada a TODA implementação de CatalogRepository.
 *
 * Existe para que seed e Prisma não possam divergir em silêncio: se o Postgres
 * devolver o produto com um campo a menos, ou a categoria em outra ordem, o
 * caso quebra aqui — não numa página em produção.
 */
export function verificarContrato(
  nome: string,
  criar: () => Promise<CatalogRepository>,
) {
  describe(`CatalogRepository: ${nome}`, () => {
    it("devolve produtos com os campos que a vitrine consome", async () => {
      const repo = await criar();
      const produtos = await repo.getAllProducts();
      expect(produtos.length).toBeGreaterThan(0);
      for (const p of produtos) {
        expect(p.slug).toBeTruthy();
        expect(p.name).toBeTruthy();
        expect(p.brandName).toBeTruthy();
        expect(p.categorySlug).toBeTruthy();
        expect(typeof p.price).toBe("number");
        expect(p.price).toBeGreaterThan(0);
        expect(p.image.url).toBeTruthy();
        expect(typeof p.image.altText).toBe("string");
      }
    });

    it("slug inexistente devolve null, não lança", async () => {
      const repo = await criar();
      await expect(repo.getProductBySlug("nao-existe-mesmo")).resolves.toBeNull();
    });

    it("filtro por categoria só devolve daquela categoria", async () => {
      const repo = await criar();
      const cats = await repo.getCategories();
      const alvo = cats[0]!.slug;
      const itens = await repo.getProductsByCategory(alvo);
      expect(itens.length).toBeGreaterThan(0);
      for (const p of itens) expect(p.categorySlug).toBe(alvo);
    });

    it("filtro por marca só devolve daquela marca", async () => {
      const repo = await criar();
      const marcas = await repo.getBrands();
      const alvo = marcas[0]!.slug;
      const itens = await repo.getProductsByBrand(alvo);
      expect(itens.length).toBeGreaterThan(0);
      for (const p of itens) expect(p.brandSlug).toBe(alvo);
    });

    it("categoria e marca inexistentes devolvem lista vazia, não erro", async () => {
      const repo = await criar();
      await expect(repo.getProductsByCategory("nada")).resolves.toEqual([]);
      await expect(repo.getProductsByBrand("nada")).resolves.toEqual([]);
    });

    it("o detalhe do produto traz ao menos uma imagem com texto alternativo", async () => {
      const repo = await criar();
      const [primeiro] = await repo.getAllProducts();
      const detalhe = await repo.getProductBySlug(primeiro!.slug);
      expect(detalhe).not.toBeNull();
      expect(detalhe!.images.length).toBeGreaterThan(0);
      for (const img of detalhe!.images) {
        expect(typeof img.altText).toBe("string");
      }
    });
  });
}
```

- [ ] **Passo 2: rodar e ver falhar**

Executar: `npm test -- src/modules/catalog/repository`
Esperado: FALHA — `contract.ts` não existe.

- [ ] **Passo 3: escrever `contract.ts` e `seed-repository.ts`**

Mover para `seed-repository.ts` os corpos que hoje estão em `data.ts`. Sem
mudar lógica — é recorte, não reescrita.

- [ ] **Passo 4: aplicar a suíte ao seed**

Criar `seed-repository.test.ts`:

```ts
import { verificarContrato } from "./contract.test";
import { criarSeedRepository } from "./seed-repository";

verificarContrato("seed em memória", async () => criarSeedRepository());
```

- [ ] **Passo 5: `data.ts` passa a delegar**

Cada função vira uma linha que chama o repositório. As assinaturas exportadas
não mudam — nenhuma página é tocada.

- [ ] **Passo 6: verificar**

```bash
npm run lint && npx tsc --noEmit && npm test && npm run build && npm run e2e
```
Esperado: tudo passa, inclusive os 170 E2E. Se algum E2E quebrar, o contrato
mudou comportamento — corrigir antes de seguir.

- [ ] **Passo 7: commit**

```bash
git add src/modules/catalog/repository src/modules/catalog/data.ts
git commit -m "refactor: contrato de repositório de catálogo com implementação de seed"
```

---

## Tarefa 3 — Cliente Prisma e script de seed do banco

**Arquivos:**
- Criar: `src/lib/db.ts`
- Criar: `prisma/seed.ts`
- Modificar: `package.json` (script `db:seed`)

- [ ] **Passo 1: cliente único**

```ts
import { PrismaClient } from "@/generated/prisma";

/**
 * Cliente Prisma único.
 *
 * Em desenvolvimento o Next recarrega o módulo a cada alteração; sem guardar a
 * instância no globalThis, cada recarga abriria um novo pool e o Postgres
 * recusaria conexão depois de algumas dezenas de edições.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
```

- [ ] **Passo 2: script de seed do banco**

`prisma/seed.ts` lê `catalog-seed.ts` — a MESMA fonte da vitrine — e insere
marcas, categorias, produtos, variações, imagens e estoque. Idempotente por
`upsert` no `slug`, para poder rodar duas vezes sem duplicar.

Cada produto gera **uma** `ProductVariant` com o `variantLabel` do seed, porque
o modelo de domínio exige que o vendável seja a variação.

- [ ] **Passo 3: verificar em Postgres real**

```bash
docker run -d --name cidinha-seed-db -e POSTGRES_PASSWORD=verify -e POSTGRES_DB=cidinha -p 5433:5432 postgres:16
export DATABASE_URL="postgresql://postgres:verify@localhost:5433/cidinha?schema=public"
npx prisma migrate deploy
npm run db:seed
```
Esperado: 18 produtos, com contagem conferida por `psql`.

- [ ] **Passo 4: rodar o seed duas vezes**

Esperado: a contagem não muda. Se dobrar, o `upsert` está errado.

- [ ] **Passo 5: commit**

```bash
git add src/lib/db.ts prisma/seed.ts package.json
git commit -m "feat: cliente Prisma e seed do banco a partir do catálogo"
```

---

## Tarefa 4 — Implementação Prisma do repositório

**Arquivos:**
- Criar: `src/modules/catalog/repository/prisma-repository.ts`
- Criar: `src/modules/catalog/repository/prisma-repository.test.ts`

- [ ] **Passo 1: aplicar a suíte de contrato ao Prisma**

```ts
import { verificarContrato } from "./contract.test";
import { criarPrismaRepository } from "./prisma-repository";

/**
 * Só roda quando existe banco. Sem DATABASE_URL o caso é PULADO, não falha:
 * quem clona o repositório e roda `npm test` não deve precisar de Postgres
 * para ver a suíte verde.
 *
 * Em troca, quem MEXER no repositório Prisma tem de rodar com banco — está
 * escrito no README.
 */
const temBanco = Boolean(process.env.DATABASE_URL);

describe.skipIf(!temBanco)("prisma", () => {
  verificarContrato("Postgres", async () => criarPrismaRepository());
});
```

- [ ] **Passo 2: rodar com banco e ver falhar**

```bash
export DATABASE_URL="postgresql://postgres:verify@localhost:5433/cidinha?schema=public"
npm test -- src/modules/catalog/repository
```
Esperado: FALHA — `criarPrismaRepository` não existe.

- [ ] **Passo 3: implementar**

O ponto delicado: o Prisma devolve `Decimal` para preço, não `number`. Converter
com `Number(valor)` na fronteira do repositório — deixar `Decimal` vazar para a
UI quebraria `formatPrice` de forma silenciosa.

Segundo ponto: `ProductListItem.price` vem da **variação**, não do produto.
A consulta precisa de `include: { variants: true, images: true }` e tomar a
primeira variação por preço.

- [ ] **Passo 4: rodar com banco até passar**

Esperado: a mesma suíte que passa no seed passa no Postgres. É a prova de que
a troca não muda comportamento.

- [ ] **Passo 5: rodar SEM banco**

```bash
unset DATABASE_URL && npm test
```
Esperado: os casos de Prisma são pulados; o resto passa.

- [ ] **Passo 6: commit**

```bash
git add src/modules/catalog/repository/prisma-repository.ts src/modules/catalog/repository/prisma-repository.test.ts
git commit -m "feat: implementação Prisma do repositório, verificada em Postgres real"
```

---

## Tarefa 5 — Seletor

**Arquivos:** criar `src/modules/catalog/repository/index.ts`

- [ ] **Passo 1: teste do seletor**

Casos: sem `DATABASE_URL` escolhe seed; com `DATABASE_URL` escolhe Prisma.

- [ ] **Passo 2: implementar**

```ts
/**
 * Escolhe a origem dos dados pela presença de DATABASE_URL.
 *
 * O seed é o PADRÃO, não o caso degradado: enquanto a loja não tiver banco
 * provisionado, a vitrine precisa funcionar por completo. Quando a string de
 * conexão do Neon existir, basta defini-la — nenhuma linha de página muda.
 */
export function obterRepositorio(): CatalogRepository {
  return process.env.DATABASE_URL
    ? criarPrismaRepository()
    : criarSeedRepository();
}
```

- [ ] **Passo 3: verificação completa nos dois modos**

Sem banco: `npm run build && npm run e2e` — 170 E2E passando.
Com banco: subir container, `migrate deploy`, `db:seed`, `npm run build`, e
conferir por `curl` que `/catalogo` e `/produto/<slug>` respondem 200 com os
mesmos produtos.

- [ ] **Passo 4: remover o container descartável**

```bash
docker rm -f cidinha-seed-db
```

- [ ] **Passo 5: atualizar roadmap, README e commit**

Marcar no roadmap o que a Fase 2 já cobre e o que continua esperando a
`DATABASE_URL`.

---

## Tarefa 6 — Passada de design na vitrine

Usar a skill `impeccable`. A home mudou bastante: barra do topo removida, selo
do hero removido, vantagens de 4 para 3, faixa vinho com texto novo.

**Arquivos:** `src/components/home/*`, `src/app/(loja)/page.tsx`

- [ ] **Passo 1: auditar antes de mexer**

Home, catálogo e página de produto, em 375px e 1280px. Medir, não estimar:
espaçamento vertical entre seções, hierarquia tipográfica, o vazio deixado
onde a barra do topo existia, e se o hero ainda equilibra sem o selo circular.

- [ ] **Passo 2: listar os achados antes de corrigir**

Separar o que é regressão das remoções do que já era assim. Não corrigir o que
não está quebrado — a medição de overflow no mobile já deu falso positivo uma
vez neste projeto.

- [ ] **Passo 3: aplicar, verificar contraste e reverificar**

Qualquer cor nova precisa de contraste calculado, não estimado. Rodar axe nas
rotas alteradas: a meta é manter zero violação.

- [ ] **Passo 4: verificação completa e commit**

```bash
npm run lint && npx tsc --noEmit && npm test && npm run build && npm run e2e
```

---

## Ordem e critério de parada

1. Tarefa 1 (varredura) — entrega valor imediato, você já pode falar com a dona
2. Tarefas 2 → 5 (repositório) — sequenciais, cada uma verificável sozinha
3. Tarefa 6 (design) — por último, para não competir com mudança estrutural

**Não seguir para a próxima tarefa** com a suíte vermelha ou com o build
quebrado. A Tarefa 4 exige Postgres real: sem container, ela não é dada como
concluída — os casos pulados não são prova.
