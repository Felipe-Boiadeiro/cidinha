/**
 * Rastreamento — Fase 5.
 *
 * Mesma arquitetura dos canais de contato (`contato.ts`) e do banco: os
 * valores vêm de variável de ambiente, e enquanto não existirem, o recurso
 * simplesmente não existe. Sem ID configurado nenhum script de terceiro é
 * baixado e nenhum banner de consentimento aparece — banner que não protege
 * nada é ruído, e pedir consentimento para rastreamento inexistente treina a
 * visitante a clicar em "aceitar" sem ler.
 *
 * A validação de formato existe porque um ID errado é pior que nenhum: o
 * script carrega, a loja parece estar medindo, e o dado de navegação das
 * clientes vai para a conta de outra pessoa.
 */

/** Formato do Google Analytics 4: G- seguido de letras e números. */
export function gaValido(valor: string): boolean {
  if (!/^G-[A-Z0-9]{4,12}$/.test(valor)) return false;
  // "G-XXXXXXXXXX" é o placeholder da própria documentação do Google.
  return !/^G-X+$/.test(valor);
}

/** Formato do Meta Pixel: identificador numérico de 15 a 16 dígitos. */
export function pixelValido(valor: string): boolean {
  if (!/^\d{15,16}$/.test(valor)) return false;
  // Um ID real não é uma sequência do mesmo dígito repetido.
  return !/^(\d)\1+$/.test(valor);
}

const gaBruto = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
const pixelBruto = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "";

export const GA_MEASUREMENT_ID = gaValido(gaBruto) ? gaBruto : null;
export const META_PIXEL_ID = pixelValido(pixelBruto) ? pixelBruto : null;

/**
 * Existe algo a consentir?
 *
 * É esta constante que decide se o banner aparece. Sem rastreamento
 * configurado, a loja não usa cookie que exija consentimento — só o
 * localStorage dos favoritos, que é funcional e dispensa aviso.
 */
export const TEM_RASTREAMENTO = Boolean(GA_MEASUREMENT_ID || META_PIXEL_ID);

/** Chave do consentimento no navegador. */
export const CHAVE_CONSENTIMENTO = "cidinha:consentimento-analytics";

export type Consentimento = "aceito" | "recusado";
