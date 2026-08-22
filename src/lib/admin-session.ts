import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * SESSÃO DO PAINEL ADMINISTRATIVO
 *
 * O cookie é a única coisa entre a internet e a escrita no catálogo. Ele é
 * `<expiraEm>.<hmac>`, onde o HMAC-SHA256 cobre a expiração — por isso esticar
 * a data no cookie não rende sessão mais longa: a assinatura deixa de bater.
 *
 * NÃO guarda dado nenhum além da validade. Não há usuário a identificar: a
 * senha é única e quem a tem é a dona. Quando o Auth.js entrar na Fase 2 com
 * perfis de verdade, este módulo sai inteiro — ele é a medida provisória que
 * torna a escrita possível sem fingir que existe controle de acesso.
 *
 * Funções puras, sem `cookies()` nem `Date.now()` por dentro: quem lê o cookie
 * é `admin-guard.ts`. Assim a regra é testável sem request e sem relógio falso.
 */

/** Tamanho mínimo do segredo. Abaixo disso o HMAC é força bruta viável. */
export const SEGREDO_MINIMO = 16;

function calcularAssinatura(expiraEm: number, segredo: string): string {
  return createHmac("sha256", segredo).update(String(expiraEm)).digest("hex");
}

/** Produz o valor do cookie para uma sessão que expira em `expiraEm` (epoch ms). */
export function assinarSessao(expiraEm: number, segredo: string): string {
  return `${expiraEm}.${calcularAssinatura(expiraEm, segredo)}`;
}

/**
 * Diz se o cookie é autêntico E ainda está no prazo.
 *
 * A ORDEM IMPORTA: a assinatura é conferida ANTES da expiração. Conferir o
 * prazo primeiro seria ler como verdade um número que ainda não se provou
 * ter vindo daqui.
 */
export function verificarSessao(
  valor: string | undefined,
  segredo: string,
  agora: number = Date.now(),
): boolean {
  // Ambiente mal configurado nunca vira sessão válida: sem segredo — ou com um
  // curto demais — assinar e verificar concordariam sobre um HMAC inútil, e o
  // painel abriria para qualquer um achando que está protegido.
  if (!valor || !segredo || segredo.length < SEGREDO_MINIMO) return false;

  const partes = valor.split(".");
  if (partes.length !== 2) return false;

  const [textoExpiraEm, assinatura] = partes;
  if (!textoExpiraEm || !assinatura) return false;

  // `Number("")` é 0 e `Number("12abc")` é NaN — os dois precisam cair fora
  // antes de virarem instante.
  const expiraEm = Number(textoExpiraEm);
  if (!Number.isSafeInteger(expiraEm)) return false;

  const esperada = calcularAssinatura(expiraEm, segredo);

  // `timingSafeEqual` exige buffers do mesmo tamanho, senão lança. Tamanho
  // diferente já significa forjado — o hex de um SHA-256 tem sempre 64 chars.
  const recebida = Buffer.from(assinatura, "utf8");
  const referencia = Buffer.from(esperada, "utf8");
  if (recebida.length !== referencia.length) return false;
  if (!timingSafeEqual(recebida, referencia)) return false;

  return agora < expiraEm;
}
