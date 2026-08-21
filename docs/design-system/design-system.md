# Design System — Cidinha Multimarcas

> Extraído integralmente da análise visual de `D:\projeto_cidinha\design` e
> `D:\projeto_cidinha\logos`. Todos os valores abaixo (HEX, fontes, nomes de
> elementos) vêm diretamente dos materiais oficiais fornecidos — nenhum valor
> foi inventado. Onde um valor não pôde ser determinado com precisão a partir
> das imagens (ex.: escala numérica exata de espaçamento em px), isso é
> marcado como `TBD`.

Arquivos-fonte analisados:

| Arquivo | Conteúdo |
|---|---|
| `logos/99955a78-...jpg` | Logo principal (símbolo + wordmark "Cidinha" + tagline) |
| `logos/20592d71-...jpg` | Símbolo (ícone/favicon, fundo vinho, cantos arredondados) |
| `logos/9b270d57-...jpg` | Símbolo isolado, fundo creme |
| `design/39a70619-...jpg` | Folha de elementos da marca (símbolo, elementos gráficos, selos) |
| `design/d79160f3-...jpg` | Kit de UI (botões, inputs, seletores, ícones, cards, badges, estados, tipografia) |
| `design/fbffa923-...jpg` | Paleta de cores oficial com HEX |
| `design/Home.jpg` | Mockup completo da Home |

---

## 1. Cores

### Camada Primitive (valores brutos, extraídos da paleta oficial)

Os HEX abaixo são os valores **oficiais**, lidos diretamente de
`design/fbffa923-...jpg`. Eles coincidem exatamente com os valores de
referência já usados neste projeto — não há divergência a resolver.

