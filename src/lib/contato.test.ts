import { describe, it, expect } from "vitest";
import { whatsappUrl, whatsappValido, WHATSAPP_NUMBER } from "./contato";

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

describe("whatsappValido", () => {
  it("aceita o número real da loja", () => {
    expect(whatsappValido("5562992363052")).toBe(true);
  });

  it("recusa o placeholder que estava no código", () => {
    // 5500000000000 era servido ao vivo no botão principal da home. Este caso
    // impede que qualquer sequência de dígito repetido volte como "número".
    expect(whatsappValido("5500000000000")).toBe(false);
    expect(whatsappValido("5511111111111")).toBe(false);
  });

  it("recusa número curto demais para ser celular brasileiro", () => {
    // 55 + DDD + 8 dígitos = 12. Celular tem 9 dígitos, então 13 no total.
    // Um número de 11 é curto demais em qualquer leitura.
    expect(whatsappValido("55629236305")).toBe(false);
  });

  it("recusa qualquer coisa que não seja só dígito", () => {
    expect(whatsappValido("+55 62 99236-3052")).toBe(false);
    expect(whatsappValido("")).toBe(false);
  });
});
