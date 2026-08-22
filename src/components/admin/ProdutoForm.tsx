"use client";

import { useActionState, useEffect, useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { CampoDeFormulario } from "./CampoDeFormulario";
import { GerenciadorDeImagens } from "./GerenciadorDeImagens";
import { salvarProduto } from "@/app/admin/produtos/actions";
import type { EstadoDoFormulario } from "@/modules/catalog/validacao";
import type { ValoresBrutosDoProduto } from "@/modules/catalog/formulario";
import type { ProductStatus } from "@/modules/catalog/types";
import { gerarSlug } from "@/modules/catalog/slug";

/**
 * O formulario e o que a ação devolve tem a MESMA forma, de propósito: e o que
 * permite reabrir a tela com o que foi digitado depois de uma recusa.
 */
export type ValoresDoProduto = ValoresBrutosDoProduto;

/**
 * Formulário de produto — o MESMO para criar e para editar.
 *
 * Dois formulários separados divergiriam: um ganharia um campo que o outro não
 * teria, e a diferença só apareceria quando alguém reclamasse. O que muda
 * entre os dois modos é o `id` oculto e o texto do botão.
 */
export function ProdutoForm({
  valores,
  categorias,
  marcas,
  podeEscrever,
  motivoDeBloqueio,
}: {
  valores: ValoresDoProduto;
  categorias: { id: string; name: string }[];
  marcas: { id: string; name: string }[];
  podeEscrever: boolean;
  motivoDeBloqueio?: string;
}) {
  const [estado, acao, enviando] = useActionState<
    EstadoDoFormulario<ValoresDoProduto>,
    FormData
  >(salvarProduto, {});
  const prefixo = useId();

  /*
   * O QUE A TELA MOSTRA depois de uma recusa: o que foi digitado, não o que
   * veio do banco.
   *
   * O React 19 reseta os campos não controlados após a action. Trocar o
   * `defaultValue` pelos valores devolvidos faz o reset restaurar o que a
   * pessoa escreveu, em vez de apagar o cadastro inteiro por causa de um campo.
   */
  const atuais = estado.valores ?? valores;
  const editando = Boolean(atuais.id);

  /*
   * OS SELETORES SÃO CONTROLADOS, os campos de texto não. Não e inconsistencia.
   *
   * Após a action, o React reseta o formulario. Para `<input>`, ele atualiza o
   * atributo `value`, então o reset restaura o valor devolvido pela ação e o
   * texto sobrevive. Para `<select>`, não ha atributo equivalente: o reset o
   * devolve a primeira opção — "Escolha…" — e o proximo envio chega ao servidor
   * SEM categoria e SEM marca, mesmo com a tela mostrando o contrario.
   *
   * Foi o que aconteceu de verdade: corrigir um campo e salvar de novo passou a
   * acusar "Escolha uma categoria" num formulario que a mostrava preenchida.
   * Com estado próprio, o seletor guarda a escolha como o gerenciador de
   * imagens já guardava as fotos.
   */
  const [categoriaId, setCategoriaId] = useState(atuais.categoriaId);
  const [marcaId, setMarcaId] = useState(atuais.marcaId);
  const [status, setStatus] = useState<ProductStatus>(atuais.status);

  // O nome vira estado só para a prévia do endereço acompanhar a digitação.
  // O campo continua não controlado — quem o preenche é o defaultValue, e o
  // que chega ao servidor é o valor do DOM.
  const [nomeDigitado, setNomeDigitado] = useState(atuais.nome);

  // useMemo porque `erros` entra nas dependencias do efeito de foco: um array
  // novo a cada render faria o efeito rodar sempre, roubando o foco de quem
  // estivesse digitando.
  const erros = useMemo(() => estado.erros ?? [], [estado]);
  const erroDe = (campo: string) => erros.find((e) => e.campo === campo)?.mensagem;

  /*
   * Leva o foco para o primeiro campo com erro.
   *
   * Sem isto, num formulário longo a mensagem pode nascer fora da tela: a
   * pessoa clica em Salvar, nada parece acontecer, e o erro está três rolagens
   * acima. Mover o foco resolve para quem enxerga e para quem usa leitor de
   * tela ao mesmo tempo.
   */
  useEffect(() => {
    if (erros.length === 0) return;

    const primeiro = erros[0]!.campo;
    const id = primeiro.startsWith("imagens.")
      ? `imagem-${primeiro.endsWith("url") ? "url" : "alt"}-${primeiro.split(".")[1]}`
      : `${prefixo}-${primeiro}`;

    document.getElementById(id)?.focus();
  }, [erros, prefixo]);

  return (
    <form action={acao} className="space-y-8">
      {atuais.id && <input type="hidden" name="id" value={atuais.id} />}
      {editando && <input type="hidden" name="slugAtual" value={atuais.slug} />}

      {!podeEscrever && motivoDeBloqueio && (
        <p className="flex max-w-3xl items-start gap-3 rounded-lg border border-brand-accent/50 bg-surface-raised px-5 py-4 text-sm leading-relaxed text-ink-muted">
          <Icon name="seal" size={18} className="mt-0.5 shrink-0 text-brand-accent" />
          <span>{motivoDeBloqueio}</span>
        </p>
      )}

      {estado.mensagem && (
        <p
          role="alert"
          className="flex max-w-3xl items-start gap-3 rounded-lg border border-error-700/30 bg-error-50 px-5 py-4 text-sm leading-relaxed text-error-700"
        >
          <Icon name="shield" size={18} className="mt-0.5 shrink-0" />
          {estado.mensagem}
        </p>
      )}

      <fieldset disabled={!podeEscrever || enviando} className="space-y-8">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          {/* Identidade */}
          <div className="space-y-5">
            <h2 className="text-eyebrow text-ink-muted">Dados do produto</h2>

            <CampoDeFormulario
              id={`${prefixo}-nome`}
              label="Nome"
              obrigatorio
              erro={erroDe("nome")}
            >
              {(p) => (
                <input
                  {...p}
                  name="nome"
                  type="text"
                  defaultValue={atuais.nome}
                  onChange={(e) => setNomeDigitado(e.target.value)}
                />
              )}
            </CampoDeFormulario>

            <CampoDeFormulario
              id={`${prefixo}-descricaoCurta`}
              label="Descrição curta"
              dica="Uma linha, mostrada no card do catálogo."
              erro={erroDe("descricaoCurta")}
            >
              {(p) => (
                <input {...p} name="descricaoCurta" type="text" defaultValue={atuais.descricaoCurta} />
              )}
            </CampoDeFormulario>

            <CampoDeFormulario
              id={`${prefixo}-descricao`}
              label="Descrição"
              obrigatorio
              dica="Aparece na página do produto."
              erro={erroDe("descricao")}
            >
              {(p) => (
                <textarea {...p} name="descricao" rows={6} defaultValue={atuais.descricao} />
              )}
            </CampoDeFormulario>

            <EnderecoDoProduto
              id={`${prefixo}-slug`}
              valor={atuais.slug}
              previsto={gerarSlug(nomeDigitado)}
              editando={editando}
              erro={erroDe("slug")}
            />
          </div>

          {/* Classificação, preço e publicação */}
          <div className="space-y-5">
            <h2 className="text-eyebrow text-ink-muted">Classificação</h2>

            <CampoDeFormulario
              id={`${prefixo}-categoriaId`}
              label="Categoria"
              obrigatorio
              erro={erroDe("categoriaId")}
            >
              {(p) => (
                <select
                  {...p}
                  name="categoriaId"
                  value={categoriaId}
                  onChange={(e) => setCategoriaId(e.target.value)}
                >
                  <option value="">Escolha…</option>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </CampoDeFormulario>

            <CampoDeFormulario
              id={`${prefixo}-marcaId`}
              label="Marca"
              obrigatorio
              erro={erroDe("marcaId")}
            >
              {(p) => (
                <select
                  {...p}
                  name="marcaId"
                  value={marcaId}
                  onChange={(e) => setMarcaId(e.target.value)}
                >
                  <option value="">Escolha…</option>
                  {marcas.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              )}
            </CampoDeFormulario>

            <h2 className="pt-3 text-eyebrow text-ink-muted">Preço</h2>

            <CampoDeFormulario
              id={`${prefixo}-preco`}
              label="Preço normal"
              obrigatorio
              dica="Pode escrever com vírgula: 149,90"
              erro={erroDe("preco")}
            >
              {(p) => (
                <input
                  {...p}
                  name="preco"
                  type="text"
                  inputMode="decimal"
                  defaultValue={atuais.preco}
                  className={`${p.className} num`}
                />
              )}
            </CampoDeFormulario>

            <Promocao
              prefixo={prefixo}
              precoPromocional={atuais.precoPromocional}
              ativa={atuais.promocaoAtiva}
              erro={erroDe("precoPromocional")}
            />

            <h2 className="pt-3 text-eyebrow text-ink-muted">Publicação</h2>

            <CampoDeFormulario
              id={`${prefixo}-status`}
              label="Situação"
              dica="Rascunho não aparece na loja. Arquivado sai da loja e fica guardado aqui."
              erro={erroDe("status")}
            >
              {(p) => (
                <select
                  {...p}
                  name="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProductStatus)}
                >
                  <option value="draft">Rascunho</option>
                  <option value="active">Publicado na loja</option>
                  <option value="archived">Arquivado</option>
                </select>
              )}
            </CampoDeFormulario>
          </div>
        </div>

        <GerenciadorDeImagens
          imagensIniciais={atuais.imagens}
          erros={erros}
          desabilitado={!podeEscrever || enviando}
        />
      </fieldset>

      {podeEscrever && (
        <div className="flex flex-wrap items-center gap-4 border-t border-border pt-6">
          <Button type="submit" disabled={enviando}>
            {enviando ? "Salvando…" : editando ? "Salvar alterações" : "Criar produto"}
          </Button>

          {erros.length > 0 && (
            <p role="alert" className="text-xs font-medium text-error-700">
              {erros.length === 1
                ? "Há 1 campo para corrigir acima."
                : `Há ${erros.length} campos para corrigir acima.`}
            </p>
          )}
        </div>
      )}
    </form>
  );
}

/**
 * O endereço fica RECOLHIDO, e não some.
 *
 * Ao criar, ele é gerado do nome e ninguém precisa pensar nele. Ao editar,
 * mudá-lo quebra todo link já compartilhado — então o campo existe, mas exige
 * um clique deliberado e diz o que acontece antes de a pessoa digitar.
 */
function EnderecoDoProduto({
  id,
  valor,
  previsto,
  editando,
  erro,
}: {
  id: string;
  valor: string;
  /** O endereço que o nome digitado geraria, enquanto nada foi salvo ainda. */
  previsto: string;
  editando: boolean;
  erro?: string;
}) {
  /*
   * Aberto DERIVADO, não sincronizado por efeito.
   *
   * A versão com `useEffect(() => setAberto(true))` dispara um render em
   * cascata a cada erro novo. Aqui o estado guarda so a intenção da pessoa —
   * ela clicou para abrir — e o erro forca a abertura por conjunção. Um campo
   * recolhido com erro dentro seria um erro que ninguém consegue ver.
   */
  const [abertoPelaPessoa, setAberto] = useState(false);
  const aberto = abertoPelaPessoa || Boolean(erro);

  if (!aberto) {
    return (
      <div className="rounded-sm border border-dashed border-border px-4 py-3">
        {/* Mostra o endereço ANTES de salvar. Sem isto a dona só descobria o
            endereço depois de criar o produto — e o campo de alterar existe
            justamente para ela decidir antes. */}
        <p className="text-xs text-ink-muted">
          Endereço na loja:{" "}
          <code className="text-ink">/produto/{valor || previsto || "…"}</code>
        </p>
        <button
          type="button"
          onClick={() => setAberto(true)}
          className="mt-1 min-h-11 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary hover:underline"
        >
          {editando ? "Alterar endereço" : "Definir endereço manualmente"}
        </button>
      </div>
    );
  }

  return (
    <CampoDeFormulario
      id={id}
      label="Endereço na loja"
      erro={erro}
      dica={
        editando
          ? "Mudar o endereço quebra os links deste produto que já foram compartilhados. Só altere se souber que ninguém tem o link antigo."
          : "Deixe em branco para gerar a partir do nome."
      }
    >
      {(p) => <input {...p} name="slug" type="text" defaultValue={valor} />}
    </CampoDeFormulario>
  );
}

/**
 * Preço promocional e o botão que o liga.
 *
 * O campo de valor continua editável com a promoção desligada — é o ponto do
 * `promotionalPriceActive`: o número da campanha passada fica guardado, pronto
 * para religar sem redigitar.
 */
function Promocao({
  prefixo,
  precoPromocional,
  ativa,
  erro,
}: {
  prefixo: string;
  precoPromocional: string;
  ativa: boolean;
  erro?: string;
}) {
  const [ligada, setLigada] = useState(ativa);

  return (
    <div className="space-y-3 rounded-sm border border-border bg-surface-raised p-4">
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink">
        <input
          type="checkbox"
          name="promocaoAtiva"
          defaultChecked={ativa}
          onChange={(e) => setLigada(e.target.checked)}
          className="size-5 shrink-0 accent-brand-primary"
        />
        Promoção ativa
      </label>

      <CampoDeFormulario
        id={`${prefixo}-precoPromocional`}
        label="Preço promocional"
        erro={erro}
        dica={
          ligada
            ? "Precisa ser menor que o preço normal."
            : "Guardado, mas sem efeito na loja enquanto a promoção estiver desligada."
        }
      >
        {(p) => (
          <input
            {...p}
            name="precoPromocional"
            type="text"
            inputMode="decimal"
            defaultValue={precoPromocional}
            className={`${p.className} num`}
          />
        )}
      </CampoDeFormulario>
    </div>
  );
}
