# Gestão de produtos e categorias no painel

> **Para quem for executar:** use `superpowers:executing-plans`. Os passos usam
> `- [ ]` para acompanhamento.

**Objetivo:** dar à dona da loja uma área onde ela cadastra, edita, arquiva e
organiza os produtos e as categorias por conta própria — sem depender de
alteração de código para cada item novo do catálogo.

**Arquitetura:** a escrita entra pela mesma costura que a leitura já usa
(`CatalogRepository`), num contrato **separado** e com uma única implementação,
a de Postgres. O repositório de seed **não** ganha escrita: gravar em memória
some no request seguinte, e o projeto já recusou três vezes o botão que finge
salvar. Sem `DATABASE_URL`, o painel se comporta exatamente como hoje.

**Stack:** Next.js 16 (App Router, Server Actions), TypeScript 5, Prisma 7 +
`@prisma/adapter-pg`, Tailwind v4, Vitest, Playwright.

---

## Decisões que este plano executa

Tomadas com o responsável antes de escrever qualquer linha:

| Decisão | Escolha | Por quê |
|---|---|---|
| Onde gravar | Postgres local em Docker para verificar; Neon depois | Memória e arquivo somem na Vercel; Postgres é o único alvo honesto |
| Autenticação | Senha única (env + cookie assinado) **antes** de qualquer escrita | Server Action é POST público: sem senha, qualquer pessoa apaga o catálogo |
| Imagens | URL + preview, sem upload de arquivo | Não há conta de storage; upload fica como passo aditivo depois |
| Preço | Formulário simples, uma variação por produto | `price` mora em `ProductVariant`; multi-variação não é necessária hoje |
| Hosts de imagem | Qualquer `https` | Lista fixa faria a foto sumir sem explicação quando ela usasse outro host |
| Excluir categoria com produtos | Bloquear e mostrar o caminho | O Postgres recusaria de qualquer forma; melhor explicar antes que estourar depois |
| Excluir produto | Arquivar, com apagar definitivo dentro do arquivo | `archived` já existe no schema; protege contra o clique errado |
| Slug ao renomear | Estável, com campo recolhido para trocar de propósito | O slug é o endereço; trocá-lo quebra todo link já compartilhado |
| Produto novo | Nasce `draft` | Ela preenche em duas sessões sem produto pela metade no ar |

## Restrições globais

- **Nenhuma escrita pode existir antes da senha.** A Tarefa 1 vem primeiro por
  ordem de segurança, não por conveniência. Nenhuma Server Action de escrita
  pode ser escrita antes de `exigirSessao()` existir.
- **Toda Server Action verifica a sessão por conta própria.** O middleware
  protege navegação; a ação é um endpoint com endereço próprio. Middleware
  sozinho é falsa proteção.
- **Sem `DATABASE_URL`, nada regride.** O painel continua leitura pura, com o
  mesmo tratamento de campo desabilitado que já usa.
- **Sem `ADMIN_PASSWORD`, não há tela de login e não há escrita.** Uma senha
  vazia ou ausente nunca pode virar sessão válida.
- Nada de dado inventado — vale para produto de exemplo tanto quanto valeu para
  as notas fictícias removidas.
- Toda tarefa termina com `lint`, `build` e suíte passando.

---

## Estrutura de arquivos

| Arquivo | Responsabilidade |
|---|---|
| `src/lib/admin-session.ts` | Assinar/verificar o cookie de sessão; funções puras |
| `src/lib/admin-guard.ts` | `exigirSessao()` — chamada no topo de toda ação de escrita |
| `src/middleware.ts` | Barra navegação a `/admin/*` sem sessão |
| `src/app/admin/entrar/page.tsx` | Tela de login |
| `src/app/admin/entrar/actions.ts` | Ação de entrar e de sair |
| `src/modules/catalog/slug.ts` | `gerarSlug` — acentos, ç, espaços, colisão |
| `src/modules/catalog/validacao.ts` | Regras de produto e categoria; funções puras |
| `src/modules/catalog/repository/write-contract.ts` | Contrato de escrita |
| `src/modules/catalog/repository/write-contract-suite.ts` | Suíte que julga a implementação |
| `src/modules/catalog/repository/prisma-write-repository.ts` | Implementação Postgres |
| `src/app/admin/produtos/actions.ts` | Server Actions de produto |
| `src/app/admin/categorias/actions.ts` | Server Actions de categoria |
| `src/components/admin/ProdutoForm.tsx` | Formulário compartilhado entre criar e editar |
| `src/components/admin/GerenciadorDeImagens.tsx` | Lista de imagens com preview e ordenação |
| `src/components/admin/ConfirmarExclusao.tsx` | Diálogo de confirmação |
| `src/components/admin/CampoDeFormulario.tsx` | Campos com rótulo, erro e `aria-describedby` |
| `e2e/admin-escrita.spec.ts` | Fluxo completo; pulado sem banco |

