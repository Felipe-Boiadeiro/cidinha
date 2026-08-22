"use client";

import { useActionState, useEffect, useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { CampoDeFormulario } from "./CampoDeFormulario";
import { GerenciadorDeImagens, type ImagemDoFormulario } from "./GerenciadorDeImagens";
import { salvarProduto } from "@/app/admin/produtos/actions";
import type { EstadoDoFormulario } from "@/modules/catalog/validacao";
import type { ProductStatus } from "@/modules/catalog/types";

export interface ValoresDoProduto {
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
  imagens: ImagemDoFormulario[];
}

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
  const [estado, acao, enviando] = useActionState<EstadoDoFormulario, FormData>(
    salvarProduto,
    {},
  );
  const prefixo = useId();
  const editando = Boolean(valores.id);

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
      {valores.id && <input type="hidden" name="id" value={valores.id} />}
      {editando && <input type="hidden" name="slugAtual" value={valores.slug} />}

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
              {(p) => <input {...p} name="nome" type="text" defaultValue={valores.nome} />}
            </CampoDeFormulario>

            <CampoDeFormulario
              id={`${prefixo}-descricaoCurta`}
              label="Descrição curta"
              dica="Uma linha, mostrada no card do catálogo."
              erro={erroDe("descricaoCurta")}
            >
              {(p) => (
                <input {...p} name="descricaoCurta" type="text" defaultValue={valores.descricaoCurta} />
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
                <textarea {...p} name="descricao" rows={6} defaultValue={valores.descricao} />
              )}
            </CampoDeFormulario>

            <EnderecoDoProduto
              id={`${prefixo}-slug`}
              valor={valores.slug}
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
                <select {...p} name="categoriaId" defaultValue={valores.categoriaId}>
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
                <select {...p} name="marcaId" defaultValue={valores.marcaId}>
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
                  defaultValue={valores.preco}
                  className={`${p.className} num`}
                />
              )}
            </CampoDeFormulario>

            <Promocao
              prefixo={prefixo}
              precoPromocional={valores.precoPromocional}
              ativa={valores.promocaoAtiva}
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
                <select {...p} name="status" defaultValue={valores.status}>
                  <option value="draft">Rascunho</option>
                  <option value="active">Publicado na loja</option>
                  <option value="archived">Arquivado</option>
                </select>
              )}
            </CampoDeFormulario>
          </div>
        </div>

        <GerenciadorDeImagens
          imagensIniciais={valores.imagens}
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
  editando,
  erro,
}: {
  id: string;
  valor: string;
  editando: boolean;
  erro?: string;
}) {
  /*
   * Aberto DERIVADO, nao sincronizado por efeito.
   *
   * A versao com `useEffect(() => setAberto(true))` dispara um render em
   * cascata a cada erro novo. Aqui o estado guarda so a intencao da pessoa —
   * ela clicou para abrir — e o erro forca a abertura por conjuncao. Um campo
   * recolhido com erro dentro seria um erro que ninguem consegue ver.
   */
  const [abertoPelaPessoa, setAberto] = useState(false);
  const aberto = abertoPelaPessoa || Boolean(erro);

  if (!aberto) {
    return (
      <div className="rounded-sm border border-dashed border-border px-4 py-3">
        <p className="text-xs text-ink-muted">
          Endereço na loja:{" "}
          <code className="text-ink">/produto/{valor || "…"}</code>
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
