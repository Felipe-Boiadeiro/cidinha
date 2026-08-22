import { NextResponse, type NextRequest } from "next/server";
import { verificarSessao } from "@/lib/admin-session";
import { COOKIE_SESSAO, autenticacaoConfigurada } from "@/lib/admin-guard";

/**
 * Porta de entrada do painel.
 *
 * Chama-se `proxy.ts` porque o Next 16 aposentou o nome `middleware` — mesma
 * função no ciclo de vida, nome novo.
 *
 * RUNTIME NODE, e isso importa: a verificação do cookie usa HMAC de
 * `node:crypto`. O antigo `middleware.ts` rodava no Edge, onde `node:crypto`
 * não existe, e obrigaria a reimplementar a mesma assinatura com Web Crypto —
 * duas implementações que divergiriam no dia em que uma mudasse. O `proxy`
 * roda em Node sempre, e por isso declarar `runtime` aqui é ERRO de build:
 * não há outro runtime a escolher.
 *
 * ISTO NÃO É A FRONTEIRA DE SEGURANÇA. É conforto de navegação: manda para o
 * login quem não tem sessão, em vez de deixar a pessoa bater numa tela vazia.
 * A fronteira de verdade é `exigirSessao()` dentro de cada Server Action,
 * porque a ação é um POST com endereço próprio e não passa por aqui quando
 * chamada direto.
 */
export function proxy(request: NextRequest) {
  // Sem senha configurada o painel continua como sempre foi: aberto e em
  // leitura pura, com o aviso vermelho na tela. Bloquear aqui trancaria a
  // porta de quem nunca recebeu chave.
  if (!autenticacaoConfigurada()) return NextResponse.next();

  const cookie = request.cookies.get(COOKIE_SESSAO)?.value;
  if (verificarSessao(cookie, process.env.ADMIN_SESSION_SECRET ?? "")) {
    return NextResponse.next();
  }

  const destino = new URL("/admin/entrar", request.url);
  return NextResponse.redirect(destino);
}

export const config = {
  /*
   * Tudo sob /admin MENOS a própria tela de entrar — incluí-la faria o
   * redirecionamento apontar para si mesmo em laço infinito.
   */
  matcher: ["/admin/((?!entrar).*)", "/admin"],
};
