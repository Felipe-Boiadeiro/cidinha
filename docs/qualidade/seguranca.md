# Revisão de segurança — 2026-08-20

Auditoria da superfície existente, contra [SDD §15](../sdd.md#15-segurança).

**Escopo real desta revisão.** A loja hoje não tem autenticação, formulário que
grave dados, banco de dados nem dado pessoal em trânsito. A maior parte do que
o SDD §15 define — RBAC, sessão, CSRF, rate limiting, idempotência de webhook,
LGPD — não tem código correspondente para revisar. **Esta auditoria precisa ser
refeita quando a Fase 2 entrar**; ela não substitui a revisão que o roadmap
prevê para depois da autenticação.

---

## Corrigido nesta revisão

### 1. Ausência total de cabeçalhos de segurança — *corrigido*

A aplicação não enviava nenhum cabeçalho de segurança. O SDD §15 cita CSP
explicitamente como defesa contra XSS, e não havia CSP.

Passaram a ser enviados em toda rota (`next.config.ts`):

| Cabeçalho | O que impede |
|---|---|
| `Content-Security-Policy` | carregar script de origem externa; enviar dados a endpoint de terceiro; embutir a loja em iframe alheio |
| `X-Content-Type-Options: nosniff` | o navegador adivinhar o tipo e executar como script algo servido como imagem |
| `Referrer-Policy: strict-origin-when-cross-origin` | vazar a URL completa (com termo de busca e filtros) ao sair do site |
| `X-Frame-Options: DENY` | clickjacking em navegador antigo, que ignora `frame-ancestors` |
| `Permissions-Policy` | acesso a câmera, microfone, localização e API de pagamento |

**Limitação declarada:** `script-src` usa `'unsafe-inline'`, porque o Next
injeta scripts inline de hidratação sem nonce. Uma política estrita exige gerar
nonce por requisição em middleware, o que tornaria dinâmicas as 18 páginas de
produto hoje pré-renderizadas — e são elas que dependem de
`dynamicParams = false` para devolver 404 de verdade. **A CSP atual não bloqueia
XSS inline.** O que ela bloqueia: script de origem externa, exfiltração via
`connect-src`, e enquadramento em iframe. A política estrita fica para a Fase 2,
quando o middleware de autenticação já existir.

### 2. JSON-LD serializado sem escape — *corrigido*

Quatro pontos (`Breadcrumb`, home, FAQ, página de produto) montavam
`dangerouslySetInnerHTML` com `JSON.stringify` cru.

O navegador procura a sequência `</script>` no texto bruto **antes** de
interpretar o JSON. Um valor contendo essa sequência encerraria a tag mais cedo
e o resto seria lido como HTML.

**Não era explorável hoje** — todos os valores vinham do seed, que é código. Mas
os campos envolvidos são nome do produto, descrição e trilha de navegação:
exatamente o conteúdo que na Fase 2 passa a vir do banco e do painel
administrativo. Corrigido agora porque custa uma linha e a fonte dos dados muda
sem que ninguém se lembre deste arquivo. Ver `src/lib/json-ld.ts`.

---

## Aceito com risco declarado

### 3. `/admin` acessível sem autenticação

A rota inteira é pública no deploy de demonstração. Já registrado no roadmap e
com aviso permanente na própria tela.

**Por que o risco é baixo hoje:** os dados são fictícios, o painel é somente
leitura (o formulário está desabilitado), não há ação destrutiva, e a rota é
`noindex` além do `robots.txt` bloquear o site inteiro.

**Quando deixa de ser aceitável:** no instante em que existir dado real de
cliente ou pedido. O RBAC depende de Auth.js (Fase 2) e é pré-requisito de
qualquer publicação com dado verdadeiro — não é item de polimento.

---

## Verificado e sem achado

| Área | Resultado |
|---|---|
| Dependências | `npm audit`: **0 vulnerabilidades** — ver nota sobre `deepmerge-ts` abaixo |
| Segredos no repositório | nenhum arquivo `.env` versionado; `.env*` no `.gitignore` |
| `eval` / `innerHTML` | nenhuma ocorrência fora dos quatro JSON-LD já tratados |
| Entrada do usuário refletida | o termo de busca é renderizado como texto por React, que escapa; não entra em nenhum JSON-LD |
| Parâmetros de URL | `sort` é validado contra lista fechada; faixa de preço é resolvida por busca em constante, valor desconhecido vira filtro vazio; marca e categoria filtram arrays em memória, sem interpolação |
| `localStorage` (favoritos) | leitura protegida por `try/catch`, `Array.isArray` e filtro de tipo — conteúdo adulterado não quebra a página |
| Hosts de imagem | `remotePatterns` restrito a `images.unsplash.com`, sem curinga de host |
| Indexação | `robots.txt` bloqueia o site inteiro enquanto `NEXT_PUBLIC_ALLOW_INDEXING` não for `true` |

### Nota — `deepmerge-ts` (introduzida e resolvida na mesma revisão)

Instalar o Prisma 7 trouxe 3 vulnerabilidades altas por uma cadeia transitiva:
`@prisma/client` → `prisma` → `@prisma/config` → `deepmerge-ts@7.1.5`
([GHSA-ggr8-5vv4-36mx](https://github.com/advisories/GHSA-ggr8-5vv4-36mx):
esgotamento de pilha ao mesclar grafos recursivos).

`@prisma/client` é dependência de **produção**, então a cadeia entrava na
árvore publicada — não dava para tratar como problema só de desenvolvimento.

A correção sugerida pelo npm era rebaixar o Prisma para 6.12 (major para trás).
Em vez disso, foi fixada a versão corrigida por `overrides` no `package.json`:

```json
"overrides": { "deepmerge-ts": "^8.0.0" }
```

Verificado depois da troca: `prisma validate` passa e `prisma migrate diff`
continua gerando as 20 tabelas. `npm audit` voltou a 0.

---

## Pendente — depende da Fase 2

Sem código correspondente hoje; entram na revisão seguinte.

- RBAC `staff`/`admin` em middleware para toda rota `/admin`
- Sessão `httpOnly` + `secure`, expiração e invalidação no logout
- Validação de schema (Zod) em toda entrada de API
- Sanitização de conteúdo gerado por usuário — **o comentário de `Review` já é
  renderizado como texto por React (escapado); a sanitização passa a importar
  se algum dia esse campo aceitar formatação**
- CSRF em formulários sensíveis
- Rate limiting via Redis em login, checkout e cupom
- Idempotência do webhook de pagamento por `externalReferenceId`
- CSP estrita com nonce, substituindo `'unsafe-inline'`
- Logs de ação sensível com ator e timestamp
