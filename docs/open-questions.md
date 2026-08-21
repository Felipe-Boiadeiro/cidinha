# Open Questions / Decisions Pending

> Toda incerteza identificada durante a análise dos materiais e da escrita
> desta documentação está listada aqui — nada foi resolvido por suposição
> silenciosa, conforme regra 8 da [Constitution](constitution.md). Itens sem
> informação disponível nos materiais são marcados `TBD — To Be Defined`.
>
> **Varredura de 2026-08-20:** 10 dos 25 itens foram fechados com evidência —
> a própria implementação os respondeu, como a Fase 1 previa que aconteceria.
> As perguntas ficam registradas com a resposta ao lado; apagá-las esconderia
> por que a dúvida existiu.

---

## ⚠️ O que só a dona da loja pode responder

Esta seção existe para ser levada a ela. Nenhuma decisão técnica destrava
estes itens — todos dependem de informação de negócio.

| # | Pergunta, em linguagem direta | Trava o quê |
|---|---|---|
| 1 | Você já tem conta no Mercado Pago? As taxas e o prazo de repasse foram combinados? | Checkout (Fase 3) |
| 2 | Já tem conta no Melhor Envio, ou vai fechar com uma transportadora direto? | Cálculo de frete (Fase 3) |
| 3 | Quem é a cliente típica? Idade, quanto costuma gastar, o que ela compra mais | Direção de conteúdo e campanhas |
| 5 | **Qual é a lista oficial de marcas que a loja vende?** Hoje o site mostra marcas de exemplo | Catálogo real (Fase 2) |
| 6 | Qual a política de troca e devolução? Prazo, quem paga o frete de volta | Página institucional obrigatória por lei |
| 14 | "Você também pode gostar": quer que sugira por categoria, por marca, ou os que você quer empurrar? | Página de produto |
| 16 | Alguém além de você vai usar o painel? Essa pessoa pode ver pedidos e clientes, ou só estoque? | Permissões (Fase 2) |
| 17 | Que números você quer ver no relatório? Vendas por período, produto mais vendido, ticket médio? | Relatórios (Fase 5) |
| 18 | Como a cliente pede para excluir a conta e os dados dela? (exigência da LGPD) | Conformidade legal |
| 19 | Quantos produtos você pretende ter no catálogo daqui a um ano? | Decide se a busca do Postgres basta ou precisa de ferramenta dedicada |
| 21 | Instagram: quer o feed aparecendo no site, ou só um link para o perfil? | Feed ao vivo exige app registrado no Meta |
| 22 | De qual e-mail devem sair as confirmações de pedido? | E-mails transacionais (Fase 3) |
| 23 | Você já usa Google Analytics ou Meta Pixel? Tem as contas? | Medição (Fase 5) |

---

## Negócio / comercial

