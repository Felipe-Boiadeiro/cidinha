# Open Questions / Decisions Pending

> Toda incerteza identificada durante a análise dos materiais e da escrita
> desta documentação está listada aqui — nada foi resolvido por suposição
> silenciosa, conforme regra 8 da [Constitution](constitution.md). Itens sem
> informação disponível nos materiais são marcados `TBD — To Be Defined`.

## Negócio / comercial

| # | Questão | Por que importa | Status |
|---|---|---|---|
| 1 | Contrato/taxas do Mercado Pago já foram negociados? | [ADR-005](architecture/decisions.md#adr-005-gateway-de-pagamento) recomenda Mercado Pago tecnicamente, mas custo/prazo de repasse é decisão de negócio | `TBD` |
| 2 | Contrato do Melhor Envio (ou transportadora direta) já existe? | [ADR-006](architecture/decisions.md#adr-006-cálculo-e-contratação-de-frete) depende de conta ativa na plataforma | `TBD` |
| 3 | Faixa etária, renda e comportamento de compra exatos do público-alvo | O SDD infere o público a partir do tom visual/verbal da marca, mas não há pesquisa de público formalizada | `TBD` |
| 4 | Valor de R$199 para frete grátis e cupom `BEMVINDA10` são definitivos ou apenas exemplos de mockup? | Afetava `StoreSettings.freeShippingThreshold` e a régua de cupons | **RESOLVIDO 2026-08-20:** nenhum dos dois existe. A loja não oferece frete grátis por valor mínimo nem cupom de boas-vindas. Ambos removidos do site, e o campo removido do schema. |
| 5 | Quais marcas efetivamente serão vendidas (lista oficial)? | Materiais mostram Lancôme e Natura apenas como exemplo de mockup | `TBD` |
| 6 | Política de troca/devolução | Citada como página institucional no SDD, mas sem conteúdo definido | `TBD` |

## Design / UX

| # | Questão | Por que importa | Status |
|---|---|---|---|
| 7 | Mockups mobile/tablet | Só existe mockup desktop da Home; proposta de responsividade em [Design System §6](design-system/design-system.md#6-responsividade) é inferência de engenharia, não extração direta do material | `TBD` |
| 8 | Composição das seções abaixo da dobra da Home (categorias, produtos em destaque, marcas, institucional, Instagram, footer) | `Home.jpg` cobre apenas header + Hero; seções citadas no escopo do usuário não têm mockup | `TBD` |
| 9 | Componentes sem mockup dedicado: Select, Modal, Drawer, Header completo, Footer, Navbar completa, painel de Filter | Precisam ser desenhados na implementação seguindo os tokens já documentados, mas sem referência visual direta | `TBD` |
| 10 | Escala numérica exata de tipografia (tamanhos em px/rem, pesos numéricos, line-height, letter-spacing) | O kit de UI mostra a hierarquia visual mas não os valores numéricos exatos | `TBD` |
| 11 | Escala de espaçamento (grid/spacing scale) | Não há grid ou escala de espaçamento explícita nos materiais | `TBD` |
| 12 | Cores funcionais exatas (verde de sucesso, vermelho de erro) | Vistas nos estados de toast/input do kit de UI, mas sem HEX explícito | `TBD` |
| 13 | Breakpoints exatos (valores em px) | Proposta em [Design System §6](design-system/design-system.md#6-responsividade) segue convenção comum (Tailwind), não confirmação do time de design | Proposto, aguardando validação |

> **Nota sobre os itens 7–13:** são lacunas de especificação visual, não
> bloqueios. Serão resolvidas na Fase 1 por decisão fundamentada da
> implementação (escala tipográfica, escala de espaçamento, breakpoints,
> cores funcionais, composição das seções sem mockup), **documentadas de
> volta no [Design System](design-system/design-system.md)** conforme forem
> definidas. Cada valor definido dessa forma fica explicitamente marcado como
> decisão da implementação, sujeito a validação do time de design.

## Assets

| # | Questão | Por que importa | Status |
|---|---|---|---|
| 24 | **Logo em SVG ou PNG transparente** | Os 3 arquivos em `D:\projeto_cidinha\logos` são JPG com fundo creme sólido — impossível aplicar sobre o footer vinho e sem nitidez em retina. Nenhuma reprodução da logo será criada pela implementação | ⏳ **Bloqueio parcial da Fase 1** — responsável do projeto irá fornecer o arquivo; até lá o header usa espaço reservado com as dimensões e a área de proteção corretas. Ver [ADR-012](architecture/decisions.md#adr-012-estratégia-de-assets-visuais-na-fase-inicial) |
| 25 | Fotografia própria do catálogo (produtos, hero) | Fase 1 usa fotografia de banco com licença livre (Unsplash/Pexels), na direção estética extraída da referência. Deve ser substituída pela fotografia real quando existir | ✅ Decidido para a Fase 1 — ver [ADR-012](architecture/decisions.md#adr-012-estratégia-de-assets-visuais-na-fase-inicial); substituição futura não deve exigir alteração de layout |

## Produto / domínio

| # | Questão | Por que importa | Status |
|---|---|---|---|
| 14 | Critério exato de "produtos relacionados" (além de mesma categoria + popularidade) | Afeta algoritmo de recomendação na página de produto | `TBD` |
| 15 | Avaliações (`Review`) exigem moderação antes de publicar? | Modelado com campo `status` (`pending/approved/rejected`) por precaução, mas política de moderação não confirmada | `TBD` |
| 16 | Granularidade de permissões administrativas além de `staff`/`admin` | Ex.: staff só de estoque vs. staff de atendimento — não há requisito detalhado | `TBD` |
| 17 | Métricas exatas do relatório administrativo | Seção 5 do escopo pede "relatórios" sem especificar quais métricas além de vendas/produtos mais vendidos | `TBD` |
| 18 | Mecanismo de exclusão de conta / portabilidade de dados (LGPD) | Requisito legal, não detalhado no escopo original | `TBD` |
| 19 | Critério objetivo de migração de busca Postgres → Meilisearch | [ADR-008](architecture/decisions.md#adr-008-estratégia-de-busca) recomenda definir um gatilho (nº de produtos ou latência) antes do lançamento | `TBD` |

## Integrações

| # | Questão | Por que importa | Status |
|---|---|---|---|
| 20 | WhatsApp: apenas link `wa.me` ou API oficial (mensagens automatizadas)? | Afeta escopo da Fase 5 do [Roadmap](roadmap.md) e custo (API oficial é paga) | `TBD` |
| 21 | Instagram: feed ao vivo (Graph API) ou apenas link para o perfil? | Graph API exige app registrado no Meta e token — decisão de esforço vs. benefício | `TBD` |
| 22 | Provedor de e-mail transacional | Necessário para confirmação de pedido, redefinição de senha — nenhum provedor foi escolhido ainda | `TBD` |
| 23 | Ferramenta de analytics (Google Analytics, Meta Pixel, ambos?) | Necessário para medir aquisição/conversão, não decidido | `TBD` |

## Como resolver

Cada item acima deve ser respondido pelo responsável do projeto (negócio) ou
validado com o time de design/produto antes do início da fase do
[Roadmap](roadmap.md) que ele afeta. Itens de negócio (1–6) bloqueiam
principalmente a Fase 3 e 5; itens de design (7–13) devem ser resolvidos
antes ou durante a Fase 1; itens de produto/domínio (14–19) podem ser
resolvidos incrementalmente durante as Fases 2–4 sem bloquear o início do
desenvolvimento.
