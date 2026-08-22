import type { ProductStatus } from "./types";
import { NOMES_DE_ICONE } from "@/components/ui/icon-names";

/**
 * REGRAS DE CADASTRO.
 *
 * Funções puras: não tocam banco e não sabem o que é FormData. A Server Action
 * traduz o formulário para estas formas, chama daqui e devolve os erros à tela.
 *
 * Devolvem LISTA, nunca lançam na primeira falha. Quem preencheu três campos
 * errados merece ver os três de uma vez — validação que para no primeiro erro
 * transforma um cadastro em três idas e voltas.
 *
 * O `campo` de cada erro é o que permite à tela levar o foco para o lugar
 * certo. Para imagem ele é indexado (`imagens.2.altText`), porque "falta texto
 * alternativo" sem dizer em qual das cinco fotos não ajuda ninguém.
 */

export interface EntradaImagem {
  url: string;
  altText: string;
}

export interface EntradaProduto {
  nome: string;
  slug: string;
  descricao: string;
  descricaoCurta?: string;
  categoriaId: string;
  marcaId: string;
  preco: number;
  precoPromocional?: number;
  promocaoAtiva: boolean;
  status: ProductStatus;
  imagens: EntradaImagem[];

  /*
   * ENTREGA - opcionais na entrada, obrigatorios no banco.
   *
   * O schema exige weightGrams e dimensionsCm porque a cotacao de frete
   * (Melhor Envio, ADR-006) depende deles. O formulario simples não os pede,
   * então o repositorio grava 0.
   *
   * ZERO SIGNIFICA "NÃO INFORMADO", nunca "pesa zero". Quando a Fase 3 ligar a
   * cotacao, ela precisa RECUSAR cotar um item com 0 e pedir a medida — cotar
   * com peso zero devolveria um frete barato e errado, e a loja pagaria a
   * diferenca sem perceber.
   */
  pesoGramas?: number;
  dimensoesCm?: { altura: number; largura: number; profundidade: number };
}

export interface EntradaCategoria {
  /** Presente ao editar. Ausente ao criar. */
  id?: string;
  nome: string;
  slug: string;
  iconKey?: string;
}

export interface ErroDeValidacao {
  campo: string;
  mensagem: string;
}

/**
 * O que a Server Action devolve para a tela.
 *
 * Vive AQUI, e não num arquivo "use server": tudo que um modulo "use server"
 * exporta e tratado como endpoint, e um tipo compartilhado entre duas telas
 * não tem por que virar isso. Aqui e so tipo, apagado na compilacao.
 */
export interface EstadoDoFormulario<V = unknown> {
  erros?: ErroDeValidacao[];
  /** Mensagem geral, para falha que não pertence a um campo. */
  mensagem?: string;
  /**
   * O que foi digitado, devolvido para a tela.
   *
   * O React 19 reseta os campos não controlados depois que uma action roda.
   * Sem devolver os valores, uma recusa de validação apagaria o formulario
   * inteiro e a dona recomecaria o cadastro do zero.
   */
  valores?: V;
}

/**
 * A URL é utilizável como imagem de produto?
 *
 * Exige `https`. Não é purismo: a CSP da loja declara `img-src https:`, então
 * uma URL `http` seria bloqueada pelo navegador e a foto simplesmente não
 * apareceria — sem erro visível para quem cadastrou.
 *
 * `new URL` recusa sozinho caminho relativo e texto solto. O teste de
 * protocolo é o que barra `javascript:`, que passa pelo construtor.
 */
function urlDeImagemValida(url: string): boolean {
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

export function validarProduto(
  entrada: EntradaProduto,
  categorias: string[],
  marcas: string[],
): ErroDeValidacao[] {
  const erros: ErroDeValidacao[] = [];
  const acusar = (campo: string, mensagem: string) => erros.push({ campo, mensagem });

  if (!entrada.nome.trim()) {
    acusar("nome", "O produto precisa de um nome.");
  }

  if (!entrada.slug.trim()) {
    acusar(
      "slug",
      "Não foi possível gerar um endereço a partir deste nome. Use ao menos uma letra ou número.",
    );
  }

  if (!entrada.descricao.trim()) {
    acusar("descricao", "A descrição aparece na página do produto e não pode ficar vazia.");
  }

  if (!categorias.includes(entrada.categoriaId)) {
    acusar("categoriaId", "Escolha uma categoria.");
  }

  if (!marcas.includes(entrada.marcaId)) {
    acusar("marcaId", "Escolha uma marca.");
  }

  const precoValido = Number.isFinite(entrada.preco) && entrada.preco > 0;
  if (!precoValido) {
    acusar("preco", "O preço precisa ser maior que zero.");
  }

  /*
   * A promoção só é conferida quando está LIGADA.
   *
   * Desligada, o número não chega à vitrine — recusar um valor incoerente ali
   * impediria a dona de salvar o resto do cadastro por causa de um campo que
   * não está em uso. É também o que faz o botão de ligar/desligar valer a
   * pena: o valor da campanha passada fica guardado sem atrapalhar.
   */
  if (entrada.promocaoAtiva) {
    const promo = entrada.precoPromocional;

    if (promo === undefined || !Number.isFinite(promo) || promo <= 0) {
      acusar(
        "precoPromocional",
        "Para ativar a promoção, informe o preço promocional.",
      );
    } else if (precoValido && promo >= entrada.preco) {
      // Promocional >= original produz desconto zero ou negativo. A vitrine
      // anunciaria "OFF" num produto que não baixou — ou que subiu.
      acusar(
        "precoPromocional",
        "O preço promocional precisa ser menor que o preço normal.",
      );
    }
  }

  if (entrada.imagens.length === 0) {
    // Produto sem imagem faz `paraListItem` lançar no repositório Prisma, e o
    // erro derruba a listagem inteira — não só este produto.
    acusar("imagens", "Adicione ao menos uma imagem.");
  }

  entrada.imagens.forEach((imagem, i) => {
    if (!urlDeImagemValida(imagem.url)) {
      acusar(`imagens.${i}.url`, "Informe um endereço de imagem começando com https://");
    }
    if (!imagem.altText.trim()) {
      // RNF05. O schema declara a coluna NOT NULL pelo mesmo motivo.
      acusar(
        `imagens.${i}.altText`,
        "Descreva a imagem para quem usa leitor de tela.",
      );
    }
  });

  return erros;
}

export function validarCategoria(
  entrada: EntradaCategoria,
  outras: { id: string; slug: string }[],
): ErroDeValidacao[] {
  const erros: ErroDeValidacao[] = [];
  const acusar = (campo: string, mensagem: string) => erros.push({ campo, mensagem });

  if (!entrada.nome.trim()) {
    acusar("nome", "A categoria precisa de um nome.");
  }

  if (!entrada.slug.trim()) {
    acusar("slug", "Não foi possível gerar um endereço a partir deste nome.");
  } else if (outras.some((c) => c.slug === entrada.slug && c.id !== entrada.id)) {
    // A comparação por `id` é o que permite editar o nome de uma categoria
    // sem que ela acuse colisão consigo mesma.
    acusar("slug", "Já existe uma categoria com este endereço.");
  }

  if (entrada.iconKey && !NOMES_DE_ICONE.includes(entrada.iconKey as never)) {
    // O componente Icon não conhece o nome e não renderiza nada: a categoria
    // apareceria sem ícone, sem ninguém entender por quê.
    acusar("iconKey", "Este ícone não existe no design system.");
  }

  return erros;
}
