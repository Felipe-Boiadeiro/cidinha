# Qualidade e Administração — Plano de Implementação

> Executar em ordem. Cada tarefa termina com entregável verificável e commit
> próprio. Passos usam checkbox (`- [ ]`).

**Goal:** (A) Estabelecer a régua de qualidade sobre a loja que já existe —
testes E2E e auditorias de acessibilidade, performance e SEO. (B) Entregar o
painel administrativo sem fingir persistência que ainda não existe.

**Tech Stack:** Playwright (novo) · @axe-core/playwright (novo) · Lighthouse
CLI (novo, dev) · Next.js 16 · Vitest (já configurado)

## Global Constraints

- Paleta oficial imutável; `olive-600` e `rose-600` nunca como texto normal.
- Playfair Display nos títulos, Nunito Sans no corpo.
- Mobile-first; área de toque ≥44px; foco visível; `alt` obrigatório.
- Nenhuma dependência além das listadas acima (regra 2 da Constitution).
- Rotas públicas continuam Server Components por padrão.
- **Nada de persistência simulada:** sem banco, o admin não pode dar a
  impressão de salvar. Ver Task 6.

---

## PARTE A — FASE 6: QUALIDADE

### Task 1: Playwright e o primeiro fluxo E2E

**Files:**
- Modify: `package.json`
- Create: `playwright.config.ts`, `e2e/compra.spec.ts`

**Interfaces:**
- Produces: `npm run e2e`; servidor de teste em `http://localhost:3000`.

- [ ] **Step 1:** Instalar

```bash
npm i -D @playwright/test && npx playwright install chromium
```

- [ ] **Step 2:** Criar `playwright.config.ts` com `webServer` apontando para
  `npm run dev`, `baseURL: http://localhost:3000`, projeto `chromium` em
  viewport desktop (1440×900) e um projeto `mobile` (390×844).

- [ ] **Step 3:** Escrever o E2E do caminho principal — o fluxo que o SDD
  exige cobrir (RNF18):

```ts
test("visitante navega da Home até o produto", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Cuidados");
  await page.getByRole("link", { name: /ver tudo/i }).first().click();
  await expect(page).toHaveURL(/\/catalogo/);
  const primeiro = page.getByRole("article").first();
  await primeiro.getByRole("link").first().click();
  await expect(page).toHaveURL(/\/produto\//);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
```

- [ ] **Step 4:** `npm run e2e` — deve passar
- [ ] **Step 5:** Commit `test: configura Playwright e E2E do caminho principal`

---

### Task 2: E2E de filtros, busca e favoritos

**Files:**
- Create: `e2e/catalogo.spec.ts`, `e2e/favoritos.spec.ts`

Casos que precisam existir, porque são exatamente onde uma regressão
silenciosa dói:

- [ ] **Step 1:** Filtro por marca reduz a contagem e **persiste na URL**
- [ ] **Step 2:** Ordenar por menor preço reordena e **volta para a página 1**
- [ ] **Step 3:** Filtro sem resultado mostra o estado vazio, não uma grade em branco
- [ ] **Step 4:** Busca sem resultado sugere categorias
- [ ] **Step 5:** Favoritar num card **atualiza o contador do cabeçalho** e
  sobrevive ao recarregar a página (é o ponto que a store compartilhada
  existe para garantir)
- [ ] **Step 6:** `npm run e2e` — todos passando
- [ ] **Step 7:** Commit `test: E2E de catálogo, busca e favoritos`

---

### Task 3: Auditoria de acessibilidade (axe)

**Files:**
- Create: `e2e/acessibilidade.spec.ts`

