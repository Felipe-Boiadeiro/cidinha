import { describe, it, expect, beforeAll, afterAll } from "vitest";
import type { CatalogWriteRepository } from "./write-contract";
import type { CatalogRepository } from "./contract";
import type { EntradaProduto } from "../validacao";

/**
 * Suíte de ESCRITA, no mesmo espírito de `contract-suite.ts`: não é `.test.ts`,
 * é importada por quem tem uma implementação para submeter.
 *
 * Diferença que importa: esta suíte GRAVA. Ela cria o que precisa, confere
 * pelo repositório de LEITURA — que é quem a vitrine usa — e apaga tudo no
 * fim. Conferir pelo próprio repositório de escrita provaria apenas que ele
 * concorda consigo mesmo.
 *
 * Os nomes carregam um sufixo aleatório porque `slug` e `sku` são únicos no
 * banco: sem isso, uma execução interrompida no meio deixaria lixo que faria a
 * próxima falhar por colisão, e não por defeito.
 */

const marca = () => Math.random().toString(36).slice(2, 8);

export function verificarContratoDeEscrita(
  nome: string,
  criar: () => Promise<{ escrita: CatalogWriteRepository; leitura: CatalogRepository }>,
) {
  describe(`CatalogWriteRepository: ${nome}`, () => {
    let escrita: CatalogWriteRepository;
    let leitura: CatalogRepository;
    let categoriaId: string;
    let marcaId: string;

    /** Slugs criados por esta execução, para limpar no fim. */
    const criados: string[] = [];
    const categoriasCriadas: string[] = [];

    beforeAll(async () => {
      const repos = await criar();
      escrita = repos.escrita;
      leitura = repos.leitura;

      const categorias = await leitura.getCategories();
      const marcas = await leitura.getBrands();
      categoriaId = categorias[0]!.id;
      marcaId = marcas[0]!.id;
    });

    afterAll(async () => {
      /*
       * A limpeza usa `obterProdutoParaEdicao`, NÃO a leitura da vitrine.
       *
       * A vitrine so enxerga `active`: os produtos que estes casos criam como
       * rascunho ou arquivam no meio ficariam para tras, e a proxima execucao
       * falharia por colisão de slug — um defeito inventado pela limpeza.
       *
       * Continua usando o próprio contrato de propósito: se `excluirProduto`
       * quebrar, a suite deixa lixo e a proxima execucao acusa, em vez de uma
       * limpeza por fora esconder o defeito.
       */
      for (const slug of criados) {
        const p = await escrita.obterProdutoParaEdicao(slug);
        if (p) await escrita.excluirProduto(p.id);
      }
      for (const id of categoriasCriadas) {
        await escrita.excluirCategoria(id).catch(() => {});
      }
    });

    function entrada(sobrescrever: Partial<EntradaProduto> = {}): EntradaProduto {
      const sufixo = marca();
      return {
        nome: `Produto de Teste ${sufixo}`,
        slug: `produto-de-teste-${sufixo}`,
        descricao: "Produto criado pela suíte de contrato de escrita.",
        categoriaId,
        marcaId,
        preco: 100,
        promocaoAtiva: false,
        status: "active",
        imagens: [
          { url: "https://exemplo.com/1.jpg", altText: "Primeira imagem" },
          { url: "https://exemplo.com/2.jpg", altText: "Segunda imagem" },
        ],
        ...sobrescrever,
      };
    }

    it("cria o produto e ele passa a ser encontrável pela vitrine", async () => {
      const e = entrada();
      const slug = await escrita.criarProduto(e);
      criados.push(slug);

      expect(slug).toBe(e.slug);

      const salvo = await leitura.getProductBySlug(slug);
      expect(salvo).not.toBeNull();
      expect(salvo!.name).toBe(e.nome);
      expect(salvo!.description).toBe(e.descricao);
    });

    it("cria a variação padrão, com preço utilizável pela vitrine", async () => {
      // Produto sem variação faz `paraListItem` lançar e derruba a listagem
      // inteira. A variação precisa nascer junto, na mesma transação.
      const e = entrada({ preco: 249.9 });
      const slug = await escrita.criarProduto(e);
      criados.push(slug);

      const salvo = await leitura.getProductBySlug(slug);
      expect(salvo!.variants).toHaveLength(1);
      expect(typeof salvo!.price).toBe("number");
      expect(salvo!.price).toBe(249.9);
    });

    it("grava as imagens na ordem dada, e a primeira é a capa", async () => {
      const e = entrada();
      const slug = await escrita.criarProduto(e);
      criados.push(slug);

      const salvo = await leitura.getProductBySlug(slug);
      expect(salvo!.images.map((i) => i.altText)).toEqual([
        "Primeira imagem",
        "Segunda imagem",
      ]);
      expect(salvo!.image?.altText).toBe("Primeira imagem");
    });

    it("aplica o desconto só quando a promoção está ligada", async () => {
      const ligada = entrada({ preco: 100, precoPromocional: 60, promocaoAtiva: true });
      const slugLigada = await escrita.criarProduto(ligada);
      criados.push(slugLigada);

      const desligada = entrada({ preco: 100, precoPromocional: 60, promocaoAtiva: false });
      const slugDesligada = await escrita.criarProduto(desligada);
      criados.push(slugDesligada);

      const comPromo = await leitura.getProductBySlug(slugLigada);
      expect(comPromo!.promotionalPrice).toBe(60);
      expect(comPromo!.discountPercentage).toBe(40);

      // Desligada, o valor fica GUARDADO no banco mas não chega à vitrine.
      const semPromo = await leitura.getProductBySlug(slugDesligada);
      expect(semPromo!.promotionalPrice).toBeUndefined();
      expect(semPromo!.discountPercentage).toBeUndefined();
    });

    it("atualiza os campos sem trocar o slug", async () => {
      // O slug é o endereço do produto. Renomear não pode quebrar o link que a
      // dona já mandou no WhatsApp.
      const e = entrada();
      const slug = await escrita.criarProduto(e);
      criados.push(slug);

      const salvo = await leitura.getProductBySlug(slug);
      await escrita.atualizarProduto(salvo!.id, { ...e, nome: "Nome Corrigido" });

      const depois = await leitura.getProductBySlug(slug);
      expect(depois).not.toBeNull();
      expect(depois!.name).toBe("Nome Corrigido");
      expect(depois!.slug).toBe(slug);
    });

    it("arquivar tira da vitrine sem apagar", async () => {
      const e = entrada();
      const slug = await escrita.criarProduto(e);
      criados.push(slug);

      const salvo = await leitura.getProductBySlug(slug);
      await escrita.arquivarProduto(salvo!.id);

      // A vitrine só enxerga `active`, então o arquivado some de lá.
      expect(await leitura.getProductBySlug(slug)).toBeNull();

      // Mas continua no banco: excluí-lo no fim ainda tem de funcionar.
      expect(await escrita.contarProdutosDaCategoria(categoriaId)).toBeGreaterThan(0);
    });

    it("o painel enxerga rascunho e arquivado, que a vitrine nao ve", async () => {
      // E a diferenca entre a listagem do painel e a da loja. Um painel que
      // escondesse o rascunho deixaria a dona sem como voltar ao produto que
      // comecou a cadastrar ontem.
      const rascunho = entrada({ status: "draft" });
      const slugRascunho = await escrita.criarProduto(rascunho);
      criados.push(slugRascunho);

      expect(await leitura.getProductBySlug(slugRascunho)).toBeNull();

      const doPainel = await escrita.listarProdutosDoPainel();
      const achado = doPainel.find((p) => p.slug === slugRascunho);
      expect(achado).toBeDefined();
      expect(achado!.status).toBe("draft");
    });

    it("devolve o produto pronto para o formulario, com os ids", async () => {
      // O formulario precisa de categoriaId e marcaId para marcar o seletor
      // certo. A vitrine so entrega os slugs, que não servem para isso.
      const e = entrada({ preco: 120, precoPromocional: 90, promocaoAtiva: true });
      const slug = await escrita.criarProduto(e);
      criados.push(slug);

      const paraEditar = await escrita.obterProdutoParaEdicao(slug);
      expect(paraEditar).not.toBeNull();
      expect(paraEditar!.categoriaId).toBe(categoriaId);
      expect(paraEditar!.marcaId).toBe(marcaId);
      expect(paraEditar!.preco).toBe(120);
      expect(paraEditar!.precoPromocional).toBe(90);
      expect(paraEditar!.promocaoAtiva).toBe(true);
      expect(paraEditar!.imagens).toHaveLength(2);
    });

    it("entrega o preco promocional guardado mesmo com a promocao desligada", async () => {
      // A vitrine esconde esse valor; o formulario TEM de mostra-lo, senao
      // religar a promocao obrigaria a redigitar o número — que e exatamente o
      // que o campo promotionalPriceActive existe para evitar.
      const e = entrada({ preco: 120, precoPromocional: 90, promocaoAtiva: false });
      const slug = await escrita.criarProduto(e);
      criados.push(slug);

      const paraEditar = await escrita.obterProdutoParaEdicao(slug);
      expect(paraEditar!.precoPromocional).toBe(90);
      expect(paraEditar!.promocaoAtiva).toBe(false);
    });

    it("devolve null para slug que nao existe", async () => {
      expect(await escrita.obterProdutoParaEdicao("nao-existe-mesmo")).toBeNull();
    });

    it("recusa slug duplicado em vez de gravar por cima", async () => {
      const e = entrada();
      const slug = await escrita.criarProduto(e);
      criados.push(slug);

      await expect(escrita.criarProduto(e)).rejects.toThrow();
    });

    it("conta os produtos de uma categoria", async () => {
      const antes = await escrita.contarProdutosDaCategoria(categoriaId);

      const slug = await escrita.criarProduto(entrada());
      criados.push(slug);

      expect(await escrita.contarProdutosDaCategoria(categoriaId)).toBe(antes + 1);
    });

    it("cria e atualiza categoria", async () => {
      const sufixo = marca();
      const id = await escrita.criarCategoria({
        nome: `Categoria ${sufixo}`,
        slug: `categoria-${sufixo}`,
        iconKey: "gift",
      });
      categoriasCriadas.push(id);

      await escrita.atualizarCategoria(id, {
        id,
        nome: "Categoria Renomeada",
        slug: `categoria-${sufixo}`,
        iconKey: "kit",
      });

      const todas = await leitura.getCategories();
      const salva = todas.find((c) => c.id === id);
      expect(salva?.name).toBe("Categoria Renomeada");
      expect(salva?.iconKey).toBe("kit");
    });

    it("recusa excluir categoria que tem produto, e a categoria continua lá", async () => {
      const sufixo = marca();
      const id = await escrita.criarCategoria({
        nome: `Com Produto ${sufixo}`,
        slug: `com-produto-${sufixo}`,
      });
      categoriasCriadas.push(id);

      const slug = await escrita.criarProduto(entrada({ categoriaId: id }));
      criados.push(slug);

      await expect(escrita.excluirCategoria(id)).rejects.toThrow();

      // O ponto do caso: a recusa não pode ter apagado nada pela metade.
      const todas = await leitura.getCategories();
      expect(todas.some((c) => c.id === id)).toBe(true);
    });

    it("exclui categoria vazia", async () => {
      const sufixo = marca();
      const id = await escrita.criarCategoria({
        nome: `Vazia ${sufixo}`,
        slug: `vazia-${sufixo}`,
      });

      await escrita.excluirCategoria(id);

      const todas = await leitura.getCategories();
      expect(todas.some((c) => c.id === id)).toBe(false);
    });
  });
}
