import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { assinarSessao, verificarSessao, SEGREDO_MINIMO } from "./admin-session";

export { SEGREDO_MINIMO };

/**
 * GUARDA DO PAINEL
 *
 * Aqui mora a decisão de deixar entrar. `admin-session.ts` sabe assinar e
 * conferir; este arquivo sabe onde o cookie fica e o que fazer quando ele não
 * presta.
 *
 * REGRA QUE NÃO PODE SER RELAXADA: toda Server Action de escrita chama
 * `exigirSessao()` na PRIMEIRA linha, antes de ler o FormData. O middleware
 * protege navegação, mas Server Action é um POST com endereço próprio — quem
 * o conhece chama direto, sem passar por página nenhuma. Middleware sozinho é
 * proteção de fachada.
 */

export const COOKIE_SESSAO = "cidinha_admin_sessao";

/** Oito horas: um dia de trabalho sem reentrar, e nada além disso. */
export const DURACAO_SESSAO_MS = 8 * 60 * 60 * 1000;

/**
 * Há autenticação de verdade configurada?
 *
 * Meio configurado conta como NÃO. Senha sem segredo de assinatura produziria
 * cookie que qualquer pessoa forja, e o painel pareceria protegido sem estar —
 * pior que assumir que não há proteção, porque o aviso vermelho sairia da tela.
 *
 * Lê o ambiente a cada chamada, nunca na carga do módulo: na Vercel a variável
 * pode mudar entre um deploy e outro sem rebuild deste arquivo.
 */
export function autenticacaoConfigurada(): boolean {
  const senha = process.env.ADMIN_PASSWORD?.trim();
  const segredo = process.env.ADMIN_SESSION_SECRET;
  return Boolean(senha && segredo && segredo.length >= SEGREDO_MINIMO);
}

/**
 * A senha digitada confere?
 *
 * Compara o SHA-256 das duas, não as strings: `timingSafeEqual` exige mesmo
 * tamanho, e comparar as senhas cruas vazaria o comprimento da senha certa
 * pelo tamanho do buffer. O hash normaliza isso em 32 bytes sempre.
 */
export function senhaCorreta(candidata: string): boolean {
  const senha = process.env.ADMIN_PASSWORD?.trim();
  if (!senha) return false;

  const a = createHash("sha256").update(candidata).digest();
  const b = createHash("sha256").update(senha).digest();
  return timingSafeEqual(a, b);
}

/** Valor de cookie para uma sessão que começa agora. */
export function novaSessao(agora: number = Date.now()): string {
  const segredo = process.env.ADMIN_SESSION_SECRET ?? "";
  return assinarSessao(agora + DURACAO_SESSAO_MS, segredo);
}

/** Há sessão válida no request atual? */
export async function temSessaoValida(): Promise<boolean> {
  if (!autenticacaoConfigurada()) return false;

  const cookie = (await cookies()).get(COOKIE_SESSAO)?.value;
  return verificarSessao(cookie, process.env.ADMIN_SESSION_SECRET ?? "");
}

/**
 * Barra a execução quando não há sessão. Chamada no topo de toda ação.
 *
 * Lança em vez de devolver booleano de propósito: um retorno pode ser ignorado
 * por descuido — `exigirSessao()` sem `await`, ou o valor não conferido — e o
 * descuido aqui é escrita não autenticada. Exceção não tem como ser ignorada.
 *
 * Sem autenticação configurada, também lança: nenhuma escrita pode acontecer
 * num ambiente que não sabe quem está escrevendo.
 */
export async function exigirSessao(): Promise<void> {
  if (!(await temSessaoValida())) {
    throw new Error(
      "Ação administrativa chamada sem sessão válida. Se você está vendo isto " +
        "num log, alguém chamou a Server Action direto, sem passar pela tela.",
    );
  }
}
