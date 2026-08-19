# Fase 1 — Fundação + Vitrine — Plano de Implementação

**Escopo:** [ADR-011](../architecture/decisions.md#adr-011-redefinição-do-escopo-da-fase-1-fundação--vitrine)
**Objetivo:** Home completa, responsiva e visualmente convincente da Cidinha
Multimarcas, sobre uma fundação técnica alinhada ao SDD — sem banco de dados.

**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS
([ADR-001](../architecture/decisions.md#adr-001-estratégia-de-renderização-do-frontend))

## Restrições globais

- Paleta oficial (6 HEX) é imutável — ver [Design System §1](../design-system/design-system.md#1-cores)
- `--color-olive-600` e `--color-rose-600` nunca como cor de texto normal
  (falham WCAG AA — ver [Validação de contraste](../design-system/design-system.md#validação-de-contraste))
- Playfair Display (títulos) + Montserrat (corpo/UI), sem exceção
- Mobile-first; mobile não é redução do desktop
- Nenhuma reprodução da logo ([ADR-012](../architecture/decisions.md#adr-012-estratégia-de-assets-visuais-na-fase-inicial))
- Todo asset provisório registrado em `ASSETS.md`

## Tarefas

| # | Tarefa | Entregável verificável |
|---|---|---|
| 1 | Scaffold Next.js + TS + Tailwind + ESLint | `npm run build` passa |
| 2 | Tokens do Design System (cores, tipografia, espaçamento, breakpoints) no Tailwind + CSS vars | Tokens aplicáveis via classe utilitária |
| 3 | Fontes (Playfair Display + Montserrat) via `next/font` com `display: swap` | Sem FOIT, sem CLS |
| 4 | Ícones SVG inline no estilo outline do kit (sem biblioteca pesada) | Componente `Icon` tipado |
| 5 | Componentes base: `Button`, `Badge`, `Input`, `Card` | Todas as variantes do kit de UI |
| 6 | Camada de dados: tipos do Domain Model + seed em memória | Tipos idênticos a `Product`/`ProductVariant`/`Brand`/`Category` |
| 7 | `AnnouncementBar` + `Header` (nav, busca, conta/favoritos/carrinho) | Responsivo, drawer no mobile |
| 8 | `Hero` | Composição editorial, 2 CTAs, badge de parcelamento |
| 9 | `BenefitsSection` | 4 benefícios, card sobreposto ao hero |
| 10 | `CategoryShowcase` | Categorias com ícone circular |
| 11 | `ProductCard` + `ProductGrid` (destaques) | Badge, favorito, preço, parcelamento, avaliação, CTA |
| 12 | `PromotionBanner` | Seção de promoções |
| 13 | `BrandSection` | Marcas da loja |
| 14 | `InstitutionalSection` | Confiança / curadoria / proximidade |
| 15 | `Footer` | Navegação, atendimento, social, pagamento, políticas |
| 16 | SEO base: metadata, Open Graph, HTML semântico | `<title>`, OG tags, headings hierárquicos |
| 17 | `ASSETS.md` + verificação final (lint, typecheck, build) | Tudo verde |

## Definição de pronto

`npm run lint`, `npx tsc --noEmit` e `npm run build` passam; console limpo;
responsividade verificada em 375 / 768 / 1024 / 1440; implementação revisada
contra SDD e Design System.