---

## Tarefa 1 — Sessão administrativa

Vem primeiro porque nenhuma escrita pode existir sem ela.

**Arquivos:** criar `src/lib/admin-session.ts`, `src/lib/admin-session.test.ts`,
`src/lib/admin-guard.ts`, `src/middleware.ts`, `src/app/admin/entrar/page.tsx`,
`src/app/admin/entrar/actions.ts`; modificar `src/components/admin/AdminShell.tsx`,
`.env.example`, `e2e/admin.spec.ts`

- [ ] **Passo 1: testes das funções puras de sessão**

```ts
// src/lib/admin-session.test.ts
it("aceita o cookie que ela mesma assinou", ...)
it("recusa cookie com o conteúdo adulterado", ...)     // troca o payload, mantém a assinatura
it("recusa cookie assinado com outro segredo", ...)
it("recusa cookie expirado", ...)
it("recusa cookie sem assinatura", ...)
it("recusa string vazia e lixo", ...)
```

- [ ] **Passo 2: implementar `admin-session.ts`**
  - `assinarSessao(expiraEm, segredo)` → `"<expiraEm>.<hmac>"`, HMAC-SHA256 de
    `node:crypto`. Sem dependência nova.
  - `verificarSessao(valor, segredo)` → boolean. Compara com `timingSafeEqual`
    e confere a expiração **depois** de validar a assinatura.

- [ ] **Passo 3: `admin-guard.ts`**
  - `exigirSessao()` lê o cookie e lança se inválido. É o que toda ação chama.
  - `podeEscrever()` → `Boolean(ADMIN_PASSWORD && ADMIN_SESSION_SECRET && repositórioDeEscrita)`.
    As telas usam isto para decidir entre formulário vivo e desabilitado.

- [ ] **Passo 4: tela e ações de entrar/sair**
  - Comparação da senha com `timingSafeEqual` sobre hashes, nunca `===`.
  - Cookie `httpOnly`, `Secure` fora de dev, `SameSite=Lax`, `Max-Age` de 8h.
  - Erro genérico ("senha incorreta"), sem distinguir causas.

- [ ] **Passo 5: `middleware.ts`** — barra `/admin/*` sem sessão, exceto
  `/admin/entrar`. Quando não há `ADMIN_PASSWORD`, o middleware **não bloqueia**:
  o painel segue como hoje, leitura pura.

- [ ] **Passo 6: corrigir o aviso do `AdminShell`**
  - Com senha configurada, "rota sem proteção" passa a ser **mentira** e o texto
    muda: senha única, sem perfis de acesso, RBAC na Fase 2.
  - Sem senha configurada, o aviso atual permanece — ele continua verdadeiro.

- [ ] **Passo 7: reescrever os testes E2E que afirmam o texto antigo**
  - Três casos em `e2e/admin.spec.ts` quebram de propósito.

- [ ] **Passo 8:** `lint`, `build`, `npm test`, `npm run e2e`

## Tarefa 2 — Migration do toggle de promoção

**Arquivos:** modificar `prisma/schema.prisma`; criar migration

- [ ] **Passo 1:** `promotionalPriceActive Boolean @default(false)` em
      `ProductVariant`. É o que faz desligar a promoção preservar o valor
      digitado em vez de apagá-lo.
- [ ] **Passo 2:** gerar a migration e **remover à mão** o
      `ALTER COLUMN "searchVector" DROP DEFAULT` que o Prisma insiste em gerar
      — ele derruba a busca full-text. Passo manual recorrente, já documentado.
- [ ] **Passo 3:** `migrate deploy` contra o container e conferir que a coluna
      `searchVector` e o índice GIN continuam de pé.

## Tarefa 3 — Slug, desconto e validação

Funções puras. Teste antes, sempre.

**Arquivos:** criar `src/modules/catalog/slug.ts` (+test),
`src/modules/catalog/validacao.ts` (+test); modificar
`src/modules/catalog/format.ts`, `seed-repository.ts`, `prisma-repository.ts`