| Token primitivo | HEX | Descrição visual |
|---|---|---|
| `--color-wine-900` | `#5A1D33` | Vinho — cor de marca principal |
| `--color-rose-600` | `#C6866B` | Rosé queimado |
| `--color-coral-400` | `#F2A98B` | Coral claro |
| `--color-cream-50` | `#F7EFE6` | Creme |
| `--color-olive-600` | `#7E8A6D` | Verde oliva |
| `--color-brown-900` | `#362A26` | Marrom escuro |
| `--color-rose-800` | `#8E604D` *(derivado, definido na auditoria de acessibilidade)* | Rosé escurecido — obrigatório quando o tom rosé precisa ser **lido como texto**; o rosé oficial mede 2.79:1 e falha. 4.99:1 sobre creme. Ver [Auditoria de Acessibilidade](../qualidade/acessibilidade.md) |
| `--color-olive-800` | `#555D4A` *(derivado, não está nos materiais originais)* | Verde-oliva escurecido — criado nesta revisão exclusivamente para uso como **texto/fundo de texto**, onde `--color-olive-600` falha contraste (ver [Validação de contraste](#validação-de-contraste) abaixo). Precisa de confirmação do time de design antes da implementação — ver [Open Questions](../open-questions.md) |

Cores adicionais observadas nos materiais de UI/Home, sem HEX explícito nos
arquivos (extraídas visualmente, precisam de confirmação — ver
[Open Questions](../open-questions.md)):

| Token primitivo | HEX aproximado | Onde aparece |
|---|---|---|
| `--color-cream-25` | `#FDF6EF` (aprox.) | Background geral da Home (mais claro que o creme da paleta) |
| `--color-wine-800` | `#6E2440` (aprox.) | Barra promocional do topo da Home |
| `--color-success-700` | `#3D5A38` *(definido na Fase 1)* | Toast/mensagem de sucesso — 7.21:1 sobre o fundo creme. Escolhido para harmonizar com a paleta quente em vez de um verde genérico |
| `--color-success-50` | `#EAF0E6` *(definido na Fase 1)* | Fundo do toast de sucesso |
| `--color-error-700` | `#9C3327` *(definido na Fase 1)* | Estado de erro em input e toast — 6.72:1 sobre creme; vermelho quente, próximo do vinho da marca |
| `--color-error-50` | `#FBEAE6` *(definido na Fase 1)* | Fundo do toast de erro |

> **Regra:** verde de sucesso e vermelho de erro são cores **funcionais**,
> não cores de marca — não devem ser confundidas com o verde-oliva (marca) ou
> usadas fora de contextos de feedback de sistema.

### Camada Semantic (papel de cada cor no produto)

| Token semântico | Mapeia para | Uso |
|---|---|---|
| `--color-brand-primary` | `--color-wine-900` | Marca, texto de destaque, botão primário, logo wordmark |
| `--color-brand-accent` | `--color-coral-400` | CTAs secundários, badges de oferta, ícones de destaque |
| `--color-brand-secondary` | `--color-rose-600` | Elementos de apoio, hover states, detalhes gráficos |
| `--color-brand-tertiary` | `--color-olive-600` | Botões terciários ("Ver detalhes"), badge "Frete grátis", elemento folha |
| `--color-surface` | `--color-cream-50` / `--color-cream-25` | Background de página, cards |
| `--color-ink` | `--color-brown-900` | Texto de corpo, ícones neutros |
| `--color-feedback-success` | `--color-success-green` | Toast/mensagem de sucesso |
| `--color-feedback-error` | `--color-error-red` | Toast/mensagem de erro, borda de input inválido |

### Validação de contraste

Os pares abaixo foram calculados (razão de contraste WCAG, não estimados)
contra o fundo `--color-cream-50` (`#F7EFE6`), que é o background padrão da
loja:

| Par (texto / fundo) | Contraste | Resultado |
|---|---|---|
| `--color-wine-900` texto sobre creme | 11.12:1 | ✅ Passa texto normal (≥4.5:1) |
| `--color-brown-900` texto sobre creme | 12.17:1 | ✅ Passa texto normal |
| creme texto sobre `--color-wine-900` (botão primário) | 11.12:1 | ✅ Passa texto normal |
| `--color-wine-900` texto sobre `--color-coral-400` (botão secundário) | 6.53:1 | ✅ Passa texto normal |
| `--color-brown-900` texto sobre `--color-coral-400` | 7.14:1 | ✅ Passa texto normal |
| creme texto sobre `--color-coral-400` | 1.70:1 | ❌ **Falha até para texto grande** — nunca usar |
| `--color-olive-600` como texto, sobre creme **ou** coral | 3.21–3.66:1 | ⚠️ Só passa para texto grande/negrito (≥18pt); **falha em texto normal/pequeno** |
| creme texto sobre `--color-olive-800` (variante escurecida) | 6.05:1 | ✅ Passa texto normal |
| `--color-rose-600` × creme, nas duas direções | 2.63:1 | ❌ **Falha até o limiar de 3:1 de componente não-textual** — nunca usar como par texto/fundo |

**Regras derivadas desta validação:**

1. `--color-olive-600` (verde-oliva claro) é **decorativo/estrutural apenas**
   — bordas, ícones, elemento gráfico "folha", preenchimento de área grande.
   Nunca usar como cor de texto em tamanho normal. Onde texto precisar de
   tom de oliva (ex.: rótulo do badge "Frete grátis"), usar
   `--color-olive-800`.
2. Qualquer fundo sólido de botão/badge que leve texto claro em cima e use
   tom de oliva deve usar `--color-olive-800`, não `--color-olive-600`
   (corrige o botão terciário "Ver detalhes" — ver Camada Component abaixo).
3. `--color-rose-600` (rosé queimado) não deve ser pareado diretamente com
   `--color-cream-50` em nenhum elemento onde a distinção precise ser
   percebida (botão, estado ativo, texto) — reservar para uso sobre fundos de
   maior contraste (ex.: branco puro, `--color-wine-900`) ou para elementos
   puramente decorativos e não-funcionais (ex.: padrão floral de fundo).

### Camada Component

| Token de componente | Valor | Componente |
|---|---|---|
| `--button-primary-bg` | `--color-brand-primary` | Botão "Comprar agora", "Adicionar à sacola" |
| `--button-primary-bg-hover` | tom mais escuro de `--color-wine-900` | Hover do botão primário |
| `--button-secondary-bg` | `--color-brand-accent` | Botão "Ver produtos" |
| `--button-secondary-text` | `--color-brand-primary` | Texto do botão "Ver produtos" (vinho sobre coral — 6.53:1) |
| `--button-tertiary-bg` | `--color-olive-800` *(não `--color-olive-600`)* | Botão "Ver detalhes" — fundo escurecido para permitir texto claro legível |
| `--button-tertiary-text` | `--color-cream-50` | Texto do botão "Ver detalhes" (6.05:1 sobre `--color-olive-800`) |
| `--button-outline-border` | `--color-brand-primary` | "Adicionar aos favoritos", "Comprar pelo WhatsApp" |
| `--badge-new-bg` | `--color-olive-800` *(não `--color-brand-tertiary`/oliva claro)* | Badge "Novo" — texto creme pequeno sobre o fundo, mesma falha de contraste do botão terciário se usar oliva claro |
| `--badge-offer-bg` | `--color-brand-accent` | Badge "Oferta" |
| `--badge-bestseller-bg` | `--color-brand-primary` | Badge "Mais vendido" |
| `--badge-shipping-text` | `--color-olive-800` *(não `--color-olive-600`)* | Texto/borda do badge outline "Frete grátis" — corrigido para passar em texto pequeno |
| `--input-border-focus` | `--color-brand-primary` | Foco de input |
| `--input-border-error` | `--color-feedback-error` | Input com erro |
| `--card-bg` | `--color-cream-50` | ProductCard, painéis |

**Diretriz textual da própria marca (retirada do material):** *"Uma paleta
que transmite **sofisticação, acolhimento e confiança**."*

---

## 2. Tipografia

Identificada diretamente em `design/d79160f3-...jpg` (seção "Tipografia") e
confirmada no wordmark do logo:

| Papel | Fonte atual | Origem |
|---|---|---|
| **Headings** — títulos, subtítulos e destaques serifados | **Cormorant Garamond**, peso 600, sem itálico | Substituiu a Playfair Display em 2026-08-21 (ver abaixo) |
| **Body / UI** — texto, legenda, navegação, rótulos, botões | **Nunito Sans** | Substituiu a Montserrat do material original (ver abaixo) |
| **Números** — preço, desconto, parcela, contador, quantidade | **Manrope**, 600 em destaque / 500 em informativo | Introduzida em 2026-08-21 |

> **Mudança de 2026-08-21 — serifada e números.** A responsável pelo projeto
> pediu Cormorant Garamond no lugar da Playfair Display em toda a tipografia
> serifada, **sem itálico**, e Manrope para os números.
>
> Como foi feito: a serifada vinha de um token só (`--font-display`), então a
> troca aconteceu em um lugar. O itálico saiu dos 5 destaques que o usavam,
> incluindo a segunda linha do Hero, e o estilo itálico deixou de ser
> carregado — baixar peso que ninguém usa seria desperdício.
>
> **Consequência registrada:** Cormorant tem altura-x menor e traço mais fino
> que Playfair. Nos mesmos tamanhos em px, os títulos ficam visualmente
> menores e mais leves. Como a instrução era não alterar tamanhos, a
> compensação foi só pelo peso — `600` no lugar do `400` anterior, aplicado na
> regra global de `h1..h4`. A mancha visual dos títulos mudou; isso é inerente
> à substituição, não um desvio.
>
> **Regra dos números:** Manrope vale para número com função visual ou
> informativa. Texto corrido que por acaso contenha um algarismo — "15 dias"
> na página de privacidade, o ano no rodapé — continua na fonte de corpo.
> Onde número e palavra convivem no mesmo rótulo ("18 produtos", "5
> estrelas"), só o algarismo recebe a classe. As classes `.num` (500),
> `.num-forte` (600) e `.preco` (600 + numeral tabular) vivem em
> `globals.css`; os pesos ficam lá, e não espalhados por componente, para a
> hierarquia numérica ser decidida num lugar só.

> **Mudança pós-implementação:** ao ver a Montserrat em uso real (card de
> produto, texto pequeno), o responsável do projeto achou as formas
> geométricas "quadradas demais" e pediu letras mais arredondadas. Comparei
> 8 alternativas (Lato, Source Sans 3, Figtree, Karla, Nunito Sans, Work
> Sans, Mulish, mantendo Montserrat) renderizadas com o conteúdo real do
> `ProductCard`, e a decisão final foi **Nunito Sans** — terminais
> arredondados discretos, sem virar infantil, mantendo boa legibilidade em
> corpo pequeno. Playfair Display nos títulos não mudou. A tabela e os
> tokens abaixo refletem o estado atual (Nunito Sans), não mais o material
> original.

### Escala tipográfica observada

| Token | Fonte | Uso | Peso aparente |
|---|---|---|---|
| `--font-heading-1` | Cormorant Garamond | Título principal do Hero ("Cuidados que te fazem bem") | 600, **sem itálico** nas duas linhas |
| `--font-heading-2` | Cormorant Garamond | Títulos de seção | 600 |
| `--font-heading-3` | Cormorant Garamond | Subtítulos de bloco | 600 |
| `--font-num` | Manrope | Preço, desconto, parcela, contador, quantidade | 600 em destaque, 500 em informativo |
| `--font-subtitle` | Nunito Sans | Categorias de texto, rótulos de UI (uppercase, letter-spacing largo) | Semibold, uppercase |
| `--font-body` | Nunito Sans | Texto corrido, descrição de produto | Regular |
| `--font-caption` | Nunito Sans | Legendas, preços secundários, metadados | Regular/Medium, tamanho reduzido |

**Padrão observado:** títulos combinam peso regular com trechos em itálico
para dar ênfase editorial (ex.: "Cuidados que **_te fazem bem_**" — segunda
linha em itálico). Textos de apoio/categorias em Nunito Sans usam
**letter-spacing amplo e caixa alta** (ex.: "BELEZA • ESCOLHA • CONFIANÇA",
rótulos "SÍMBOLO PRINCIPAL", "TIPOGRAFIA") — o padrão visual do material
original se manteve, só a família trocou.

**Implementação:** `src/app/layout.tsx` carrega `Cormorant_Garamond`,
`Nunito_Sans` e `Manrope` via `next/font/google`, expostas em
`src/app/globals.css` como `--font-display`, `--font-sans` e `--font-num`.

### Escala numérica — definida na implementação (Fase 1)

Os materiais mostram a hierarquia visual mas não os valores numéricos. A
escala abaixo foi **definida pela implementação** e está aplicada em
`src/app/globals.css`. Sujeita a validação do time de design.

| Token | Tamanho | Line-height | Uso |
|---|---|---|---|
| `text-2xs` | 11px | 1.45 | Micro-rótulos em caixa alta (tracking 0.12em) |
| `text-xs` | 12px | 1.5 | Legendas, metadados |
| `text-sm` | 14px | 1.6 | UI, navegação, botões |
| `text-base` | 16px | 1.7 | Corpo — mínimo em mobile, evita zoom automático no iOS |
| `text-lg` | 18px | 1.7 | Corpo destacado |
| `text-xl` | 22px | 1.5 | Subtítulos |
| `text-2xl` | 28px | 1.3 | Título de seção (mobile) |
| `text-3xl` | 36px | 1.2 | Título de seção (desktop) |
| `text-4xl` | 46px | 1.15 | Headline do hero (mobile) |
| `text-5xl` | 56px | 1.1 | Headline do hero (desktop) |
| `text-6xl` | 68px | 1.05 | Headline em telas grandes |

Pesos carregados: 400, 500, 600 e 700 em Cormorant Garamond e Nunito Sans;
500, 600 e 700 em Manrope. **Nenhum itálico** é carregado — ele foi retirado
de todos os destaques em 2026-08-21.

### Espaçamento — definido na implementação (Fase 1)

Escala de base **4px** (a escala padrão do Tailwind), suficiente para o
ritmo vertical observado nos materiais. Não foi necessário customizar.
Container do site: largura máxima **1440px**, com padding lateral de 20px
(mobile) → 32px (≥768px) → 48px (≥1280px).

---

## 3. Elementos gráficos da marca

Extraídos de `design/39a70619-...jpg` ("Elementos da Marca Cidinha"):

| Elemento | Descrição | Uso sugerido |
|---|---|---|
| **Flor** | Símbolo principal — flor estilizada em traço orgânico, pétalas em vinho/coral, caule e folhas em verde-oliva, ponto coral | Logo, favicon, marca d'água em conteúdo institucional |
| **Folha** | Elemento isolado, verde-oliva | Divisores, ícones decorativos, e-mails transacionais |
| **Estrela** (sparkle/asterisco de 4 pontas) | Coral | Destaque de avaliação, decoração de badges, elemento de "novidade" |
| **Ponto** | Círculo coral sólido | Separador visual, bullet decorativo |
| **Traço curvo** | Linha curva fina, coral | Sublinhado decorativo, conector entre elementos |
| **Separador** | Linha reta + estrela + linha reta | Divisor de seção (usado no cabeçalho do material "ELEMENTOS DA MARCA") |

### Versões do símbolo

| Versão | Contexto |
|---|---|
| Símbolo principal | Uso isolado, tamanho médio/grande |
| Versão reduzida (símbolo + wordmark "Cidinha") | Header do site, materiais horizontais |
| Ícone / favicon (fundo vinho, cantos arredondados, símbolo em coral/vinho claro) | Favicon, ícone de app, avatar de rede social |
| Padrão floral (repetição do símbolo em opacidade baixa) | Backgrounds decorativos, embalagem, e-mail marketing |

### Selos e mensagens de marca

Textos oficiais para uso em selos, badges de confiança e comunicação:

- "Escolhas que te fazem bem"
- "Escolhido com carinho"
- "Beleza • Escolha • Confiança" (tagline oficial)
- "Sua curadoria de beleza"

---

## 4. Componentes (extraídos do kit de UI)

Fonte: `design/d79160f3-...jpg`.

### Botões

| Variante | Estilo | Exemplo de texto |
|---|---|---|
| Primário | Fundo vinho sólido, texto creme, ícone de seta | "COMPRAR AGORA →" |
| Secundário | Fundo coral sólido, texto escuro, ícone de seta | "VER PRODUTOS →" |
| Outline | Borda vinho, fundo transparente, ícone | "ADICIONAR À SACOLA 🛍" |
| Outline (WhatsApp) | Borda coral, ícone WhatsApp | "COMPRAR PELO WHATSAPP" |
| Outline (favorito) | Borda neutra, ícone coração | "ADICIONAR AOS FAVORITOS ♡" |
| Terciário | Fundo verde-oliva **escurecido** (`--color-olive-800`, não o oliva claro da paleta — ver [Validação de contraste](#validação-de-contraste)), texto creme | "VER DETALHES →" |
| Desabilitado | Fundo cinza-creme claro, texto apagado | "BOTÃO DESABILITADO" |
| Link de texto | Sem fundo, sublinhado/seta | "SAIBA MAIS →" |

Estados definidos explicitamente no material: **default, hover (tom mais
escuro), active/pressed**.

### Inputs

- Campo padrão (com ícone à direita)
- E-mail (com ícone de envelope)
- Senha (com ícone de olho para mostrar/ocultar)
- Estado de erro (borda vermelha + mensagem de erro abaixo, ex.: "Por favor,
  informe seu telefone.")
- Estado de sucesso (borda/ícone verde + mensagem, ex.: "Cupom aplicado com
  sucesso!")
- Estado de foco (borda vinho) e preenchido (definidos na seção "Estados")

### Seletores

- Checkbox (ex.: "Aceito os termos e condições")
- Radio (ex.: seleção de forma de pagamento: à vista / parcelado)
- Stepper de quantidade (− 1 +)
- Toggle/switch (ex.: "Favoritar produto", "Receber promoções", modo
  claro/escuro)

### Ícones (estilo outline, traço fino)

Coração (favorito), sacola (carrinho), usuário (conta), busca (lupa),
caminhão (entrega), presente, tag/etiqueta, estrela (avaliação), WhatsApp,
Instagram, Facebook, menu (hambúrguer).

### Badges / Etiquetas

`NOVO` (fundo sólido oliva claro — texto pequeno demais para oliva puro,
ver nota abaixo) · `OFERTA` (coral) · `MAIS VENDIDO` (vinho) · `FRETE GRÁTIS`
(outline, texto/borda em `--color-olive-800`, **não** oliva claro) ·
`VEGANO` (outline neutro) · `LANÇAMENTO` (outline coral) · `EDIÇÃO LIMITADA`
(outline vinho)

> O badge `NOVO` usa oliva claro como **preenchimento sólido** com texto
> creme por cima — mesma lógica do botão terciário: precisa do
> `--color-olive-800` no texto/fundo, não do `--color-olive-600` puro, para
> passar contraste em texto pequeno. Ver
> [Validação de contraste](#validação-de-contraste).

### ProductCard

Estrutura observada (da esquerda para direita, de cima para baixo):

1. Badge de status no canto superior esquerdo (`NOVO` / `OFERTA` / `MAIS
   VENDIDO`)
2. Ícone de favorito (coração) no canto superior direito
3. Imagem do produto
4. Nome da marca (ex.: "LANCÔME") em caixa alta, cor de destaque
5. Nome do produto
6. Descrição curta (ex.: "Eau de Parfum 50ml")
7. Preço — com preço "de" riscado quando em oferta, e preço "por" em
   destaque
8. Parcelamento (ex.: "ou 6x de R$ 88,31")
9. Botão "Adicionar à sacola" (largura total do card)

### Avaliação (estrelas)

Estrelas preenchidas em coral/vinho, contagem numérica e total de avaliações
ao lado (ex.: "4,2 (128 avaliações)").

### Categorias (ícones circulares)

Perfumes, Maquiagem, Cabelos, Skincare, Corpo, Presentes, Kits, Marcas — cada
uma com ícone outline dentro de um círculo com borda.

### Paginação

Números de página com estado ativo (fundo vinho, texto claro), setas
anterior/próximo, reticências para intervalos longos.

### Barra de progresso do checkout

4 etapas com ícone + rótulo: **Sacola → Entrega → Pagamento → Confirmação**,
etapa ativa destacada em vinho, conector entre etapas.

### Toasts / Alerts

- Sucesso: fundo verde suave, ícone de check, texto de confirmação, botão de
  fechar (×)
- Erro: fundo vermelho suave, ícone de alerta, texto de erro, botão de
  fechar (×)

### Componentes citados no escopo do usuário sem mockup explícito nos materiais

Select, Modal, Drawer, Header, Footer, Navbar (parcialmente visível na
Home), Breadcrumb, Filter (painel completo) — estes devem ser desenhados na
fase de implementação **seguindo os tokens e o tom visual já documentados
aqui** (cores, tipografia, raio de borda arredondado, estilo outline de
ícones), já que não há mockup dedicado nos materiais fornecidos. Ver
[Open Questions](../open-questions.md).

---

## 5. Estrutura da Home (extraída de `design/Home.jpg`)

De cima para baixo:

1. **Barra promocional** (fundo vinho escuro): frete grátis acima de R$199 +
   10% off na primeira compra com cupom `BEMVINDA10`
2. **Header**: logo (símbolo + wordmark), navegação (Início, Categorias ▾,
   Marcas, Promoções, Presentes, Sobre Nós), busca central, ícones de conta,
   favoritos (com contador) e sacola (com contador)
3. **Hero**: selo "Beleza • Escolha • Confiança", título editorial "Cuidados
   que _te fazem bem_", subtexto de proposta de valor, dois CTAs ("Comprar
   agora" primário + "Comprar pelo WhatsApp" outline), imagem still-life de
   produtos (perfume, loção, creme) sobre pedra com flores, selo circular
   "Parcele em até 6x sem juros"
4. **Barra de confiança**: 4 ícones com texto — Frete grátis, Envio rápido,
   Produtos originais, Compra segura

Seções abaixo da dobra citadas no escopo do usuário (categorias, produtos em
destaque, promoções, marcas, conteúdo institucional, Instagram/social,
footer) **não aparecem no mockup fornecido** (`Home.jpg` cobre apenas o
cabeçalho e o Hero) — a composição dessas seções deve seguir a mesma
linguagem visual (tipografia, paleta, estilo de card) documentada aqui. Ver
[Open Questions](../open-questions.md).

---

## 6. Responsividade

Os materiais fornecidos não incluem mockups mobile/tablet — apenas a versão
desktop da Home e o kit de UI em formato desktop. Os princípios abaixo
seguem a diretriz **mobile-first** definida na Constitution e devem ser
tratados como proposta a validar, não como extração direta do material:

Breakpoints **definidos na Fase 1** e aplicados em `src/app/globals.css`:

| Nome | Largura | Comportamento implementado |
|---|---|---|
| `xs` | 375px | Referência de smartphone pequeno |
| `sm` | 640px | Benefícios passam de 2 colunas para linha; CTAs do hero lado a lado |
| `md` | 768px | Tablet — categorias saem do carrossel e viram grade |
| `lg` | 1024px | Navegação completa aparece, drawer sai; hero em duas colunas; grade de produtos em 3 colunas |
| `xl` | 1280px | Grade de produtos em 4 colunas |
| `2xl` | 1440px | Container trava a largura; headline do hero cresce |

Comportamento por dispositivo (mobile **não** é o desktop reduzido):

- **Mobile:** navegação em drawer lateral com fechamento por Escape e
  devolução de foco; busca expansível por ícone; hero em coluna única com o
  texto primeiro; categorias em carrossel com scroll-snap (sinaliza que há
  mais conteúdo sem empilhar 7 blocos); grade de produtos em 2 colunas
  (permite comparar, ao contrário de coluna única).
- **Tablet:** benefícios em 2×2; hero ainda empilhado; grade em 3 colunas.
- **Desktop:** composição completa, card de benefícios sobreposto à base do
  hero.
- **Telas grandes:** container centralizado em 1440px, sem esticar
  componentes.

---

## 7. Voz e tom (inferidos da comunicação nos materiais)

- Uso de **primeira/segunda pessoa próxima** ("te fazem bem", "sua
  curadoria", "realçar sua beleza") — tom de conversa, não corporativo.
- Frases curtas e diretas nos CTAs, sempre em caixa alta nos botões
  ("COMPRAR AGORA", "VER PRODUTOS").
- Uso de **"carinho" e "cuidado"** como palavras recorrentes — reforça o
  posicionamento de curadoria pessoal, não de varejo de massa.
- Mensagens comerciais (frete, cupom, parcelamento) são diretas e objetivas,
  sem tom de urgência agressiva (não há "só hoje", "últimas unidades" nos
  materiais).
