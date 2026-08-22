"use client";

import { useActionState, useId, useMemo } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { CampoDeFormulario } from "./CampoDeFormulario";
import { salvarCategoria } from "@/app/admin/categorias/actions";
import type {
  EstadoDoFormulario,
  EntradaCategoria,
} from "@/modules/catalog/validacao";
import type { IconName } from "@/components/ui/icon-names";

export interface ValoresDaCategoria {
  id?: string;
  nome: string;
  slug: string;
  iconKey: string;
}

/**
 * Ícones oferecidos para categoria.
 *
 * Um recorte dos que existem, não a lista inteira: `close`, `menu` e
 * `chevron-down` são ícones de interface, e oferecê-los deixaria a dona
 * escolher um "X" para representar Perfumes. A validação aceita qualquer nome
 * do design system — esta lista é curadoria da tela, não regra de negócio.
 */
const ICONES_DE_CATEGORIA: IconName[] = [
  "perfume",
  "lipstick",
  "hair",
  "dropper",
  "body",
  "gift",
  "kit",
  "sparkle",
  "leaf",
  "star",
  "bag",
  "heart",
];

export function CategoriaForm({
  valores,
  podeEscrever,
  motivoDeBloqueio,
}: {
  valores: ValoresDaCategoria;
  podeEscrever: boolean;
  motivoDeBloqueio?: string;
}) {
  const [estado, acao, enviando] = useActionState<
    EstadoDoFormulario<EntradaCategoria>,
    FormData
  >(salvarCategoria, {});
  const prefixo = useId();

  // Mesma razao do formulario de produto: o React reseta os campos apos a
  // action, e sem devolver o digitado a recusa apagaria o que foi escrito.
  const devolvidos = estado.valores;
  const atuais = devolvidos
    ? { id: devolvidos.id, nome: devolvidos.nome, slug: devolvidos.slug, iconKey: devolvidos.iconKey ?? "" }
    : valores;
  const editando = Boolean(atuais.id);

  const erros = useMemo(() => estado.erros ?? [], [estado]);
  const erroDe = (campo: string) => erros.find((e) => e.campo === campo)?.mensagem;

  return (
    <form action={acao} className="max-w-xl space-y-6">
      {atuais.id && <input type="hidden" name="id" value={atuais.id} />}

      {!podeEscrever && motivoDeBloqueio && (
        <p className="flex items-start gap-3 rounded-lg border border-brand-accent/50 bg-surface-raised px-5 py-4 text-sm leading-relaxed text-ink-muted">
          <Icon name="seal" size={18} className="mt-0.5 shrink-0 text-brand-accent" />
          <span>{motivoDeBloqueio}</span>
        </p>
      )}

      {estado.mensagem && (
        <p
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-error-700/30 bg-error-50 px-5 py-4 text-sm leading-relaxed text-error-700"
        >
          <Icon name="shield" size={18} className="mt-0.5 shrink-0" />
          {estado.mensagem}
        </p>
      )}

      <fieldset disabled={!podeEscrever || enviando} className="space-y-6">
        <CampoDeFormulario
          id={`${prefixo}-nome`}
          label="Nome"
          obrigatorio
          erro={erroDe("nome")}
        >
          {(p) => <input {...p} name="nome" type="text" defaultValue={atuais.nome} />}
        </CampoDeFormulario>

        {editando && (
          <CampoDeFormulario
            id={`${prefixo}-slug`}
            label="Endereço na loja"
            erro={erroDe("slug")}
            dica="Mudar o endereço quebra os links desta categoria que já foram compartilhados."
          >
            {(p) => <input {...p} name="slug" type="text" defaultValue={atuais.slug} />}
          </CampoDeFormulario>
        )}

        <SeletorDeIcone
          nome="iconKey"
          escolhido={atuais.iconKey}
          erro={erroDe("iconKey")}
        />
      </fieldset>

      {podeEscrever && (
        <div className="border-t border-border pt-6">
          <Button type="submit" disabled={enviando}>
            {enviando ? "Salvando…" : editando ? "Salvar alterações" : "Criar categoria"}
          </Button>
        </div>
      )}
    </form>
  );
}

/**
 * Escolha do ícone MOSTRANDO o ícone, não o nome dele.
 *
 * Uma lista suspensa com "dropper", "kit" e "seal" obrigaria a dona a decorar
 * o vocabulário do design system para descobrir qual desenho é qual. Aqui ela
 * vê os desenhos e clica.
 *
 * São `radio` de verdade, não botões: as setas do teclado percorrem o grupo,
 * e o leitor de tela anuncia "3 de 12" sozinho. Uma grade de `<button>`
 * perderia as duas coisas.
 */
function SeletorDeIcone({
  nome,
  escolhido,
  erro,
}: {
  nome: string;
  escolhido: string;
  erro?: string;
}) {
  const idErro = `${nome}-erro`;

  return (
    <fieldset aria-describedby={erro ? idErro : undefined}>
      <legend className="mb-1.5 text-xs font-medium text-ink">Ícone</legend>
      <p className="mb-3 text-xs text-ink-muted">
        Aparece ao lado do nome da categoria no menu e na vitrine.
      </p>

      <div className="flex flex-wrap gap-2">
        <OpcaoDeIcone nome={nome} valor="" escolhido={escolhido} rotulo="Sem ícone" />
        {ICONES_DE_CATEGORIA.map((icone) => (
          <OpcaoDeIcone
            key={icone}
            nome={nome}
            valor={icone}
            escolhido={escolhido}
            rotulo={icone}
          />
        ))}
      </div>

      {erro && (
        <p id={idErro} className="mt-2 text-xs font-medium text-error-700">
          {erro}
        </p>
      )}
    </fieldset>
  );
}

function OpcaoDeIcone({
  nome,
  valor,
  escolhido,
  rotulo,
}: {
  nome: string;
  valor: string;
  escolhido: string;
  rotulo: string;
}) {
  return (
    <label
      className="relative flex size-12 cursor-pointer items-center justify-center rounded-sm border border-border text-ink-muted transition-colors hover:border-brand-primary has-[:checked]:border-brand-primary has-[:checked]:bg-brand-primary has-[:checked]:text-ink-inverse has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-accent"
      title={rotulo}
    >
      <input
        type="radio"
        name={nome}
        value={valor}
        defaultChecked={escolhido === valor}
        className="sr-only"
      />
      {valor ? (
        <Icon name={valor as IconName} size={20} />
      ) : (
        <span className="text-2xs uppercase tracking-[0.06em]">Sem</span>
      )}
      <span className="sr-only">{rotulo}</span>
    </label>
  );
}
