import { obterDb } from "@/lib/db";
import type { EntradaProduto } from "../validacao";
import type {
  CatalogWriteRepository,
  ProdutoDoPainel,
  ProdutoParaEdicao,
} from "./write-contract";

/**
 * Escrita sobre Postgres — a ÚNICA implementação do contrato de escrita.
 *
 * Submetida a `write-contract-suite.ts`, que confere os efeitos pelo
 * repositório de LEITURA. Provar a gravação consultando este mesmo objeto
 * mostraria só que ele concorda consigo mesmo.
 */

/**
 * SKU derivado do slug.
 *
 * O schema exige SKU único, e o formulário simples não pede um. Derivá-lo do
 * slug — que já é único — dá unicidade de graça, e um código legível para quem
 * for conferir no banco. Quando o editor de variações existir, cada variação
 * ganha o próprio sufixo.
 */
function skuDoSlug(slug: string): string {
  return slug.toUpperCase().slice(0, 60);
}

/**
 * Os campos da variação que o formulário simples produz.
 *
 * `promotionalPrice` é gravado SEMPRE que informado, mesmo com a promoção
 * desligada — é o que faz o botão preservar o valor da campanha anterior. Quem
 * decide se ele chega à vitrine é `promotionalPriceActive`, lido na leitura.
 *
 * Peso e dimensões nascem 0 = NÃO INFORMADO. A cotação de frete da Fase 3
 * precisa recusar cotar com 0 em vez de devolver um frete barato e errado.
 */
function camposDaVariacao(entrada: EntradaProduto) {
  return {
    price: entrada.preco,
    promotionalPrice: entrada.precoPromocional ?? null,
    promotionalPriceActive: entrada.promocaoAtiva,
    weightGrams: entrada.pesoGramas ?? 0,
    dimensionsCm: entrada.dimensoesCm ?? { altura: 0, largura: 0, profundidade: 0 },
  };
}

function camposDasImagens(entrada: EntradaProduto) {
  // `position` reflete a ordem da lista, e a posição 0 é a capa. É por isso que
  // a interface não tem um campo "principal" separado: dois lugares dizendo
  // qual é a capa acabariam se contradizendo.
  return entrada.imagens.map((imagem, position) => ({
    url: imagem.url,
    altText: imagem.altText,
    position,
  }));
}

