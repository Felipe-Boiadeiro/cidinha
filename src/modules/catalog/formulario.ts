import type { ProductStatus } from "./types";
import type { EntradaProduto, EntradaCategoria } from "./validacao";
import { gerarSlug } from "./slug";

/**
 * TRADUÇÃO DO FORMULÁRIO.
 *
 * `FormData` só devolve string. Aqui ela vira as formas que a validação
 * entende — e é o único lugar que sabe como os campos se chamam na tela.
 *
 * Funções puras: recebem `FormData` e devolvem objeto. Nada de banco, nada de
 * sessão. É o que permite testar a leitura do preço sem subir servidor.
 */

const texto = (fd: FormData, campo: string): string =>
  String(fd.get(campo) ?? "").trim();

/**
 * Preço digitado por gente → número.
 *
 * NO BRASIL SE DIGITA `149,90`, e `Number("149,90")` é `NaN`. Sem tratar a
 * vírgula, todo preço digitado do jeito natural seria recusado como inválido,
 * e a dona não teria como adivinhar que o problema era a pontuação.
 *
 * A distinção entre vazio e inválido importa: vazio devolve `undefined`
 * (o preço promocional em branco significa "não tem"), texto sem sentido
 * devolve `NaN` (é erro, e a validação precisa acusar). Tratar os dois como
 * `undefined` faria "abc" no preço passar como campo não preenchido.
 */
export function lerPreco(valor: string | null): number | undefined {
  if (valor === null) return undefined;

  const limpo = valor.replace(/[R$\s]/g, "").trim();
  if (!limpo) return undefined;

  /*
   * Ponto de milhar sai, vírgula decimal vira ponto.
   *
   * A ordem importa: em "1.234,56" o ponto é milhar. A presença da vírgula é o
   * que revela isso — sem vírgula, "1.234" é ambíguo, e aí o ponto é tratado
   * como decimal, que é o que quem digita no teclado numérico espera.
   */
  const normalizado = limpo.includes(",")
    ? limpo.replace(/\./g, "").replace(",", ".")
    : limpo;

  return Number(normalizado);
}

/** Caixa de seleção desmarcada NÃO é enviada pelo navegador — ausência é `false`. */
const lerCaixa = (fd: FormData, campo: string): boolean => fd.get(campo) !== null;

/**
 * O formulário exatamente como foi preenchido, ainda em texto.
 *
 * EXISTE POR CAUSA DE UM BUG REAL: o React 19 reseta os campos não controlados
 * depois que uma action roda. Numa recusa de validação o formulário voltava
 * aos valores iniciais e a dona perdia tudo que tinha digitado — menos as
 * imagens, que são controladas por estado e por isso sobreviviam. Preencher um
 * cadastro longo, errar um campo e recomeçar do zero.
 *
 * A ação devolve isto junto com os erros, e a tela usa como novo `defaultValue`.
 * O preço volta COM a vírgula, do jeito que foi escrito: devolvê-lo como
 * "89.9" faria o campo trocar a pontuação sozinho na frente de quem está
 * corrigindo outro campo.
 */
export interface ValoresBrutosDoProduto {
  id?: string;
  nome: string;
  slug: string;
  descricao: string;
  descricaoCurta: string;
  categoriaId: string;
  marcaId: string;
  preco: string;
  precoPromocional: string;
  promocaoAtiva: boolean;
  status: ProductStatus;
  imagens: { url: string; altText: string }[];
}

export function lerValoresBrutos(formData: FormData): ValoresBrutosDoProduto {
  const nome = texto(formData, "nome");

  /*
   * O slug informado é NORMALIZADO, não aceito como veio.
   *
   * Quem edita o endereço de propósito ainda pode digitar "Meu Produto" ali, e
   * isso viraria uma URL com espaço e maiúscula. Passar pelo mesmo gerador
   * garante que todo slug tenha a mesma forma, venha ele do nome ou da mão.
   */
  const slugInformado = texto(formData, "slug");
  const slug = slugInformado ? gerarSlug(slugInformado) : gerarSlug(nome);

  const urls = formData.getAll("imagemUrl").map((v) => String(v).trim());
  const alts = formData.getAll("imagemAlt").map((v) => String(v).trim());

  const imagens = urls
    .map((url, i) => ({ url, altText: alts[i] ?? "" }))
    // Linha totalmente em branco é a linha vazia que o formulário mantém no
    // fim para facilitar acrescentar — não é imagem que a dona preencheu.
    // Linha com URL e sem texto alternativo FICA: é justamente o erro que a
    // validação existe para apontar.
    .filter((img) => img.url !== "" || img.altText !== "");

  return {
    // Sem o id, uma recusa de validação transformaria a edição em criação, e
    // salvar depois criaria um produto duplicado em vez de corrigir o atual.
    id: texto(formData, "id") || undefined,
    nome,
    slug,
    descricao: texto(formData, "descricao"),
    descricaoCurta: texto(formData, "descricaoCurta"),
    categoriaId: texto(formData, "categoriaId"),
    marcaId: texto(formData, "marcaId"),
    preco: texto(formData, "preco"),
    precoPromocional: texto(formData, "precoPromocional"),
    promocaoAtiva: lerCaixa(formData, "promocaoAtiva"),
    status: (texto(formData, "status") || "draft") as ProductStatus,
    imagens,
  };
}

/**
 * O formulário na forma que a validação e o banco entendem.
 *
 * Deriva de `lerValoresBrutos` em vez de reler o `FormData`: duas leituras do
 * mesmo formulário divergiriam, e o resultado seria a tela mostrar um valor e
 * o banco receber outro.
 */
export function lerEntradaProduto(formData: FormData): EntradaProduto {
  const brutos = lerValoresBrutos(formData);

  return {
    nome: brutos.nome,
    slug: brutos.slug,
    descricao: brutos.descricao,
    descricaoCurta: brutos.descricaoCurta || undefined,
    categoriaId: brutos.categoriaId,
    marcaId: brutos.marcaId,
    preco: lerPreco(brutos.preco) ?? Number.NaN,
    precoPromocional: lerPreco(brutos.precoPromocional),
    promocaoAtiva: brutos.promocaoAtiva,
    status: brutos.status,
    imagens: brutos.imagens,
  };
}

export function lerEntradaCategoria(formData: FormData): EntradaCategoria {
  const nome = texto(formData, "nome");
  const slugInformado = texto(formData, "slug");

  return {
    id: texto(formData, "id") || undefined,
    nome,
    slug: slugInformado ? gerarSlug(slugInformado) : gerarSlug(nome),
    // A opção "sem ícone" do seletor manda string vazia. Passá-la adiante
    // faria a validação recusar "" como ícone inexistente.
    iconKey: texto(formData, "iconKey") || undefined,
  };
}