| # | Questão | Por que importa | Status |
|---|---|---|---|
| 1 | Contrato/taxas do Mercado Pago já foram negociados? | [ADR-005](architecture/decisions.md#adr-005-gateway-de-pagamento) recomenda Mercado Pago tecnicamente, mas custo/prazo de repasse é decisão de negócio | `TBD` |
| 2 | Contrato do Melhor Envio (ou transportadora direta) já existe? | [ADR-006](architecture/decisions.md#adr-006-cálculo-e-contratação-de-frete) depende de conta ativa na plataforma | `TBD` |
| 3 | Faixa etária, renda e comportamento de compra exatos do público-alvo | O SDD infere o público a partir do tom visual/verbal da marca, mas não há pesquisa de público formalizada | `TBD` |
| 4 | Valor de R$199 para frete grátis e cupom `BEMVINDA10` são definitivos ou apenas exemplos de mockup? | Afetava `StoreSettings.freeShippingThreshold` e a régua de cupons | ✅ **RESOLVIDO 2026-08-20:** nenhum dos dois existe. Removidos do site; campo removido do schema pela migration `20260820125717`. Travado por `e2e/promessas.spec.ts` |
| 5 | Quais marcas efetivamente serão vendidas (lista oficial)? | Materiais mostram Lancôme e Natura apenas como exemplo de mockup | `TBD` — **bloqueia o catálogo real** |
| 6 | Política de troca/devolução | Citada como página institucional no SDD, mas sem conteúdo definido | `TBD` |

## Design / UX

| # | Questão | Por que importa | Status |
|---|---|---|---|
| 7 | Mockups mobile/tablet | Só existia mockup desktop da Home | ✅ **RESOLVIDO 2026-08-20:** responsividade mobile-first implementada e documentada em [Design System §6](design-system/design-system.md#6-responsividade), com o comportamento de cada breakpoint descrito. Verificada por 85 casos E2E em viewport mobile |
| 8 | Composição das seções abaixo da dobra da Home | `Home.jpg` cobria apenas header + Hero | ✅ **RESOLVIDO 2026-08-20:** seções construídas e no ar — benefícios, categorias, destaques, faixa editorial, marcas, institucional, rodapé |
| 9 | Componentes sem mockup dedicado: Select, Modal, Drawer, Header completo, Footer, Navbar, painel de Filter | Precisavam ser desenhados seguindo os tokens | ✅ **RESOLVIDO 2026-08-20**, com uma ressalva: `SortSelect`, `ProductFilters` (drawer com `role="dialog"`), `Header` (drawer mobile com Escape e devolução de foco), `Footer` e `Navbar` existem. **Não existe** um `Modal` genérico reutilizável — o padrão de diálogo vive dentro de `ProductFilters`. Extrair só quando houver segundo uso |
| 10 | Escala numérica exata de tipografia | O kit de UI mostrava hierarquia, não valores | ✅ **RESOLVIDO 2026-08-20:** [Design System §2](design-system/design-system.md#2-tipografia), seção "Escala numérica — definida na implementação (Fase 1)" |
| 11 | Escala de espaçamento | Não havia escala explícita nos materiais | ✅ **RESOLVIDO 2026-08-20:** [Design System §2](design-system/design-system.md#2-tipografia), seção "Espaçamento — definido na implementação (Fase 1)" |
| 12 | Cores funcionais exatas (sucesso, erro) | Vistas no kit de UI sem HEX explícito | ✅ **RESOLVIDO 2026-08-20:** `--color-success-700` `#3D5A38` (7.21:1 sobre creme) e `--color-error-700` `#9C3327` (6.72:1). Contraste **medido**, não estimado |
| 13 | Breakpoints exatos | A proposta seguia convenção Tailwind, sem confirmação | ✅ **RESOLVIDO 2026-08-20:** tabela `xs`/`sm`/`md`/`lg`/`xl`/`2xl` em [Design System §6](design-system/design-system.md#6-responsividade), com o que muda em cada um. Aplicados em `globals.css` |

> **Nota histórica sobre 7–13:** foram registradas como lacunas de
> especificação visual, não bloqueios, com a promessa de que seriam resolvidas
> na Fase 1 "por decisão fundamentada da implementação, documentadas de volta
> no Design System". Foi o que aconteceu. Cada valor continua marcado como
> decisão da implementação e **segue sujeito a validação** — resolvido não
> significa imutável.

## Produto / domínio

| # | Questão | Por que importa | Status |
|---|---|---|---|
| 14 | Critério exato de "produtos relacionados" | Afeta a recomendação na página de produto | `TBD` — **decisão provisória em uso:** mesma categoria, ordenado por disponibilidade em estoque. Ordenar por nota deixou de fazer sentido quando as notas fictícias saíram: sem avaliação todos empatam e o resultado vira ordem de inserção disfarçada de ranking |
| 15 | Avaliações exigem moderação antes de publicar? | Modelado com `status` (`pending`/`approved`/`rejected`) por precaução | `TBD` — a estrutura está pronta (enum `ReviewStatus` no schema, filtro por `approved` em `src/modules/reviews/`). Falta só a política: publica direto ou passa por você? |
| 16 | Granularidade de permissões além de `staff`/`admin` | Ex.: staff só de estoque vs. de atendimento | `TBD` |
| 17 | Métricas exatas do relatório administrativo | O escopo pede "relatórios" sem especificar quais | `TBD` |
| 18 | Exclusão de conta / portabilidade de dados (LGPD) | Requisito legal, não detalhado no escopo | `TBD` — **atenção:** é obrigação legal, não item opcional |
| 19 | Critério objetivo de migração de busca Postgres → Meilisearch | [ADR-008](architecture/decisions.md#adr-008-estratégia-de-busca) pede um gatilho definido antes do lançamento | `TBD` |

## Integrações

| # | Questão | Por que importa | Status |
|---|---|---|---|
| 20 | WhatsApp: apenas link `wa.me` ou API oficial? | Afeta escopo da Fase 5 e custo (API oficial é paga) | ✅ **RESOLVIDO 2026-08-20:** link `wa.me` implementado e no ar, com o número real `5562992363052` em variável de ambiente. A API oficial não se justifica sem necessidade de mensagem automatizada. Reabrir só se ela pedir atendimento automatizado |
| 21 | Instagram: feed ao vivo (Graph API) ou link para o perfil? | Graph API exige app registrado no Meta e token | `TBD` — o campo existe e está oculto até haver o @ |
| 22 | Provedor de e-mail transacional | Necessário para confirmação de pedido e redefinição de senha | `TBD` |
| 23 | Ferramenta de analytics (Google Analytics, Meta Pixel, ambos?) | Necessário para medir aquisição/conversão | `TBD` |

## Assets

| # | Questão | Por que importa | Status |
|---|---|---|---|
| 24 | Logo em SVG ou PNG transparente | Os arquivos originais em `D:\projeto_cidinha\logos` eram JPG com fundo creme sólido — impossível aplicar sobre o rodapé vinho | ✅ **RESOLVIDO 2026-08-20:** `public/brand/logo-completa.png` é RGBA 720×446 **com canal alfa**, junto de `simbolo.png` e `icone-app.png`. O bloqueio parcial da Fase 1 citado em [ADR-012](architecture/decisions.md#adr-012-estratégia-de-assets-visuais-na-fase-inicial) caiu. Um SVG ainda seria melhor para retina, mas não é bloqueio |
| 25 | Fotografia própria do catálogo | A Fase 1 usa fotografia de banco com licença livre | ✅ Decidido para a Fase 1 — ver [ADR-012](architecture/decisions.md#adr-012-estratégia-de-assets-visuais-na-fase-inicial). Substituição pela fotografia real **não deve exigir alteração de layout**. Segue pendente de execução quando as fotos existirem |

---

## Como resolver

Itens de negócio (1, 2, 3, 5, 6) bloqueiam principalmente as Fases 3 e 5.
Itens de produto/domínio (14–19) podem ser resolvidos incrementalmente durante
as Fases 2–4 sem travar o desenvolvimento — com uma exceção: **o item 18 é
obrigação legal** e precisa de resposta antes de a loja receber dado real de
cliente.

O item 5 (lista oficial de marcas) é o de maior impacto prático hoje: sem ele
o catálogo continua sendo demonstração.
