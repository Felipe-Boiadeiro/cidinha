import { describe, it, expect } from "vitest";
import { whatsappUrl, WHATSAPP_NUMBER } from "./contato";

describe("canais de contato", () => {
  it("sem variável configurada, não existe número de WhatsApp", () => {
    // O ambiente de teste não define NEXT_PUBLIC_WHATSAPP_NUMBER. O que este
    // caso trava: nenhum número inventado pode voltar como padrão no código.
    expect(WHATSAPP_NUMBER).toBeNull();
  });

  it("sem número, o link é nulo em vez de apontar para lugar nenhum", () => {
    expect(whatsappUrl()).toBeNull();
    expect(whatsappUrl("Olá!")).toBeNull();
  });
});