export function criarPrismaWriteRepository(): CatalogWriteRepository {
  const db = obterDb();

  /** Tudo que o painel precisa junto do produto. */
  const INCLUDE_PAINEL = {
    brand: true,
    category: true,
    images: { orderBy: { position: "asc" } },
    variants: { orderBy: { price: "asc" }, include: { inventory: true } },
  } as const;

  /** Decimal do Prisma -> number. Deixa-lo vazar exibiria "[object Object]". */
  const numero = (v: unknown): number => (typeof v === "number" ? v : Number(v));

  return {
    /**
     * SEM filtro de status — e a diferenca inteira entre esta listagem e a da
     * loja. O painel precisa mostrar o rascunho para a dona poder retomar o
     * cadastro, e o arquivado para poder restaurar.
     */
    async listarProdutosDoPainel(): Promise<ProdutoDoPainel[]> {
      const linhas = await db.product.findMany({
        include: INCLUDE_PAINEL,
        orderBy: { createdAt: "desc" },
      });

      return linhas.map((linha) => {
        const v = linha.variants[0];
        const inv = v?.inventory;

        return {
          id: linha.id,
          slug: linha.slug,
          nome: linha.name,
          status: linha.status,
          categoriaId: linha.categoryId,
          categoriaNome: linha.category.name,
          marcaNome: linha.brand.name,
          preco: v ? numero(v.price) : 0,
          // O painel mostra o valor GUARDADO, ligado ou nao — e a coluna de
          // situacao que diz se ele esta valendo. Esconde-lo aqui faria a dona
          // achar que perdeu o numero ao desligar a promocao.
          precoPromocional:
            v?.promotionalPrice === null || v?.promotionalPrice === undefined
              ? undefined
              : numero(v.promotionalPrice),
          promocaoAtiva: v?.promotionalPriceActive ?? false,
          imagemUrl: linha.images[0]?.url,
          emEstoque: inv ? inv.quantityAvailable - inv.quantityReserved > 0 : false,
        };
      });
    },

    async obterProdutoParaEdicao(slug): Promise<ProdutoParaEdicao | null> {
      const linha = await db.product.findUnique({
        where: { slug },
        include: INCLUDE_PAINEL,
      });
      if (!linha) return null;

      const v = linha.variants[0];

      return {
        id: linha.id,
        nome: linha.name,
        slug: linha.slug,
        descricao: linha.description,
        descricaoCurta: linha.shortDescription ?? undefined,
        categoriaId: linha.categoryId,
        marcaId: linha.brandId,
        preco: v ? numero(v.price) : 0,
        precoPromocional:
          v?.promotionalPrice === null || v?.promotionalPrice === undefined
            ? undefined
            : numero(v.promotionalPrice),
        promocaoAtiva: v?.promotionalPriceActive ?? false,
        status: linha.status,
        imagens: linha.images.map((i) => ({ url: i.url, altText: i.altText })),
      };
    },

    /**
     * TRANSAÇÃO, não três gravações soltas.
     *
     * Produto, variação e imagens nascem juntos ou não nascem. Um produto sem
     * variação faz `paraListItem` lançar no repositório de leitura, e o erro
     * derruba a listagem inteira — não só o produto recém-criado. Sem
     * transação, uma falha na segunda gravação deixaria exatamente isso no
     * banco.
     */
    async criarProduto(entrada) {
      await db.product.create({
        data: {
          name: entrada.nome,
          slug: entrada.slug,
          description: entrada.descricao,
          shortDescription: entrada.descricaoCurta ?? null,
          brandId: entrada.marcaId,
          categoryId: entrada.categoriaId,
          status: entrada.status,
          attributes: {},
          variants: {
            create: {
              sku: skuDoSlug(entrada.slug),
              variantLabel: "Único",
              ...camposDaVariacao(entrada),
            },
          },
          images: { create: camposDasImagens(entrada) },
        },
      });

      return entrada.slug;
    },

    /**
     * O SLUG NÃO É ATUALIZADO — de propósito, e não por esquecimento.
     *
     * Ele é o endereço do produto na loja. Trocá-lo ao renomear quebraria todo
     * link já compartilhado no WhatsApp e todo resultado já indexado. A tela
     * oferece um campo à parte para quem quiser mudar o endereço sabendo o que
     * está fazendo.
     */
    async atualizarProduto(id, entrada) {
      await db.$transaction(async (tx) => {
        await tx.product.update({
          where: { id },
          data: {
            name: entrada.nome,
            description: entrada.descricao,
            shortDescription: entrada.descricaoCurta ?? null,
            brandId: entrada.marcaId,
            categoryId: entrada.categoriaId,
            status: entrada.status,
          },
        });

        // O formulário simples mantém uma variação por produto.
        const variacao = await tx.productVariant.findFirst({
          where: { productId: id },
          orderBy: { price: "asc" },
        });
        if (variacao) {
          await tx.productVariant.update({
            where: { id: variacao.id },
            data: camposDaVariacao(entrada),
          });
        }

        /*
         * Imagens: apaga e recria, em vez de conciliar item a item.
         *
         * A lista é curta e a ordem é o que importa. Conciliar exigiria
         * casar por URL, e duas imagens com a mesma URL em posições
         * diferentes — que acontece — tornariam o pareamento ambíguo.
         * Dentro da transação, o intervalo sem imagem não é observável.
         */
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: camposDasImagens(entrada).map((i) => ({ ...i, productId: id })),
        });
      });
    },

    async arquivarProduto(id) {
      await db.product.update({ where: { id }, data: { status: "archived" } });
    },

    async excluirProduto(id) {
      // Variações, imagens e avaliações saem em cascata (onDelete: Cascade no
      // schema). O que NÃO sai é item de pedido — a relação é Restrict, então
      // a partir da Fase 3 o banco recusa apagar produto já vendido. É o
      // comportamento certo: apagar apagaria a prova da venda.
      await db.product.delete({ where: { id } });
    },

    async criarCategoria(entrada) {
      const criada = await db.category.create({
        data: {
          name: entrada.nome,
          slug: entrada.slug,
          iconKey: entrada.iconKey ?? null,
        },
      });
      return criada.id;
    },

    async atualizarCategoria(id, entrada) {
      await db.category.update({
        where: { id },
        data: {
          name: entrada.nome,
          slug: entrada.slug,
          iconKey: entrada.iconKey ?? null,
        },
      });
    },

    /**
     * Confere ANTES de tentar apagar.
     *
     * O Postgres recusaria de qualquer forma — `Product.categoryId` é
     * obrigatório, e a relação é Restrict por padrão. Mas a mensagem dele
     * ("violates foreign key constraint") não diz nada a quem opera o painel.
     * Conferir aqui permite dizer quantos produtos travam a exclusão.
     */
    async excluirCategoria(id) {
      const vinculados = await db.product.count({ where: { categoryId: id } });
      if (vinculados > 0) {
        throw new Error(
          `Esta categoria não pode ser excluída: ${vinculados} produto(s) ainda ` +
            `a usam. Mova esses produtos para outra categoria antes de excluir.`,
        );
      }

      await db.category.delete({ where: { id } });
    },

    async contarProdutosDaCategoria(id) {
      return db.product.count({ where: { categoryId: id } });
    },
  };
}
