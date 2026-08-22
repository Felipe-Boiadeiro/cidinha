import { describe, it, expect, vi, beforeAll } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ConfirmarExclusao } from "./ConfirmarExclusao";

/**
 * Diálogo de confirmação de ação destrutiva.
 *
 * Testado AQUI, e não no Playwright, porque ele só aparece quando há banco
 * configurado — e a suíte E2E roda deliberadamente sem banco. Sem este
 * arquivo, o único componente que apaga produto de vez ficaria sem cobertura
 * nenhuma.
 *
 * O que importa provar: que o diálogo existe de verdade (é o `<dialog>`
 * nativo, com `aria-modal` e Escape de graça), que ele DIZ a consequência em
 * vez de perguntar "tem certeza?", e que cancelar não apaga nada.
 *
 * Usa `fireEvent` em vez de `user-event`: a regra 2 da Constitution proíbe
 * dependência que não seja necessária, e aqui os cliques são simples o
 * bastante para não justificar um pacote a mais.
 */

beforeAll(() => {
  /*
   * O jsdom conhece o elemento `<dialog>` mas não implementa `showModal`.
   * Sem este preenchimento o teste falharia por falta da API do ambiente, e
   * não por defeito do componente — o que seria um teste mentindo.
   *
   * A implementação reproduz o essencial: abrir marca `open`, fechar remove.
   */
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };
  }
});

function montar(sobrescrever: Partial<Parameters<typeof ConfirmarExclusao>[0]> = {}) {
  const acao = vi.fn();
  render(
    <ConfirmarExclusao
      rotuloDoBotao="Apagar definitivamente"
      titulo="Apagar este produto de vez?"
      consequencia='"Sérum Facial" e todas as suas imagens saem do banco de dados. Isto não tem volta.'
      rotuloDeConfirmacao="Apagar de vez"
      acao={acao}
      camposOcultos={{ id: "prod-9" }}
      {...sobrescrever}
    />,
  );
  return { acao };
}

describe("ConfirmarExclusao", () => {
  it("começa fechado", () => {
    montar();
    const dialogo = document.querySelector("dialog");
    expect(dialogo?.open).toBeFalsy();
  });

  it("abre ao clicar no botão", () => {
    montar();
    fireEvent.click(screen.getByRole("button", { name: /apagar definitivamente/i }));
    expect(document.querySelector("dialog")?.open).toBe(true);
  });

  it("diz o que vai acontecer, não só 'tem certeza'", () => {
    // "Tem certeza?" não informa se o produto volta depois. A consequência
    // precisa estar escrita.
    montar();
    fireEvent.click(screen.getByRole("button", { name: /apagar definitivamente/i }));

    expect(screen.getByText(/não tem volta/i)).toBeInTheDocument();
    expect(screen.getByText(/saem do banco de dados/i)).toBeInTheDocument();
  });

  it("usa o elemento dialog nativo, não uma div fingindo de modal", () => {
    // O nativo traz prender o foco, Escape e `aria-modal` de graça. Uma
    // reimplementação erra os três em silêncio, e quem navega por teclado
    // fica preso atrás do diálogo sem ninguém perceber.
    montar();
    expect(document.querySelector("dialog")).not.toBeNull();
  });

  it("cancelar fecha sem executar a ação", () => {
    const { acao } = montar();
    fireEvent.click(screen.getByRole("button", { name: /apagar definitivamente/i }));
    fireEvent.click(screen.getByRole("button", { name: /cancelar/i }));

    expect(document.querySelector("dialog")?.open).toBe(false);
    expect(acao).not.toHaveBeenCalled();
  });

  it("leva os campos ocultos para o formulário de confirmação", () => {
    // Sem o id, confirmar apagaria nada — ou pior, algo errado.
    montar();
    fireEvent.click(screen.getByRole("button", { name: /apagar definitivamente/i }));

    const oculto = document.querySelector('input[type="hidden"][name="id"]');
    expect(oculto).not.toBeNull();
    expect((oculto as HTMLInputElement).value).toBe("prod-9");
  });

  it("o botão que abre pode ser desabilitado", () => {
    // É como a tela impede a exclusão quando ela não é permitida — o diálogo
    // nem chega a abrir.
    montar({ desabilitado: true });
    const botao = screen.getByRole("button", { name: /apagar definitivamente/i });
    expect(botao).toBeDisabled();

    fireEvent.click(botao);
    expect(document.querySelector("dialog")?.open).toBeFalsy();
  });
});
