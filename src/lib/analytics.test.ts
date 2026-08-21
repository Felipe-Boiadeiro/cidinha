import { describe, it, expect } from "vitest";
import {
  gaValido,
  pixelValido,
  GA_MEASUREMENT_ID,
  META_PIXEL_ID,
  TEM_RASTREAMENTO,
} from "./analytics";

/**
 * Rastreamento — o que estes casos protegem.
 *
 * Mesma regra do número de WhatsApp: sem variável configurada não existe
 * rastreamento, e nenhum ID inventado pode voltar como padrão no código. A
 * diferença é que aqui o estrago seria maior — um ID errado manda dado de
 * navegação das clientes dela para a conta de outra pessoa.
 */

describe("configuração de rastreamento", () => {
  it("sem variável configurada, não existe rastreamento", () => {
    // O ambiente de teste não define as variáveis.
    expect(GA_MEASUREMENT_ID).toBeNull();
    expect(META_PIXEL_ID).toBeNull();
    expect(TEM_RASTREAMENTO).toBe(false);
  });
});

describe("gaValido", () => {
  it("aceita o formato atual do Google Analytics 4", () => {
    expect(gaValido("G-ABC1234567")).toBe(true);
    expect(gaValido("G-XYZ99")).toBe(true);
  });

  it("recusa o formato do Universal Analytics", () => {
    // UA-XXXXX-Y foi desligado em julho de 2023. Aceitar seria configurar um
    // rastreamento que não coleta nada e ninguém perceberia.
    expect(gaValido("UA-12345678-1")).toBe(false);
  });

  it("recusa placeholder e texto solto", () => {
    expect(gaValido("G-XXXXXXXXXX")).toBe(false);
    expect(gaValido("meu-id")).toBe(false);
    expect(gaValido("")).toBe(false);
  });
});

describe("pixelValido", () => {
  it("aceita o ID numérico do Meta Pixel", () => {
    expect(pixelValido("123456789012345")).toBe(true);
  });

  it("recusa sequência de dígito repetido", () => {
    // Placeholder típico — não é um ID real.
    expect(pixelValido("000000000000000")).toBe(false);
    expect(pixelValido("111111111111111")).toBe(false);
  });

  it("recusa o que não for só dígito, ou curto demais", () => {
    expect(pixelValido("abc123")).toBe(false);
    expect(pixelValido("123")).toBe(false);
    expect(pixelValido("")).toBe(false);
  });
});
