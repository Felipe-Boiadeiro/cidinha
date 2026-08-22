"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  COOKIE_SESSAO,
  DURACAO_SESSAO_MS,
  autenticacaoConfigurada,
  novaSessao,
  senhaCorreta,
} from "@/lib/admin-guard";

export interface EstadoEntrada {
  erro?: string;
}

/**
 * Opções do cookie de sessão.
 *
 * `httpOnly` é o que impede um XSS de ler a sessão e sair escrevendo no
 * catálogo — sem isso, qualquer script injetado leva a chave junto.
 *
 * `path: "/admin"` mantém o cookie fora de toda requisição da loja. Uma
 * visitante do catálogo não tem por que carregar credencial de painel a cada
 * imagem que baixa.
 *
 * `sameSite: "lax"` recusa o cookie em POST vindo de outro site, que é
 * exatamente a forma de um CSRF disparar uma Server Action de escrita.
 */
const OPCOES_COOKIE = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/admin",
} as const;

export async function entrar(
  _anterior: EstadoEntrada,
  formData: FormData,
): Promise<EstadoEntrada> {
  if (!autenticacaoConfigurada()) {
    return {
      erro:
        "Este ambiente não tem senha configurada, então não há como entrar. " +
        "Defina ADMIN_PASSWORD e ADMIN_SESSION_SECRET.",
    };
  }

  const senha = String(formData.get("senha") ?? "");

  // Mensagem única para todo caso de recusa — senha vazia, curta ou errada.
  // Distinguir os motivos entregaria de graça a quem estivesse tentando
  // adivinhar a informação de que está perto.
  if (!senhaCorreta(senha)) {
    return { erro: "Senha incorreta." };
  }

  (await cookies()).set(COOKIE_SESSAO, novaSessao(), {
    ...OPCOES_COOKIE,
    maxAge: DURACAO_SESSAO_MS / 1000,
  });

  // Fora de try/catch: `redirect` sinaliza por exceção, e um catch por perto
  // a engoliria, deixando quem entrou parado na tela de login.
  redirect("/admin");
}

export async function sair(): Promise<void> {
  (await cookies()).set(COOKIE_SESSAO, "", { ...OPCOES_COOKIE, maxAge: 0 });
  redirect("/admin/entrar");
}
