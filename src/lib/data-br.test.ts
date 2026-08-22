import { describe, it, expect } from "vitest";
import { formatarDataCurta, formatarDataPorExtenso } from "./data-br";

/**
 * Datas em fuso brasileiro.
 *
 * O bug que estes casos travam: `new Date("2026-08-12")` é interpretado como
 * meia-noite UTC. Ao converter para o horário de Brasília (UTC−3), volta para
 * o dia 11 — toda data aparecia um dia antes na tela.
 *
 * Apareceu na tela de moderação de avaliações. A página de produto já
 * resolvia certo, com `T12:00:00`; o meio-dia é o que torna a data imune,
 * porque nenhum fuso do mundo desloca 12 horas inteiras.
 */

describe("formatarDataCurta", () => {
  it("preserva o dia informado, sem recuar por causa do fuso", () => {
    expect(formatarDataCurta("2026-08-12")).toBe("12/08/2026");
  });

  it("preserva o primeiro dia do mês, onde o recuo mudaria também o mês", () => {
    // 01/08 recuando viraria 31/07: erro de dia E de mês.
    expect(formatarDataCurta("2026-08-01")).toBe("01/08/2026");
  });

  it("preserva o primeiro dia do ano, onde o recuo mudaria o ano", () => {
    expect(formatarDataCurta("2026-01-01")).toBe("01/01/2026");
  });

  it("lida com 29 de fevereiro em ano bissexto", () => {
    expect(formatarDataCurta("2028-02-29")).toBe("29/02/2028");
  });
});

describe("formatarDataPorExtenso", () => {
  it("escreve o mês por extenso, preservando o dia", () => {
    expect(formatarDataPorExtenso("2026-08-12")).toMatch(/12 de agosto de 2026/);
  });

  it("preserva o primeiro dia do mês", () => {
    expect(formatarDataPorExtenso("2026-08-01")).toMatch(/1º? de agosto de 2026|01 de agosto de 2026/);
  });
});
