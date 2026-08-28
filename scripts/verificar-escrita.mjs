import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";

/**
 * PROVA DO CAMINHO COMPLETO: formulário → Server Action → Postgres → vitrine.
 *
 * Vive fora da suíte do Playwright de propósito. A suíte descreve a loja sobre
 * o seed e não pode depender de banco; isto exige banco, porque é justamente a
 * gravação que está sendo provada.
 *
 * Os testes cobrem as peças. Isto cobre a LIGAÇÃO entre elas — e foi aqui que
 * apareceram três defeitos que nenhum teste unitário pegaria: o formulário
 * perdendo o que foi digitado após uma recusa, os seletores chegando vazios ao
 * servidor, e o produto novo respondendo 404 na loja.
 *
 * COMO RODAR:
 *   docker start cidinha-admin-pg
 *   npm run dev            (com DATABASE_URL e ADMIN_PASSWORD no .env.local)
 *   npm run verificar:escrita
 *
 * A senha precisa bater com a do .env.local desta máquina.
 */
const SAIDA = process.argv[2];
/**
 * A senha vem do `.env.local`, NUNCA escrita aqui.
 *
 * Ela estava no código, e este arquivo vai para o repositório — a senha do
 * painel de desenvolvimento acabaria publicada no GitHub. Baixo risco por si
 * só, mas quem reaproveitasse a mesma senha em produção a estaria entregando.
 *
 * O Node não carrega `.env.local` sozinho, e trazer uma biblioteca só para
 * isso contraria a regra 2 da Constitution. Trinta linhas de leitura resolvem.
 */
function senhaDoAmbiente() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;

  let arquivo;
  try {
    arquivo = readFileSync(".env.local", "utf8");
  } catch {
    throw new Error(
      "Não encontrei .env.local. Este verificador precisa de ADMIN_PASSWORD e " +
        "DATABASE_URL configuradas — veja o cabeçalho deste arquivo.",
    );
  }

  // `trim()` já descarta o retorno de carro do Windows, então dividir por
  // quebra de linha simples basta — sem expressão regular.
  const linha = arquivo
    .split("\n")
    .find((l) => l.trim().startsWith("ADMIN_PASSWORD="));

  if (!linha) {
    throw new Error("ADMIN_PASSWORD não está definida no .env.local.");
  }

  return linha.slice(linha.indexOf("=") + 1).trim();
}

const SENHA = senhaDoAmbiente();
const BASE = "http://localhost:3000";

const sufixo = Date.now().toString().slice(-5);
const NOME = `Máscara de Cílios Teste ${sufixo}`;

const navegador = await chromium.launch();
const ctx = await navegador.newContext({ viewport: { width: 1440, height: 1000 } });
const p = await ctx.newPage();

const erros = [];
p.on("console", (m) => m.type() === "error" && erros.push(m.text()));

function checar(condicao, descricao) {
  console.log(`${condicao ? "OK  " : "FALHA"} ${descricao}`);
  if (!condicao) process.exitCode = 1;
}

// 1. Entrar
await p.goto(`${BASE}/admin`, { waitUntil: "networkidle" });
await p.getByLabel("Senha do painel").fill(SENHA);
await p.getByRole("button", { name: "Entrar" }).click();
await p.waitForURL("**/admin");

// 2. Formulário vazio -> validação recusa
await p.goto(`${BASE}/admin/produtos/novo`, { waitUntil: "networkidle" });
await p.screenshot({ path: `${SAIDA}/form-vazio.png`, fullPage: true });

await p.getByRole("button", { name: "Criar produto" }).click();
await p.waitForSelector("text=/campos? para corrigir/");
await p.screenshot({ path: `${SAIDA}/form-com-erros.png`, fullPage: true });
checar(
  await p.getByText("O produto precisa de um nome.").isVisible(),
  "validação recusa formulário vazio e aponta o campo",
);

// 3. Preencher, incluindo preço com vírgula e promoção incoerente
await p.locator('input[name="nome"]').fill(NOME);
await p.locator('textarea[name="descricao"]').fill(
  "Produto criado pela verificação do fluxo completo.",
);
await p.locator('select[name="categoriaId"]').selectOption({ label: "Maquiagem" });
await p.locator('select[name="marcaId"]').selectOption({ label: "Natura" });
await p.locator('input[name="preco"]').fill("149,90");

