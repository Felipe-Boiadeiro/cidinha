import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { autenticacaoConfigurada, SEGREDO_MINIMO } from "./admin-guard";

/**
 * Quando o painel considera que HÁ autenticação.
 *
 * Isto decide duas coisas de uma vez: se a tela de login existe e se o
 * middleware barra alguém. Meio configurado é o estado perigoso — uma senha
 * sem segredo de assinatura produziria cookie que qualquer um forja, e o
 * painel pareceria protegido sem estar. Nesse caso a resposta certa é "não há
 * autenticação", que mantém o painel em leitura pura e o aviso vermelho no ar.
 *
 * O ambiente é lido a cada chamada, não na carga do módulo: sem isso estes
 * casos não conseguiriam variar a configuração.
 */

const SENHA_ORIGINAL = process.env.ADMIN_PASSWORD;
const SEGREDO_ORIGINAL = process.env.ADMIN_SESSION_SECRET;

const SEGREDO_BOM = "x".repeat(SEGREDO_MINIMO);

beforeEach(() => {
  delete process.env.ADMIN_PASSWORD;
  delete process.env.ADMIN_SESSION_SECRET;
});

afterEach(() => {
  if (SENHA_ORIGINAL === undefined) delete process.env.ADMIN_PASSWORD;
  else process.env.ADMIN_PASSWORD = SENHA_ORIGINAL;

  if (SEGREDO_ORIGINAL === undefined) delete process.env.ADMIN_SESSION_SECRET;
  else process.env.ADMIN_SESSION_SECRET = SEGREDO_ORIGINAL;
});

describe("autenticacaoConfigurada", () => {
  it("é falso quando não há nada configurado", () => {
    expect(autenticacaoConfigurada()).toBe(false);
  });

  it("é falso com senha mas sem segredo de assinatura", () => {
    // O caso perigoso: sem segredo, o cookie não tem como ser autenticado.
    process.env.ADMIN_PASSWORD = "senha-da-cidinha";
    expect(autenticacaoConfigurada()).toBe(false);
  });

  it("é falso com segredo mas sem senha", () => {
    process.env.ADMIN_SESSION_SECRET = SEGREDO_BOM;
    expect(autenticacaoConfigurada()).toBe(false);
  });

  it("é falso quando o segredo é curto demais", () => {
    process.env.ADMIN_PASSWORD = "senha-da-cidinha";
    process.env.ADMIN_SESSION_SECRET = "curto";
    expect(autenticacaoConfigurada()).toBe(false);
  });

  it("é falso quando a senha é só espaço em branco", () => {
    process.env.ADMIN_PASSWORD = "   ";
    process.env.ADMIN_SESSION_SECRET = SEGREDO_BOM;
    expect(autenticacaoConfigurada()).toBe(false);
  });

  it("é verdadeiro com senha e segredo suficientes", () => {
    process.env.ADMIN_PASSWORD = "senha-da-cidinha";
    process.env.ADMIN_SESSION_SECRET = SEGREDO_BOM;
    expect(autenticacaoConfigurada()).toBe(true);
  });
});
