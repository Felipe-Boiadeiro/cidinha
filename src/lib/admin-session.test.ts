import { describe, it, expect } from "vitest";
import { assinarSessao, verificarSessao } from "./admin-session";

/**
 * Sessão do painel administrativo.
 *
 * O que estes casos protegem: o cookie é a ÚNICA coisa entre a internet e a
 * escrita no catálogo. Ele viaja no navegador de quem opera, então precisa ser
 * inútil para quem tentar forjá-lo — mudar a data de expiração no cookie não
 * pode render mais tempo de sessão, e o cookie de um ambiente não pode valer
 * em outro.
 *
 * `agora` é injetado em vez de usar `Date.now()` internamente: expiração
 * testada com relógio falso é expiração testada de mentira, e o parâmetro
 * torna o caso trivial de escrever.
 */

const SEGREDO = "segredo-de-teste-suficientemente-longo-para-hmac";
const AGORA = 1_800_000_000_000; // instante arbitrário e fixo
const UMA_HORA = 60 * 60 * 1000;

describe("assinarSessao / verificarSessao", () => {
  it("aceita o cookie que ela mesma assinou", () => {
    const cookie = assinarSessao(AGORA + UMA_HORA, SEGREDO);
    expect(verificarSessao(cookie, SEGREDO, AGORA)).toBe(true);
  });

  it("recusa cookie cuja expiração foi adulterada", () => {
    // O ataque óbvio: pegar o próprio cookie, esticar a validade e devolver.
    // A assinatura cobre a expiração, então a troca invalida o conjunto.
    const cookie = assinarSessao(AGORA + UMA_HORA, SEGREDO);
    const [, assinatura] = cookie.split(".");
    const esticado = `${AGORA + UMA_HORA * 24 * 365}.${assinatura}`;

    expect(verificarSessao(esticado, SEGREDO, AGORA)).toBe(false);
  });

  it("recusa cookie assinado com outro segredo", () => {
    // O cookie de desenvolvimento não pode valer em produção.
    const cookie = assinarSessao(AGORA + UMA_HORA, "outro-segredo-qualquer");
    expect(verificarSessao(cookie, SEGREDO, AGORA)).toBe(false);
  });

  it("recusa cookie expirado", () => {
    const cookie = assinarSessao(AGORA - 1, SEGREDO);
    expect(verificarSessao(cookie, SEGREDO, AGORA)).toBe(false);
  });

  it("recusa cookie sem assinatura", () => {
    expect(verificarSessao(String(AGORA + UMA_HORA), SEGREDO, AGORA)).toBe(false);
  });

  it("recusa entrada vazia, indefinida ou sem sentido", () => {
    expect(verificarSessao("", SEGREDO, AGORA)).toBe(false);
    expect(verificarSessao(undefined, SEGREDO, AGORA)).toBe(false);
    expect(verificarSessao("lixo", SEGREDO, AGORA)).toBe(false);
    expect(verificarSessao("...", SEGREDO, AGORA)).toBe(false);
    expect(verificarSessao("abc.def", SEGREDO, AGORA)).toBe(false);
  });

  it("recusa qualquer cookie quando o segredo está vazio", () => {
    // Ambiente mal configurado não pode virar sessão válida por acidente:
    // sem segredo, assinar e verificar concordariam sobre um HMAC de nada.
    const cookie = assinarSessao(AGORA + UMA_HORA, "");
    expect(verificarSessao(cookie, "", AGORA)).toBe(false);
  });

  it("recusa segredo curto demais para sustentar um HMAC", () => {
    // Um segredo de poucos caracteres é força bruta viável offline: quem
    // tiver um cookie válido pode procurar o segredo que o produz e passar a
    // forjar sessões. Melhor recusar do que autenticar com proteção de
    // fachada.
    const curto = "1234567";
    const cookie = assinarSessao(AGORA + UMA_HORA, curto);
    expect(verificarSessao(cookie, curto, AGORA)).toBe(false);
  });

  it("não expõe o segredo dentro do cookie", () => {
    const cookie = assinarSessao(AGORA + UMA_HORA, SEGREDO);
    expect(cookie).not.toContain(SEGREDO);
  });
});