// Promoção ligada com valor MAIOR que o normal: tem de ser recusada.
await p.locator('input[name="promocaoAtiva"]').check();
await p.locator('input[name="precoPromocional"]').fill("200,00");
await p.locator('input[name="imagemUrl"]').fill(
  "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&q=80",
);
await p.locator('input[name="imagemAlt"]').fill("Frasco escuro sobre fundo claro");

await p.getByRole("button", { name: "Criar produto" }).click();
await p.waitForSelector("text=/menor que o preço normal/");
checar(true, "promoção maior que o preço normal é recusada");
await p.screenshot({ path: `${SAIDA}/form-promo-invalida.png`, fullPage: true });

// 4. Corrigir e salvar
await p.locator('input[name="precoPromocional"]').fill("99,90");
await p.locator('select[name="status"]').selectOption("active");
await p.getByRole("button", { name: "Criar produto" }).click();
await p.waitForURL((u) => u.pathname.startsWith("/admin/produtos/") && u.search.includes("salvo=1"), { timeout: 20000 });
checar(true, "produto criado e redirecionado para a ficha");
await p.screenshot({ path: `${SAIDA}/produto-salvo.png`, fullPage: true });

const url = new URL(p.url());
const slug = url.pathname.split("/").pop();
console.log(`     slug gerado: ${slug}`);

// 5. Preço com vírgula gravou certo, e o desconto saiu correto
await p.goto(`${BASE}/produto/${slug}`, { waitUntil: "networkidle" });
const textoLoja = await p.locator("body").innerText();
checar(textoLoja.includes("99,90"), "a loja mostra o preço promocional 99,90");
checar(textoLoja.includes("149,90"), "a loja mostra o preço normal 149,90");
checar(/33%/.test(textoLoja), "o desconto calculado é 33%");
await p.screenshot({ path: `${SAIDA}/produto-na-loja.png`, fullPage: true });

// 6. A busca do painel encontra pelo nome sem acento
await p.goto(`${BASE}/admin/produtos?q=mascara`, { waitUntil: "networkidle" });
checar(
  (await p.locator("tbody tr").count()) >= 1,
  'busca por "mascara" encontra "Máscara" (sem acento)',
);
await p.screenshot({ path: `${SAIDA}/busca-painel.png`, fullPage: true });

// 7. Desligar a promoção preserva o valor e tira o desconto da vitrine
await p.goto(`${BASE}/admin/produtos/${slug}`, { waitUntil: "networkidle" });
await p.locator('input[name="promocaoAtiva"]').uncheck();
await p.getByRole("button", { name: "Salvar alterações" }).click();
await p.waitForURL(/salvo=1/, { timeout: 20000 });

const guardado = await p.locator('input[name="precoPromocional"]').inputValue();
checar(guardado === "99,90", `o preço promocional continua guardado (${guardado})`);

await p.goto(`${BASE}/produto/${slug}`, { waitUntil: "networkidle" });
const semPromo = await p.locator("body").innerText();
checar(!semPromo.includes("99,90"), "a loja deixa de mostrar o preço promocional");

// 8. Arquivar tira da loja
await p.goto(`${BASE}/admin/produtos/${slug}`, { waitUntil: "networkidle" });
await p.getByRole("button", { name: "Arquivar produto" }).click();
await p.waitForURL(/arquivado=1/, { timeout: 20000 });
await p.screenshot({ path: `${SAIDA}/arquivado.png`, fullPage: true });

const resposta = await p.request.get(`${BASE}/produto/${slug}`);
checar(resposta.status() === 404, `produto arquivado responde 404 na loja (${resposta.status()})`);

// 9. Apagar de vez, para não deixar lixo
await p.goto(`${BASE}/admin/produtos/${slug}`, { waitUntil: "networkidle" });
await p.getByRole("button", { name: "Apagar definitivamente" }).click();
await p.getByRole("button", { name: "Apagar de vez" }).click();
await p.waitForURL(/excluido=1/, { timeout: 20000 });
checar(true, "produto apagado definitivamente");

checar(erros.length === 0, `sem erro no console (${erros.length})`);
if (erros.length) console.log(erros.slice(0, 5));

await navegador.close();
