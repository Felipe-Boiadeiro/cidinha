import { describe, it, expect } from "vitest";
import { gerarSlug, slugUnico } from "./slug";

/**
 * Geração de slug a partir do nome do produto.
 *
 * O slug é o ENDEREÇO do produto na loja. Errar aqui não é cosmético: um slug
 * com acento ou espaço vira URL escapada e ilegível quando a dona manda o link
 * no WhatsApp, e dois produtos com o mesmo slug fazem o banco recusar a
 * gravação com erro que não diz nada a quem está cadastrando.
 */

describe("gerarSlug", () => {
  it("passa o nome para minúsculas e troca espaço por hífen", () => {
    expect(gerarSlug("Sérum Facial Noturno")).toBe("serum-facial-noturno");
  });

  it("remove acentos de todas as vogais", () => {
    expect(gerarSlug("Água Ácida Êxito Índigo Ôleo Único")).toBe(
      "agua-acida-exito-indigo-oleo-unico",
    );
  });

  it("troca ç por c", () => {
    expect(gerarSlug("Ação e Coração")).toBe("acao-e-coracao");
  });

  it("preserva números, que aparecem em volume e tom", () => {
    expect(gerarSlug("Perfume 50ml Tom 02")).toBe("perfume-50ml-tom-02");
  });

  it("descarta pontuação em vez de escapá-la", () => {
    expect(gerarSlug("Kit Presente: Mãe & Filha!")).toBe("kit-presente-mae-filha");
  });

  it("colapsa espaços repetidos num hífen só", () => {
    expect(gerarSlug("Óleo    Corporal")).toBe("oleo-corporal");
  });

  it("não deixa hífen sobrando nas pontas", () => {
    expect(gerarSlug("  --- Base Líquida ---  ")).toBe("base-liquida");
  });

  it("devolve string vazia para nome vazio ou só de símbolos", () => {
    // Quem chama decide o que fazer com o vazio; inventar um slug aqui
    // esconderia um nome inválido que a validação precisa recusar.
    expect(gerarSlug("")).toBe("");
    expect(gerarSlug("   ")).toBe("");
    expect(gerarSlug("!!! ??? ...")).toBe("");
  });
});

describe("slugUnico", () => {
  it("devolve o slug original quando ninguém o usa", () => {
    expect(slugUnico("base-liquida", [])).toBe("base-liquida");
    expect(slugUnico("base-liquida", ["outro-produto"])).toBe("base-liquida");
  });

  it("acrescenta sufixo numérico quando o slug já existe", () => {
    // O banco recusaria o duplicado com erro de constraint, que não diz nada a
    // quem está cadastrando. Melhor resolver antes de tentar gravar.
    expect(slugUnico("base-liquida", ["base-liquida"])).toBe("base-liquida-2");
  });

  it("continua incrementando enquanto houver colisão", () => {
    expect(
      slugUnico("base-liquida", ["base-liquida", "base-liquida-2", "base-liquida-3"]),
    ).toBe("base-liquida-4");
  });

  it("não confunde slug parecido com slug igual", () => {
    expect(slugUnico("base", ["base-liquida", "base-cremosa"])).toBe("base");
  });
});
