# Auditoria de Performance e SEO

**Ferramenta:** Lighthouse 12, contra o **build de produção** (`next start`),
não o dev server — o dev server tem overhead de compilação que distorce a
medição.
**Metas:** [SDD §13](../sdd.md#13-performance) — LCP < 2.5s, INP < 200ms,
CLS < 0.1

## Resultado

| Rota | Performance | Acessibilidade | SEO | Boas práticas |
|---|---|---|---|---|
| Home | **97** | 100 | 69¹ | 100 |
| Catálogo | 91 | 100 | 69¹ | 100 |
| Produto | 97 | 100 | 69¹ | 100 |

¹ Ver "Sobre o SEO 69" abaixo — é resultado de uma decisão deliberada, não
de um defeito.

### Core Web Vitals

| Métrica | Home | Catálogo | Produto | Meta | Situação |
|---|---|---|---|---|---|
| LCP | 2639ms | 3440ms | 2642ms | < 2500ms | ⚠️ acima |
| CLS | **0.000** | 0.000 | 0.000 | < 0.1 | ✅ |
| TBT | 30ms | 38ms | 34ms | — | ✅ |

**CLS zero nas três rotas.** É consequência direta de duas decisões: todo
contêiner de imagem tem proporção fixa (`aspect-square`, `aspect-4/5`), e as
fontes são auto-hospedadas pelo `next/font` com fallback declarado — nada
empurra o layout depois que ele pinta.

## Correção aplicada: LCP

**Diagnóstico:** o elemento LCP é a imagem do hero, que vem de
`images.unsplash.com`. Sem `preconnect`, o navegador só inicia DNS + TCP +
TLS **depois** de encontrar a URL no HTML — atraso que entra inteiro no LCP.
O Lighthouse também apontou 44 KiB de imagem maior que o necessário.

**O que foi feito:**
1. `preconnect` e `dns-prefetch` para `images.unsplash.com` no `<head>`
2. Hero reduzido de 1400×1300 q85 para 1100×1030 q80 — ainda acima do
   tamanho de exibição (≈790px no desktop), com margem para telas retina

**Resultado:** LCP na Home de **3207ms → 2639ms** (−18%), Performance de
93 → 97.

## O que ainda falta para a meta e por quê

Restam 139ms acima dos 2500ms na Home, e o catálogo está em 3440ms. A causa
é a mesma: **as imagens vêm de um domínio de terceiros que não controlamos**,
sem CDN nosso, sem cabeçalho de cache nosso e sem escolha de região.

Isso se resolve sozinho quando as imagens migrarem para o **Cloudflare R2**
com a Vercel na frente ([ADR-007](../architecture/decisions.md#adr-007-armazenamento-de-imagens)),
já previsto para a Fase 2. Otimizar mais agora seria ajustar o desempenho de
um asset provisório que vai ser substituído.

**Não vale antecipar.** O que vale é a régua: quando as imagens próprias
entrarem, esta auditoria roda de novo e a meta passa a ser cobrável.

Uma ressalva de método: medição em `localhost` mede rede local mais o
terceiro. O número real de produção depende de CDN, região e da conexão de
quem acessa — a comparação **antes/depois** acima é confiável; o valor
absoluto, menos.

## Sobre o SEO 69

A **única** auditoria de SEO que falha é *"Page is blocked from indexing"*.
Todas as demais passam: título único por rota, meta description, canonical,
Open Graph, dados estruturados válidos, hierarquia de headings, links
rastreáveis, viewport.

O bloqueio é **intencional**: enquanto o catálogo for de demonstração —
produtos, preços e avaliações fictícios sob nomes de marcas reais — o site
não pode ser indexado. Ver `src/lib/site.ts` e a decisão registrada no
commit de SEO por ambiente.

Quando a loja for real, basta definir `NEXT_PUBLIC_ALLOW_INDEXING=true` no
deploy e o `robots.txt` passa a liberar o rastreamento. A pontuação de SEO
vai a 100 sem nenhuma outra mudança.

**Portanto: não trate o 69 como dívida técnica.** Trate como sinal de que a
proteção contra indexação prematura está funcionando.

## Como reproduzir

```bash
npm run build && npx next start -p 3100
```

```bash
npx lighthouse http://localhost:3100/ --only-categories=performance,seo,accessibility,best-practices --chrome-flags="--headless=new"
```

## Próximas verificações (Fase 2)

- Repetir a auditoria com as imagens no R2 e cobrar a meta de LCP
- Medir INP com interação real (filtros, galeria) — o Lighthouse em modo
  navegação não produz INP
- Medir com dados de campo (Vercel Analytics) em vez de laboratório, que é
  o que de fato reflete a experiência de quem compra
