# Analytics, moderação de avaliações, ajustes legais e auditoria

> **Para quem for executar:** use `superpowers:executing-plans`. Os passos usam
> `- [ ]` para acompanhamento.

**Objetivo:** entregar o que ainda não depende de informação da dona —
rastreamento pronto para ligar, tela de moderação de avaliações, o direito da
LGPD acionável — e reauditar a vitrine, cuja última auditoria é anterior a
todas as mudanças de hoje.

**Arquitetura:** o rastreamento segue o mesmo padrão já usado para WhatsApp e
banco — **ligado por variável de ambiente**. Sem os IDs, nada carrega e nenhum
banner aparece; com eles, liga sem alteração de código. O consentimento é
pré-requisito do carregamento, não um aviso decorativo posto depois.

**Stack:** Next.js 16, TypeScript 5, Tailwind v4, Vitest, Playwright,
@axe-core/playwright, Lighthouse 12.

## Restrições globais

- Sem os IDs de Analytics, **nenhum** script de terceiro pode ser baixado e o
  banner de consentimento não pode aparecer. Banner que não protege nada é
  ruído.
- Nada de dado inventado. Sem avaliações fictícias para a tela de moderação
  ter o que mostrar — o estado vazio é a verdade.
- A CSP atual não permite script de terceiro (`script-src 'self'
  'unsafe-inline'`). Qualquer domínio novo entra **explicitamente**, e apenas
  quando o rastreamento estiver configurado.
- Toda tarefa termina com `lint`, `typecheck`, `build` e suíte passando.

---

## Estrutura de arquivos

| Arquivo | Responsabilidade |
|---|---|
| `src/lib/analytics.ts` | Lê os IDs do ambiente e valida — mesma forma de `contato.ts` |
| `src/components/analytics/ConsentBanner.tsx` | Banner de consentimento; só renderiza se houver rastreamento |
| `src/components/analytics/Analytics.tsx` | Injeta os scripts **depois** do consentimento |
| `src/modules/reviews/moderation.ts` | Funções puras de fila de moderação |
| `src/app/admin/avaliacoes/page.tsx` | Tela de moderação |
| `src/app/(loja)/privacidade/page.tsx` | Direito da LGPD com link direto |
| `e2e/analytics.spec.ts` | Trava que nada carrega sem consentimento |

---

## Tarefa 1 — Direito da LGPD acionável

Pequena, legal e sem dependência. Vem primeiro.

**Arquivos:** modificar `src/app/(loja)/privacidade/page.tsx`

- [ ] **Passo 1: teste E2E**

```ts
test("a página de privacidade oferece caminho direto para exercer os direitos", async ({ page }) => {
  await page.goto("/privacidade");
  const secao = page.locator("section, div").filter({ hasText: /Seus direitos/i });
  // "Basta entrar em contato pelos nossos canais" não é caminho: é instrução.
  await expect(
    page.getByRole("link", { name: /solicitar|fale conosco|whatsapp/i }).first(),
  ).toBeVisible();
});
```

- [ ] **Passo 2: rodar e ver falhar**

`npm run e2e -- e2e/institucional.spec.ts --project=desktop` → FALHA.

- [ ] **Passo 3: substituir o texto vago por um caminho**

Trocar "Basta entrar em contato pelos nossos canais" por um parágrafo que
aponta para `/contato`, com o prazo legal de resposta (15 dias, art. 19 da
LGPD) declarado.

- [ ] **Passo 4: rodar até passar. Commit.**

---

## Tarefa 2 — Analytics e consentimento, atrás de variável

**Arquivos:**
- Criar: `src/lib/analytics.ts`, `src/components/analytics/ConsentBanner.tsx`,
  `src/components/analytics/Analytics.tsx`, `e2e/analytics.spec.ts`
- Modificar: `src/app/layout.tsx`, `next.config.ts` (CSP), `.env.example`,
  `src/app/(loja)/privacidade/page.tsx` (texto de cookies)

**Interfaces produzidas:**

```ts
export const GA_MEASUREMENT_ID: string | null;
export const META_PIXEL_ID: string | null;
export const TEM_RASTREAMENTO: boolean;
```

- [ ] **Passo 1: testes unitários da validação**

```ts
it("sem variável, não existe rastreamento", () => {
  expect(GA_MEASUREMENT_ID).toBeNull();
  expect(TEM_RASTREAMENTO).toBe(false);
});

it("recusa ID que não tem o formato do provedor", () => {
  expect(gaValido("G-ABC123")).toBe(true);
  expect(gaValido("UA-12345-1")).toBe(false); // Universal Analytics, desligado em 2023
  expect(gaValido("meu-id")).toBe(false);
});
```

- [ ] **Passo 2: rodar e ver falhar. Implementar `analytics.ts`.**

- [ ] **Passo 3: E2E do estado sem rastreamento**

```ts
test("sem IDs configurados, nenhum script de terceiro é baixado", async ({ page }) => {
  const externos: string[] = [];
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (url.hostname !== "localhost" && url.hostname !== "images.unsplash.com") {
      externos.push(url.hostname);
    }
  });
  await page.goto("/");
  expect(externos).toEqual([]);
});

test("sem rastreamento, não existe banner de consentimento", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("dialog", { name: /cookies/i })).toHaveCount(0);
});
```

