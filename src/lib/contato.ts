/**
 * Canais de contato da loja — Fase 5.
 *
 * Os valores vêm de variável de ambiente porque os que estavam no código eram
 * INVENTADOS: o número `5500000000000` aparecia no botão principal da home, na
 * página de contato, em presentes e nas páginas institucionais. Quem clicasse
 * não chegava a lugar nenhum.
 *
 * Enquanto a variável não for preenchida, `temWhatsapp` é falso e a interface
 * deve oferecer outro caminho em vez de um link quebrado — é melhor não
 * mostrar o botão do que mandar a cliente para um número que não existe.
 *
 * Na Fase 4 estes valores migram para `StoreSettings` no banco, editável pelo
 * painel. Até lá, ambiente.
 */

/** Só dígitos, com DDI: 55 + DDD + número. Ex.: 5511987654321 */
const whatsappBruto = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

/** Aceita apenas um número plausível — evita reintroduzir um placeholder. */
export function whatsappValido(valor: string): boolean {
  if (!/^\d{12,13}$/.test(valor)) return false;
  // Um número real não é uma sequência do mesmo dígito repetido.
  return !/^55(\d)\1+$/.test(valor);
}

export const WHATSAPP_NUMBER = whatsappValido(whatsappBruto)
  ? whatsappBruto
  : null;

export const INSTAGRAM_HANDLE =
  process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE?.replace(/^@/, "") || null;

export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || null;

/** Monta o link do WhatsApp com mensagem pronta — `null` se não há número. */
export function whatsappUrl(mensagem?: string): string | null {
  if (!WHATSAPP_NUMBER) return null;
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return mensagem ? `${base}?text=${encodeURIComponent(mensagem)}` : base;
}
