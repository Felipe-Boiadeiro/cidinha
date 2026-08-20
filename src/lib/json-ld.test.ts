import { describe, it, expect } from "vitest";
import { jsonLdScript } from "./json-ld";

describe("jsonLdScript", () => {
  it("serializa normalmente um objeto sem caracteres perigosos", () => {
    expect(jsonLdScript({ name: "Sérum Facial" })).toBe(
      '{"name":"Sérum Facial"}',
    );
  });

  it("neutraliza uma tentativa de fechar a tag script", () => {
    // Sem escapar o "<", o valor abaixo encerraria o <script> mais cedo e o
    // resto seria interpretado como HTML pelo navegador — XSS armazenado a
    // partir de qualquer campo que venha do banco ou do painel (Fase 2).
    const saida = jsonLdScript({
      name: "</script><img src=x onerror=alert(1)>",
    });
    expect(saida).not.toContain("</script>");
    expect(saida).toContain("\\u003c");
  });

  it("o resultado continua sendo JSON válido e equivalente", () => {
    const original = { name: "a<b", nested: { c: ["<x>", 1] } };
    expect(JSON.parse(jsonLdScript(original))).toEqual(original);
  });
});