- [ ] **Passo 1: testes de `gerarSlug`**
  - acentos e `ç`, maiúsculas, espaços múltiplos, hífens nas pontas,
    pontuação, string vazia, nome só de símbolos.

- [ ] **Passo 2: testes de `validarProduto`** — a regra que mais importa:

```ts
it("recusa preço promocional maior ou igual ao original", ...)
// Hoje nada impede, e discountPercentage sairia negativo na vitrine.
it("recusa promoção ligada sem preço promocional preenchido", ...)
it("aceita promoção desligada com preço promocional guardado", ...)
it("exige texto alternativo em toda imagem", ...)   // RNF05, o schema já obriga
it("recusa URL que não seja https", ...)
it("recusa preço zero ou negativo", ...)
it("exige ao menos uma imagem", ...)
it("exige nome", ...)
```

- [ ] **Passo 3: testes de `validarCategoria`** — nome obrigatório, slug único
      entre as outras categorias, `iconKey` dentro dos ícones existentes.

- [ ] **Passo 4: implementar** as três.

- [ ] **Passo 5: eliminar a duplicação de desconto** — `withDiscount`
      (seed-repository) e `comDesconto` (prisma-repository) são a mesma função
      escrita duas vezes. Extrair `calcularDesconto` para `format.ts`, que já é
      seguro para o cliente, e fazer os dois repositórios consumirem de lá.

- [ ] **Passo 6:** `npm test`

## Tarefa 4 — Contrato de escrita

**Arquivos:** criar `write-contract.ts`, `write-contract-suite.ts`,
`prisma-write-repository.ts`, `prisma-write-repository.test.ts`; modificar
`repository/index.ts`

- [ ] **Passo 1: o contrato**

```ts
export interface CatalogWriteRepository {
  criarProduto(e: EntradaProduto): Promise<string>;
  atualizarProduto(id: string, e: EntradaProduto): Promise<void>;
  arquivarProduto(id: string): Promise<void>;
  excluirProduto(id: string): Promise<void>;
  criarCategoria(e: EntradaCategoria): Promise<string>;
  atualizarCategoria(id: string, e: EntradaCategoria): Promise<void>;
  excluirCategoria(id: string): Promise<void>;
  contarProdutosDaCategoria(id: string): Promise<number>;
}
```

- [ ] **Passo 2: a suíte de contrato**, no espírito da que já existe:
  - criar devolve id e o produto passa a ser encontrável
  - criar produto cria a variação padrão e as imagens na ordem dada
  - atualizar troca os campos e **não** troca o slug
  - arquivar tira da loja e mantém no painel
  - excluir categoria com produto **lança**, e a categoria continua lá
  - `contarProdutosDaCategoria` bate com o que foi criado
  - slug duplicado lança em vez de gravar

- [ ] **Passo 3: implementar sobre Prisma.** Criar produto é uma
      **transação**: produto + variação + imagens nascem juntos ou não nascem.
      Um produto sem variação quebra a vitrine — `paraListItem` lança nele.

- [ ] **Passo 4:** `obterRepositorioDeEscrita(): CatalogWriteRepository | null`
      — `null` sem `DATABASE_URL`. É o que mantém o painel intacto sem banco.

- [ ] **Passo 5:** rodar a suíte contra o container (`describe.skipIf`, mesmo
      padrão de `prisma-repository.test.ts`).

## Tarefa 5 — Server Actions

**Arquivos:** criar `src/app/admin/produtos/actions.ts`,
`src/app/admin/categorias/actions.ts`

- [ ] **Passo 1:** toda ação, nesta ordem: `exigirSessao()` → validar →
      gravar → `revalidatePath`. A verificação de sessão é a **primeira linha**,
      antes de ler o `FormData`.
- [ ] **Passo 2:** devolver erros de validação como estado do formulário
      (`useActionState`), não como exceção — a dona precisa ver o que corrigir,
      com o foco indo para o primeiro campo com erro.
- [ ] **Passo 3:** `revalidatePath` nas rotas da loja afetadas, não só no
      painel: criar produto muda a home, o catálogo e a categoria.

## Tarefa 6 — Ícones que faltam

**Arquivos:** modificar `src/components/ui/Icon.tsx`

- [ ] `plus`, `pencil`, `trash`, `image`, `check`, `grip`. Mesmo formato
      STROKE/FILL já usado, mesmo `viewBox`. Sem biblioteca de ícones — 29
      ícones desenhados à mão já estão lá e a consistência importa mais que a
      economia.