- [ ] **Step 1:** Instalar `npm i -D @axe-core/playwright`
- [ ] **Step 2:** Varrer as rotas representativas (Home, catálogo, produto,
  institucional, 404) com `AxeBuilder`, exigindo zero violações
  `serious`/`critical` nas tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`
- [ ] **Step 3:** Rodar; **corrigir o código** onde houver violação — não
  relaxar o teste para passar
- [ ] **Step 4:** Registrar em `docs/qualidade/acessibilidade.md` o que foi
  verificado, o que foi corrigido e o que o axe não cobre (ordem de foco,
  sentido do conteúdo, contraste de imagem) e precisa de conferência manual
- [ ] **Step 5:** Commit `test: auditoria automatizada de acessibilidade`

---

### Task 4: Auditoria de performance e SEO

**Files:**
- Create: `scripts/auditoria.mjs`, `docs/qualidade/performance-seo.md`

- [ ] **Step 1:** Script que roda Lighthouse (`npx lighthouse`) contra o build
  de produção local em Home, catálogo e produto, salvando as métricas
- [ ] **Step 2:** Comparar com as metas do SDD §13: LCP < 2.5s, INP < 200ms,
  CLS < 0.1
- [ ] **Step 3:** Verificar SEO por rota: `<title>` único, `description`,
  canonical, Open Graph, JSON-LD válido, hierarquia de headings
- [ ] **Step 4:** Corrigir o que ficar abaixo da meta e documentar o que
  depende de infraestrutura (CDN, cache) e só melhora em produção
- [ ] **Step 5:** Commit `docs: auditoria de performance e SEO`

---

## PARTE B — FASE 4: ADMINISTRAÇÃO

### Task 5: Fundação do painel

**Files:**
- Create: `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`,
  `src/components/admin/AdminShell.tsx`, `src/components/admin/StatCard.tsx`
- Create: `src/modules/admin/metrics.ts` + teste

**Decisões que o painel assume:**

1. **Fora do route group `(loja)`** — o admin não usa a moldura da loja
   (ADR-010 permite divergência visual; o que não pode divergir são os
   princípios técnicos).
2. **Sem autenticação real ainda** — Auth.js entra na Fase 2 com
   infraestrutura. O layout exibe um aviso permanente de que a rota está
   desprotegida, e `robots` bloqueia indexação. Não vou simular um login
   que não valida nada.

- [ ] **Step 1:** Testes de `metrics.ts` — total de produtos, quantos sem
  estoque, quantos em promoção, ticket médio, valor de estoque parado
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3:** Implementar `metrics.ts` (funções puras sobre
  `ProductListItem[]`, no mesmo padrão de `query.ts`)
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** `AdminShell` com navegação lateral e o aviso de rota
  desprotegida; dashboard consumindo as métricas
- [ ] **Step 6:** Commit `feat: fundação do painel administrativo`

---

### Task 6: Listagens administrativas

**Files:**
- Create: `src/app/admin/produtos/page.tsx`,
  `src/app/admin/produtos/[slug]/page.tsx`,
  `src/app/admin/categorias/page.tsx`, `src/app/admin/marcas/page.tsx`,
  `src/app/admin/estoque/page.tsx`

**A decisão central desta fase:** sem banco, **não existe salvar**. Um
formulário que aceita edição e perde tudo no próximo request é pior que não
ter formulário — dá ao operador a impressão de que o trabalho foi salvo.

Portanto: as telas são de **consulta**, completas e reais, e o formulário de
edição aparece **desabilitado, com o motivo dito na tela** ("edição fica
disponível quando o banco de dados entrar, na Fase 2"). O layout já é o
definitivo — quando a persistência chegar, habilita-se o formulário sem
redesenhar a tela.

- [ ] **Step 1:** Tabela de produtos com busca, filtro por status/estoque e
  ordenação, reutilizando `applyCatalogQuery`
- [ ] **Step 2:** Detalhe do produto: todos os campos do Domain Model,
  variações, imagens e atributos, em formulário desabilitado com o aviso
- [ ] **Step 3:** Categorias e marcas com contagem de produtos
- [ ] **Step 4:** Estoque destacando itens sem estoque e abaixo do
  `lowStockThreshold`
- [ ] **Step 5:** `npm run build` + conferir no navegador
- [ ] **Step 6:** Commit `feat: listagens administrativas de catálogo`

---

### Task 7: Verificação final e documentação

- [ ] **Step 1:** `npm test`, `npm run e2e`, `npm run lint`, `npx tsc --noEmit`,
  `npm run build`
- [ ] **Step 2:** Varredura de links: nenhuma rota referenciada pode faltar
- [ ] **Step 3:** Conferir 375 / 768 / 1440 e ler o console
- [ ] **Step 4:** Atualizar `roadmap.md` (o que da Fase 4 e da Fase 6 saiu) e
  `open-questions.md`
- [ ] **Step 5:** Commit `docs: sincroniza roadmap após qualidade e admin`

---

## Fora de escopo (explícito)

- Carrinho, checkout, pagamento e frete — Fase 3, adiada pelo responsável
- Autenticação real e RBAC — dependem da infraestrutura da Fase 2
- Persistência de qualquer edição administrativa — depende do banco
- Gestão de pedidos, clientes, cupons e banners — dependem de dados que só
  existem com banco; entram junto com a persistência
