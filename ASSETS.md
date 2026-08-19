# Manifesto de Assets — Cidinha Multimarcas

> Exigido pela [ADR-012](docs/architecture/decisions.md#adr-012-estratégia-de-assets-visuais-na-fase-inicial):
> nenhum asset provisório entra no código sem registro aqui.

## 1. Identidade da marca — OFICIAL

Origem: `D:\projeto_cidinha\logos`. **Nenhuma parte da marca foi
redesenhada.** O processamento aplicado foi exclusivamente a conversão do
fundo chapado em transparência (a arte original está preservada pixel a
pixel, incluindo o anti-aliasing).

| Arquivo no projeto | Origem | Processamento | Uso |
|---|---|---|---|
| `public/brand/logo-completa.png` | `99955a78-…jpg` | Fundo creme → alfa; recorte na arte; redimensionado para 720px | Header |
| `public/brand/simbolo.png` | `9b270d57-…jpg` | Fundo creme → alfa; recorte; 320px | Rodapé, drawer mobile |
| `public/brand/icone-app.png` | `20592d71-…jpg` | Recorte no ladrilho (opaco por design); 512px | Favicon |
| `src/app/icon.png` | cópia de `icone-app.png` | — | Ícone do navegador |

**Por que o rodapé usa só o símbolo:** o wordmark "Cidinha" é vinho e
desapareceria sobre o fundo vinho do rodapé. O símbolo (coral + oliva) tem
contraste adequado. Verificado visualmente sobre ambos os fundos.

### ⏳ Pendência

A logo em **SVG ou PNG transparente de origem** ainda será fornecida pelo
responsável do projeto (Open Question #24). Quando chegar, substituir os
três arquivos acima — nenhum ajuste de layout será necessário, os
componentes já usam `width`/`height` com proporção preservada.

## 2. Fotografia — PROVISÓRIA

Todas as fotos são do **Unsplash**, sob a
[Unsplash License](https://unsplash.com/license) (uso comercial permitido,
sem atribuição obrigatória). São **placeholders**: não retratam os produtos
reais do catálogo da Cidinha.

Critérios de seleção aplicados:
1. Luz quente e natural, compatível com a paleta creme/coral da marca —
   fotos com fundo preto, azul ou roxo foram descartadas.
2. **Sem marca de terceiros legível.** Composições com logotipo de outra
   marca visível (Chanel, Glossier, NARS, Bobbi Brown, Dolce & Gabbana)
   foram descartadas: não podem aparecer na vitrine da Cidinha.

| Local | ID Unsplash | Conteúdo |
|---|---|---|
| Hero | `1617897903246-719242758050` | Frasco de óleo em bandeja de madeira com eucalipto |
| Banner de promoção | `1608571423902-eed4a5ad8108` | Frasco âmbar em pedestal de madeira |
| Bloco institucional | `1620916297397-a4a5402a3c6c` | Mãos segurando frasco de sérum |
| Produto — Deo Parfum | `1608571423902-eed4a5ad8108` | Frasco âmbar |
| Produto — Ritual Facial | `1600428877878-1a0fd85beda8` | Rolo de quartzo rosa e sérum |
| Produto — Creme Hidratante | `1601049541289-9b1b7bbbfe19` | Mão com pote de creme, fundo coral |
| Produto — Sérum Vitamina C | `1615397349754-cfa2066a298e` | Frascos coral sobre tecido branco |
| Produto — Kit de Pincéis | `1596462502278-27bfdc403348` | Pincéis sobre fundo bege |
| Produto — Pó Compacto | `1503236823255-94609f598e71` | Pote de pó com pincel |
| Produto — Loção Corporal | `1620916566398-39f1143ab7be` | Bisnaga branca sobre tecido |
| Produto — Óleo Corporal | `1612817288484-6f916006741a` | Frasco com pedras e folhagem |

**Substituição futura:** quando a fotografia própria do catálogo existir,
trocar as URLs em `src/modules/catalog/data.ts`. O layout não muda —
todos os contêineres de imagem usam proporção fixa (`aspect-square`,
`aspect-4/5`), o que também previne CLS.

## 3. Dados de produto — DEMONSTRAÇÃO

Nomes de produto, preços, descrições, estoque e avaliações em
`src/modules/catalog/data.ts` são **fictícios**, criados para exercitar a
vitrine. As marcas citadas (Natura, O Boticário, Eudora, Quem Disse
Berenice?, Avon, Vult) são marcas reais que uma loja multimarcas
comercializa, mas **os produtos listados não correspondem a itens reais
dessas marcas** e as fotos não retratam produtos dessas marcas.

Substituídos na Fase 2 pelo catálogo real vindo do banco de dados.

## 4. Sem logotipo de marca parceira

As marcas aparecem como cartões tipográficos em Playfair Display, não como
logotipos — não temos licença de uso das marcas parceiras. O mesmo vale
para as bandeiras de cartão no rodapé, que aparecem como rótulos de texto.