## Tarefa 7 — Formulário de produto e imagens

**Arquivos:** criar `ProdutoForm.tsx`, `GerenciadorDeImagens.tsx`,
`CampoDeFormulario.tsx`, `ConfirmarExclusao.tsx`,
`src/app/admin/produtos/novo/page.tsx`; modificar
`src/app/admin/produtos/[slug]/page.tsx`, `next.config.ts`

- [ ] **Passo 1:** liberar qualquer host `https` em `remotePatterns` e ajustar
      `img-src` na CSP. Documentar no próprio arquivo por que a lista deixou de
      ser fechada e o que isso passa a permitir.
- [ ] **Passo 2:** `GerenciadorDeImagens` — colar URL, preview ao vivo,
      `altText` obrigatório por imagem, subir/descer, remover. **A primeira da
      lista é a principal** — é o que `position` já significa no schema; um
      campo "principal" separado poderia contradizer a ordem.
- [ ] **Passo 3:** preview que falha precisa **dizer** que falhou. URL quebrada
      mostrando quadrado vazio é o pior caso: ela salva achando que deu certo.
- [ ] **Passo 4:** `ProdutoForm` compartilhado entre criar e editar. Campo de
      slug recolhido, com aviso de que o endereço muda.
- [ ] **Passo 5:** quando `podeEscrever()` é falso, o formulário renderiza
      desabilitado com o motivo — o tratamento que a tela já usa hoje.
- [ ] **Passo 6:** `ConfirmarExclusao` — diálogo que exige confirmação e diz o
      que vai acontecer ("volta como arquivado" vs "apaga de vez").

## Tarefa 8 — Lista de produtos

**Arquivos:** modificar `src/app/admin/produtos/page.tsx`

- [ ] Busca por nome reaproveitando `applyCatalogQuery`, que já sabe buscar.
- [ ] Filtro por categoria e por status (`draft`/`active`/`archived`), somados
      ao filtro de estoque que já existe.
- [ ] Botão "Novo produto" e ação de arquivar em cada linha.
- [ ] Estado vazio da busca que diga o que fazer, não só que não achou.

## Tarefa 9 — CRUD de categorias

**Arquivos:** modificar `src/app/admin/categorias/page.tsx`; criar
`CategoriaForm.tsx`

- [ ] Criar, editar e excluir sem perder as métricas que a tela já mostra.
- [ ] Excluir bloqueado quando há produto vinculado, com a contagem e o link
      para a lista já filtrada.
- [ ] Seletor de `iconKey` mostrando o ícone, não o nome dele.

## Tarefa 10 — Passada de design

- [ ] `impeccable` sobre as telas novas: hierarquia, densidade, foco visível,
      área de toque de 44px, estados de erro e de carregamento.
- [ ] Responsividade real: formulário e tabela em 375px, não só reduzidos.
- [ ] `axe` nas rotas novas, incluindo o diálogo de confirmação — foco preso,
      `aria-modal`, retorno do foco ao fechar.

## Tarefa 11 — Verificação e revisão

- [ ] `lint`, `build`, `npm test`, `npm run e2e` — saída real, não presumida.
- [ ] Suíte de escrita contra o Postgres do container.
- [ ] `e2e/admin-escrita.spec.ts`: entrar → criar → editar → arquivar, mais o
      caso que garante que **sem sessão não se escreve**.
- [ ] `code-review` do diff inteiro.
- [ ] `security-review`, com atenção a: a ação sem `exigirSessao()`, o cookie
      sem `httpOnly`, o host de imagem liberado, e o que a CSP passou a
      permitir.
- [ ] Derrubar o container e conferir que o painel volta ao comportamento de
      hoje sem `DATABASE_URL`.

---

## O que este plano deliberadamente NÃO faz

- **Upload de arquivo.** Sem conta de storage, a URL é o caminho honesto. O
  `GerenciadorDeImagens` fica com a interface pronta para receber upload como
  passo aditivo.
- **Múltiplas variações por produto.** O schema suporta; o formulário simples
  cria uma variação padrão. Quando a loja vender o mesmo perfume em 50ml e
  100ml, o editor de variações entra sem migration.
- **RBAC com perfis.** Senha única não distingue quem entrou. Auth.js continua
  na Fase 2, e o aviso na tela vai dizer isso.
- **Gestão de marcas.** Fora do pedido. `/admin/marcas` segue como está.
- **Publicar em produção com escrita ligada.** Depende da `DATABASE_URL` do
  Neon, que é decisão da dona.
