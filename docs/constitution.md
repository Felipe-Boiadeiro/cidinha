# Constitution — Cidinha Multimarcas E-commerce

> Este documento define os princípios permanentes que orientam todas as decisões
> futuras de produto, design e engenharia deste projeto. Mudanças aqui têm peso
> constitucional: qualquer decisão de arquitetura, UX ou visual que contradiga
> este documento deve ser justificada explicitamente ou o documento deve ser
> revisado antes de prosseguir.

**Fonte dos requisitos:** análise integral de `D:\projeto_cidinha\design` (4 arquivos)
e `D:\projeto_cidinha\logos` (3 arquivos) — ver [Design System](design-system/design-system.md)
para o detalhamento visual extraído desses materiais.

**Consistência dos materiais:** os três arquivos de logo e os quatro arquivos de
design (elementos da marca, paleta de cores, kit de UI, mockup da Home) são
mutuamente consistentes — mesmo ícone de flor, mesma paleta de cores (os HEX
batem exatamente), mesma tipografia e mesmas mensagens de marca ("Beleza •
Escolha • Confiança", "Cuidados que te fazem bem"). Nenhuma inconsistência foi
identificada entre os materiais fornecidos.

---

## 1. Identidade e propósito

### O que é a Cidinha Multimarcas

A Cidinha Multimarcas é uma loja de produtos de beleza, cosméticos e
autocuidado que reúne múltiplas marcas (nacionais e internacionais — os
materiais mostram, por exemplo, Lancôme, Natura) sob uma curadoria própria.
O nome "Multimarcas" é parte do posicionamento: a loja não vende uma marca
única, ela **seleciona** as melhores marcas para o cliente.

O tagline oficial da marca, presente na logo e nos selos, é:

> **Beleza • Escolha • Confiança**

E a mensagem-chave usada no Hero da Home é:

> **Cuidados que te fazem bem**

Um dos selos da identidade resume o papel da curadoria: *"Escolhas que te
fazem bem"* / *"Sua curadoria de beleza"* / *"Escolhido com carinho"*.

### Propósito do e-commerce

Oferecer um canal de compra online que traduza a experiência de uma
perfumaria/loja de beleza multimarcas de confiança — com curadoria,
atendimento próximo (inclusive via WhatsApp) e produtos originais — para o
ambiente digital, sem perder a sensação de cuidado pessoal.

### Experiência que queremos proporcionar

Uma experiência de compra que pareça uma **curadoria pessoal de beleza**, não
uma prateleira genérica de e-commerce. O cliente deve sentir que os produtos
foram escolhidos com critério, que a compra é segura e simples, e que existe
um humano por trás da marca (reforçado pelo canal de WhatsApp em destaque já
no Hero da Home).

### Posicionamento visual e comercial

**Premium, mas acessível.** A loja se posiciona no segmento de beleza de
qualidade — produtos de marcas reconhecidas, comunicação elegante e editorial
— sem ser um posicionamento de luxo inacessível. Os elementos de conversão da
Home (frete grátis acima de R$199, parcelamento em até 6x sem juros, cupom de
10% na primeira compra) confirmam um posicionamento comercial competitivo e
acolhedor, não elitista.

---

## 2. Princípios de design

A direção visual observada nos materiais oficiais — e que deve orientar
**toda** decisão visual futura — é:

- **Sofisticada e elegante**, sem ser fria: tipografia serifada refinada
  (Playfair Display) para títulos, combinada com espaçamento generoso.
- **Acolhedora**: tons quentes (creme, coral, rosé) equilibram o vinho mais
  sério; linguagem em primeira pessoa ("te fazem bem", "escolhido com
  carinho").
- **Feminina sem ser infantil**: o símbolo é uma flor estilizada em traço
  fino/orgânico (line art), não um desenho fofo ou saturado; a paleta usa
  vinho e marrom escuro para ancorar sofisticação.
- **Premium, mas acessível**: materiais editoriais (fotografia de produto com
  luz natural, composição com pedras/flores) combinados com selos comerciais
  diretos (frete grátis, parcelamento, cupom).
- **Minimalista e limpa**: bastante espaço em branco/creme, poucos elementos
  por composição, ícones em traço simples (outline).
- **Editorial**: composição do Hero da Home lembra capa de revista de beleza
  — texto grande serifado à esquerda, imagem de produto protagonista à
  direita.
- **Imagens de produto como protagonistas**: produtos fotografados como
  "still life" (sobre pedra, com flores brancas ao fundo), nunca como simples
  thumbnails genéricos.
- **Microinterações discretas**: estados de hover/active/foco definidos no
  kit de UI são sutis (mudança de tom, não de forma).
- **Sensação de confiança e cuidado**: reforçada por selos ("Produtos
  Originais", "Compra Segura"), avaliações com estrelas visíveis, e badges
  de credibilidade no rodapé do Hero.

### Regra de fonte oficial

A identidade visual fornecida em `D:\projeto_cidinha\logos` é a **fonte
oficial da marca**. Nenhuma decisão futura de design deve introduzir uma
nova identidade visual (novo símbolo, nova paleta, nova tipografia) sem
justificativa explícita registrada como ADR. Ver
[Design System](design-system/design-system.md) para o detalhamento
token-a-token extraído desses materiais.

---

## 3. Princípios de UX

- **Navegação simples**: estrutura de menu raso (Início, Categorias, Marcas,
  Promoções, Presentes, Sobre Nós) — sem aninhamento profundo além de
  categoria → subcategoria.
- **Descoberta fácil de produtos**: categorias com ícone (Perfumes,
  Maquiagem, Cabelos, Skincare, Corpo, Presentes, Kits, Marcas) visíveis já
  na Home.
- **Busca eficiente**: busca sempre visível no header, não escondida atrás de
  um ícone em desktop.
- **Filtros intuitivos**: filtros por categoria, marca, preço, avaliação,
  disponibilidade — sempre com contagem de resultados e opção de limpar.
- **Experiência mobile-first**: o layout deve ser desenhado primeiro para
  mobile e adaptado para telas maiores — não o inverso. Ver seção de
  Responsividade no Design System.
- **Checkout com o mínimo possível de fricção**: o kit de UI já define uma
  barra de progresso de 4 etapas (Sacola → Entrega → Pagamento →
  Confirmação); nenhuma etapa adicional deve ser introduzida sem
  justificativa.
- **Informações importantes facilmente acessíveis**: frete, prazo,
  parcelamento e política de troca visíveis antes da finalização da compra,
  não escondidos em letras miúdas.
- **Confiança durante a compra**: selos de segurança, avaliações e badges de
  produto original devem estar presentes em página de produto e checkout.
- **Acessibilidade**: nenhuma decisão visual (contraste, tamanho de fonte,
  área de toque) deve comprometer o uso por pessoas com deficiência. Ver
  seção 14 do SDD.
- **Feedback visual para ações do usuário**: todo estado (sucesso, erro,
  hover, foco, carregando) deve ter um retorno visual imediato — o kit de UI
  já define os padrões de toast/alert e estados de botão/input a serem
  seguidos.

---

## 4. Princípios técnicos

- **Arquitetura**: modular, com fronteiras de domínio claras (catálogo,
  carrinho, pedidos, clientes, administração) mesmo dentro de uma aplicação
  única. Ver [Architecture Overview](architecture/overview.md).
- **Qualidade de código**: tipagem estática obrigatória (TypeScript),
  convenções de lint/format únicas para o projeto, revisão de código
  obrigatória antes de merge.
- **Segurança**: nenhuma credencial em código-fonte, autenticação e
  autorização explícitas em toda rota sensível, validação de entrada em
  todas as fronteiras do sistema. Ver seção 15 do [SDD](sdd.md).
- **Performance**: metas de Core Web Vitals definidas e monitoradas desde o
  primeiro deploy — performance não é uma otimização de "depois". Ver seção
  13 do [SDD](sdd.md).
- **SEO**: páginas de produto e categoria devem ser indexáveis e
  renderizadas no servidor (SSR/SSG/ISR) — não depender de client-side
  rendering puro para conteúdo público.
- **Acessibilidade**: WCAG 2.1 AA como padrão mínimo em todos os componentes
  do Design System.
- **Responsividade**: todo componente novo deve ser especificado para os
  breakpoints mobile, tablet e desktop antes de ser considerado "pronto".
- **Escalabilidade**: a arquitetura deve suportar crescimento de catálogo e
  tráfego sem reescrita completa, mas **sem** introduzir complexidade
  (microsserviços, filas, múltiplos bancos) que a escala atual não justifica.
- **Manutenção**: preferir soluções gerenciadas (managed services) a
  infraestrutura própria sempre que o custo/benefício favorecer — a equipe é
  pequena.
- **Testes**: toda funcionalidade de fluxo crítico (carrinho, checkout,
  pagamento, autenticação) deve ter cobertura de teste automatizado antes de
  ir para produção.
- **Tratamento de erros**: erros devem ser tratados no ponto mais próximo
  possível da causa, com mensagens claras ao usuário e logging estruturado
  para a equipe.
- **Gerenciamento de estado**: estado de servidor (dados) e estado de
  cliente (UI) devem ser gerenciados por ferramentas distintas e
  apropriadas — não misturar os dois em uma única store global.
- **Integração com APIs**: toda integração externa (pagamento, frete,
  WhatsApp) deve ser isolada atrás de uma camada de serviço interna, nunca
  chamada diretamente da UI.
- **Banco de dados**: modelagem relacional normalizada como padrão;
  desnormalização só quando houver problema de performance medido, não
  antecipado.
- **Observabilidade**: erros de produção e métricas de performance devem ser
  visíveis para a equipe sem depender de reprodução manual.

---

## 5. Regras

Estas regras existem para impedir que decisões futuras, tomadas sob pressão
de prazo, degradem a experiência visual ou técnica construída nesta fase de
documentação:

1. **Não utilizar componentes visualmente genéricos** (ex.: botão padrão de
   uma biblioteca de UI sem customização) quando houver necessidade de
   aderência à identidade da marca — todo componente visível ao cliente deve
   usar os tokens definidos no Design System.
2. **Não introduzir bibliotecas desnecessárias** — antes de adicionar uma
   dependência nova, verificar se a stack já definida no
   [Architecture Overview](architecture/overview.md) resolve o problema.
3. **Não duplicar lógica** — regras de negócio (cálculo de frete, desconto,
   estoque) devem existir em um único lugar na camada de serviço, nunca
   replicadas entre frontend e backend ou entre módulos.
4. **Não ignorar responsividade** — nenhuma feature é considerada concluída
   sem verificação nos três breakpoints principais (mobile, tablet, desktop).
5. **Não comprometer acessibilidade em favor de estética** — se uma escolha
   visual reduzir contraste, tamanho de área de toque ou navegabilidade por
   teclado abaixo do padrão WCAG AA, a escolha visual deve ser revista, não
   a regra de acessibilidade.
6. **Não implementar funcionalidades sem documentação quando elas alterarem
   a arquitetura** — qualquer mudança que adicione uma nova entidade de
   domínio, uma nova integração externa ou um novo padrão de arquitetura
   exige um ADR em [architecture/decisions.md](architecture/decisions.md)
   antes da implementação.
7. **Não escolher tecnologia por popularidade** — toda decisão técnica
   relevante segue o formato Problema → Opções → Escolha → Justificativa →
   Trade-offs, registrado como ADR.
8. **Não silenciar inconsistências** — divergências entre materiais de
   referência, requisitos ambíguos ou decisões de negócio pendentes devem
   ser registradas em [Open Questions](open-questions.md), nunca resolvidas
   por suposição silenciosa.

---

*Documento vivo. Qualquer alteração de princípio aqui deve ser proposta
explicitamente e não decidida implicitamente durante a implementação.*