- [ ] **Passo 4: implementar banner e injeção**

O banner guarda a escolha em `localStorage`. O script só entra **após** aceite.
Recusar é tão fácil quanto aceitar — dois botões de mesmo peso visual, sem
padrão escuro.

- [ ] **Passo 5: CSP condicional em `next.config.ts`**

`script-src` ganha `https://www.googletagmanager.com` **apenas** quando
`GA_MEASUREMENT_ID` existir. Sem ID, a CSP fica como está hoje.

- [ ] **Passo 6: alinhar o texto de cookies na página de privacidade**

Hoje diz "Cookies de análise, se adotados, serão informados". Passa a
descrever o que de fato acontece.

- [ ] **Passo 7: verificação completa e commit**

---

## Tarefa 3 — Moderação de avaliações no painel

> A tela vai mostrar **estado vazio** enquanto não houver avaliação real. Isso
> é deliberado: inventar avaliações pendentes para a tela ter conteúdo seria o
> mesmo erro das notas fictícias que removemos.

**Arquivos:**
- Criar: `src/modules/reviews/moderation.ts`, `moderation.test.ts`,
  `src/app/admin/avaliacoes/page.tsx`
- Modificar: `src/components/admin/AdminShell.tsx` (item de navegação)

- [ ] **Passo 1: testes das funções puras**

```ts
it("separa a fila por status", () => {
  const r = filaDeModeracao([
    review({ id: "a", status: "pending" }),
    review({ id: "b", status: "approved" }),
    review({ id: "c", status: "rejected" }),
  ]);
  expect(r.pendentes.map((x) => x.id)).toEqual(["a"]);
  expect(r.aprovadas.map((x) => x.id)).toEqual(["b"]);
  expect(r.rejeitadas.map((x) => x.id)).toEqual(["c"]);
});

it("pendentes vêm das mais antigas para as mais novas", () => {
  // Quem esperou mais tempo é atendido primeiro — fila, não pilha.
  const r = filaDeModeracao([
    review({ id: "nova", status: "pending", createdAt: "2026-08-20" }),
    review({ id: "antiga", status: "pending", createdAt: "2026-08-01" }),
  ]);
  expect(r.pendentes.map((x) => x.id)).toEqual(["antiga", "nova"]);
});

it("sem avaliação nenhuma, todas as filas ficam vazias e não lança", () => {
  const r = filaDeModeracao([]);
  expect(r.pendentes).toEqual([]);
  expect(r.total).toBe(0);
});
```

- [ ] **Passo 2: rodar, ver falhar, implementar.**

- [ ] **Passo 3: a tela**

Fila de pendentes primeiro (é o que exige ação), depois aprovadas e
rejeitadas. Botões **desabilitados**, com o motivo na tela — mesmo tratamento
do formulário de produto: sem banco não existe "salvar", e um botão que aceita
clique e perde tudo no próximo request é pior que um botão desligado.

- [ ] **Passo 4: E2E**

```ts
test("a tela de moderação explica por que está vazia", async ({ page }) => {
  await page.goto("/admin/avaliacoes");
  await expect(page.getByText(/nenhuma avaliação/i)).toBeVisible();
});

test("os botões de moderação estão desabilitados e dizem o porquê", async ({ page }) => {
  await page.goto("/admin/avaliacoes");
  await expect(page.getByText(/depende do banco de dados/i)).toBeVisible();
});
```

- [ ] **Passo 5: verificação completa e commit**

---

## Tarefa 4 — Reauditoria de acessibilidade e performance

A última auditoria é anterior a: remoção da barra do topo, remoção do selo do
hero, vantagens de 4 para 3, faixa vinho reescrita, troca de 12 fotos,
numerais tabulares e superfícies do navegador tematizadas.

- [ ] **Passo 1: axe em todas as rotas, dois viewports**

`npm run e2e -- e2e/acessibilidade.spec.ts`
Meta: **zero violações**, como no relatório anterior.

- [ ] **Passo 2: Lighthouse na home, catálogo e produto**

Comparar com `docs/qualidade/performance-seo.md`: CLS deve seguir em 0.000, e
o LCP não pode ter piorado.

- [ ] **Passo 3: contraste dos elementos novos**

Banner de consentimento e tela de moderação: calcular o contraste, não
estimar.

- [ ] **Passo 4: atualizar os dois relatórios em `docs/qualidade/` e commit**

Registrar o que mudou desde a medição anterior e por quê.

---

## Ordem e critério de parada

1. Tarefa 1 (LGPD) — pequena e legal
2. Tarefa 2 (Analytics) — a maior; o texto de cookies da Tarefa 1 depende dela
3. Tarefa 3 (moderação)
4. Tarefa 4 (auditoria) — por último, para medir o resultado final

Não seguir para a próxima com a suíte vermelha. A Tarefa 4 não é dada como
concluída sem os números medidos: "parece bom" não é auditoria.
