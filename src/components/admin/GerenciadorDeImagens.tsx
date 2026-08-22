"use client";

import { useState } from "react";
import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import type { ErroDeValidacao } from "@/modules/catalog/validacao";

export interface ImagemDoFormulario {
  url: string;
  altText: string;
}

/**
 * GERENCIADOR DE IMAGENS DO PRODUTO.
 *
 * A PRIMEIRA DA LISTA É A CAPA — não há um botão "principal" separado. O
 * schema guarda `position`, e a capa é a posição 0; um campo à parte seria uma
 * segunda fonte de verdade sobre a mesma coisa, e as duas acabariam
 * discordando. Mover para o topo é como se define a capa, e a etiqueta na
 * primeira linha diz isso na tela.
 *
 * Os campos se chamam `imagemUrl` e `imagemAlt`, repetidos. `FormData.getAll`
 * preserva a ordem do documento, então a ordem visual É a ordem gravada, sem
 * campo de índice para manter sincronizado.
 */
export function GerenciadorDeImagens({
  imagensIniciais,
  erros,
  desabilitado,
}: {
  imagensIniciais: ImagemDoFormulario[];
  erros: ErroDeValidacao[];
  desabilitado?: boolean;
}) {
  const [imagens, setImagens] = useState<ImagemDoFormulario[]>(
    imagensIniciais.length > 0 ? imagensIniciais : [{ url: "", altText: "" }],
  );

  const erroDe = (indice: number, campo: "url" | "altText") =>
    erros.find((e) => e.campo === `imagens.${indice}.${campo}`)?.mensagem;

  const erroGeral = erros.find((e) => e.campo === "imagens")?.mensagem;

  function alterar(indice: number, campo: keyof ImagemDoFormulario, valor: string) {
    setImagens((atual) =>
      atual.map((img, i) => (i === indice ? { ...img, [campo]: valor } : img)),
    );
  }

  function mover(indice: number, direcao: -1 | 1) {
    const destino = indice + direcao;
    if (destino < 0 || destino >= imagens.length) return;

    setImagens((atual) => {
      const copia = [...atual];
      [copia[indice], copia[destino]] = [copia[destino]!, copia[indice]!];
      return copia;
    });
  }

  function remover(indice: number) {
    // Nunca fica sem nenhuma linha: uma lista vazia não daria onde clicar para
    // recomeçar, e a validação exige ao menos uma imagem de qualquer forma.
    setImagens((atual) =>
      atual.length === 1 ? [{ url: "", altText: "" }] : atual.filter((_, i) => i !== indice),
    );
  }

  return (
    <section aria-labelledby="titulo-imagens">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="titulo-imagens" className="text-eyebrow text-ink-muted">
          Imagens
        </h2>
        <p className="text-xs text-ink-muted">
          A primeira da lista é a que aparece na vitrine.
        </p>
      </div>

      {erroGeral && (
        <p role="alert" className="mb-3 rounded-sm border border-error-700/30 bg-error-50 px-4 py-3 text-xs font-medium text-error-700">
          {erroGeral}
        </p>
      )}

      <ul className="space-y-3">
        {imagens.map((imagem, i) => (
          <li
            key={i}
            className="rounded-lg border border-border bg-surface-raised p-4"
          >
            {/* Miniatura AO LADO, inclusive no celular. Empilhada, uma prévia
                vazia ocupava quase meia tela de rolagem, e um produto com
                quatro fotos virava uma página inteira de quadrados cinzas. */}
            <div className="flex gap-3 sm:gap-4">
              <Previsualizacao url={imagem.url} capa={i === 0} />

              <div className="min-w-0 flex-1 space-y-3">
                <div>
                  <label
                    htmlFor={`imagem-url-${i}`}
                    className="mb-1.5 block text-xs font-medium text-ink"
                  >
                    Endereço da imagem
                  </label>
                  <input
                    id={`imagem-url-${i}`}
                    name="imagemUrl"
                    type="url"
                    inputMode="url"
                    placeholder="https://…"
                    value={imagem.url}
                    disabled={desabilitado}
                    onChange={(e) => alterar(i, "url", e.target.value)}
                    aria-invalid={erroDe(i, "url") ? true : undefined}
                    aria-describedby={erroDe(i, "url") ? `imagem-url-${i}-erro` : undefined}
                    className={campoClasse(Boolean(erroDe(i, "url")))}
                  />
                  {erroDe(i, "url") && (
                    <p id={`imagem-url-${i}-erro`} className="mt-1.5 text-xs font-medium text-error-700">
                      {erroDe(i, "url")}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`imagem-alt-${i}`}
                    className="mb-1.5 block text-xs font-medium text-ink"
                  >
                    Descrição da imagem
                  </label>
                  <input
                    id={`imagem-alt-${i}`}
                    name="imagemAlt"
                    type="text"
                    placeholder="Frasco âmbar sobre bandeja de madeira"
                    value={imagem.altText}
                    disabled={desabilitado}
                    onChange={(e) => alterar(i, "altText", e.target.value)}
                    aria-invalid={erroDe(i, "altText") ? true : undefined}
                    aria-describedby={`imagem-alt-${i}-dica${erroDe(i, "altText") ? ` imagem-alt-${i}-erro` : ""}`}
                    className={campoClasse(Boolean(erroDe(i, "altText")))}
                  />
                  <p id={`imagem-alt-${i}-dica`} className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                    Lida em voz alta por quem usa leitor de tela, e mostrada se
                    a foto não carregar. Descreva o que se vê.
                  </p>
                  {erroDe(i, "altText") && (
                    <p id={`imagem-alt-${i}-erro`} className="mt-1.5 text-xs font-medium text-error-700">
                      {erroDe(i, "altText")}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
              <BotaoDeLinha
                rotulo={`Mover a imagem ${i + 1} para cima`}
                icone="chevron-down"
                classeIcone="rotate-180"
                onClick={() => mover(i, -1)}
                desabilitado={desabilitado || i === 0}
              />
              <BotaoDeLinha
                rotulo={`Mover a imagem ${i + 1} para baixo`}
                icone="chevron-down"
                onClick={() => mover(i, 1)}
                desabilitado={desabilitado || i === imagens.length - 1}
              />
              <BotaoDeLinha
                rotulo={`Remover a imagem ${i + 1}`}
                icone="trash"
                onClick={() => remover(i)}
                desabilitado={desabilitado}
                perigo
              />
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        disabled={desabilitado}
        onClick={() => setImagens((a) => [...a, { url: "", altText: "" }])}
        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-sm border border-border px-4 text-xs font-semibold uppercase tracking-[0.1em] text-brand-primary transition-colors hover:border-brand-primary disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Icon name="plus" size={15} />
        Acrescentar imagem
      </button>
    </section>
  );
}

function campoClasse(comErro: boolean): string {
  return [
    "min-h-12 w-full rounded-sm border bg-surface px-3.5 text-sm text-ink",
    "outline-none focus-visible:ring-2 focus-visible:ring-brand-accent",
    "disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-ink-muted",
    comErro ? "border-error-700" : "border-border focus-visible:border-brand-primary",
  ].join(" ");
}

/**
 * Prévia da foto, pelo MESMO caminho que a loja usa.
 *
 * `next/image` otimizado de propósito, não `unoptimized`: o que precisa ser
 * provado aqui é que o servidor da loja consegue buscar aquele endereço. Uma
 * prévia que carrega direto no navegador passaria mesmo com um host que recusa
 * requisição de servidor — e a foto só falharia depois, na vitrine.
 *
 * Quando falha, a prévia DIZ que falhou. Um quadrado vazio faria a dona salvar
 * achando que deu certo, e descobrir pelo cliente.
 */
function Previsualizacao({ url, capa }: { url: string; capa: boolean }) {
  const [falhou, setFalhou] = useState(false);
  const vazio = url.trim() === "";

  return (
    <div className="w-24 shrink-0 sm:w-40">
      <div className="relative aspect-square overflow-hidden rounded-sm border border-border bg-surface-sunken">
        {vazio ? (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-ink-muted">
            <Icon name="image" size={20} />
            <span className="text-center text-[0.5625rem] uppercase leading-tight tracking-[0.08em]">
              Sem imagem
            </span>
          </span>
        ) : falhou ? (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 px-2 text-center text-error-700">
            <Icon name="close" size={20} />
            <span className="text-[0.5625rem] leading-tight">
              Não foi possível carregar
            </span>
          </span>
        ) : (
          <Image
            key={url}
            src={url}
            alt=""
            fill
            sizes="160px"
            className="object-cover"
            onError={() => setFalhou(true)}
            onLoad={() => setFalhou(false)}
          />
        )}
      </div>

      {capa && (
        <p className="mt-1.5 flex items-center justify-center gap-1 text-[0.5625rem] font-semibold uppercase tracking-[0.1em] text-brand-primary">
          <Icon name="check" size={12} />
          Capa
        </p>
      )}
    </div>
  );
}

function BotaoDeLinha({
  rotulo,
  icone,
  classeIcone,
  onClick,
  desabilitado,
  perigo,
}: {
  rotulo: string;
  icone: "chevron-down" | "trash";
  classeIcone?: string;
  onClick: () => void;
  desabilitado?: boolean;
  perigo?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={desabilitado}
      // O rótulo é invisível mas completo ("Mover a imagem 2 para cima"): num
      // formulário com cinco fotos, seis botões chamados "mover" não dizem
      // nada a quem navega por leitor de tela.
      aria-label={rotulo}
      title={rotulo}
      className={[
        "inline-flex size-11 items-center justify-center rounded-sm border transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-40",
        perigo
          ? "border-border text-error-700 hover:border-error-700"
          : "border-border text-ink hover:border-brand-primary hover:text-brand-primary",
      ].join(" ")}
    >
      <Icon name={icone} size={16} className={classeIcone} />
    </button>
  );
}
