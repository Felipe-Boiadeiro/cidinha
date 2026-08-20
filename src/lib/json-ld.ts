/**
 * Serializa dados estruturados para dentro de `<script type="application/ld+json">`.
 *
 * O `<` é escapado porque o navegador procura a sequência `</script>` no texto
 * bruto ANTES de qualquer interpretação de JSON: um valor contendo essa
 * sequência encerraria a tag mais cedo e o restante seria lido como HTML.
 * Hoje todos os valores vêm do seed, mas a partir da Fase 2 vêm do banco e do
 * painel administrativo — nome de produto, descrição e trilha de navegação
 * passam a ser conteúdo editável, e este seria o caminho de XSS armazenado.
 * O escape é aplicado agora porque custa uma linha e a fonte dos dados muda
 * sem que ninguém se lembre deste arquivo.
 */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
