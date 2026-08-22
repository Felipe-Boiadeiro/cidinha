/**
 * O ENDEREÇO DO PRODUTO NA LOJA.
 *
 * Não é rótulo interno: é o que aparece em `/produto/<slug>`, o que a dona
 * manda no WhatsApp e o que os buscadores indexam. Por isso o slug NÃO
 * acompanha o nome quando o produto é renomeado — trocá-lo quebra todo link
 * já compartilhado. Ele nasce do nome na criação e depois só muda se alguém
 * pedir de propósito.
 */

/**
 * Nome legível → slug de URL.
 *
 * Devolve string VAZIA quando não sobra nada aproveitável. Inventar um slug
 * aqui — um "produto-1" qualquer — esconderia um nome inválido que a validação
 * precisa recusar, e o erro reapareceria depois como URL sem sentido.
 */
export function gerarSlug(nome: string): string {
  return (
    nome
      // NFD separa a letra do acento ("á" vira "a" + acento combinante), e a
      // faixa 0300–036F apaga só os acentos. Vale para ç, que em NFD é "c"
      // mais cedilha combinante — sem caso especial nenhum.
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      // Tudo que não é letra sem acento nem dígito vira separador. Pontuação
      // é DESCARTADA em vez de escapada: "%C3%A3" numa URL não é endereço,
      // é ruído.
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
  );
}

/**
 * Resolve colisão de slug antes de tentar gravar.
 *
 * Sem isto, o segundo "Base Líquida" bateria na restrição de unicidade do
 * Postgres, e quem está cadastrando receberia um erro de constraint que não
 * diz o que fazer. Aqui a colisão vira `base-liquida-2`, em silêncio.
 *
 * O sufixo começa em 2 porque o primeiro já é o slug sem número — `-1` daria a
 * entender que existe um `-0`.
 */
export function slugUnico(base: string, existentes: string[]): string {
  if (!existentes.includes(base)) return base;

  let n = 2;
  while (existentes.includes(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}
