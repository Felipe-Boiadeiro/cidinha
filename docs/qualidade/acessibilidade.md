# Auditoria de Acessibilidade

**Padrão exigido:** WCAG 2.1 AA (RNF05 / [SDD §14](../sdd.md#14-acessibilidade))
**Ferramenta:** axe-core via Playwright, em `e2e/acessibilidade.spec.ts`
**Cobertura:** 19 rotas × 2 viewports (desktop 1440px e mobile Pixel 7)
**Limiar:** zero violações `serious` ou `critical` nas tags `wcag2a`,
`wcag2aa`, `wcag21a`, `wcag21aa`

## Resultado atual

✅ **Zero violações** em todas as rotas, nos dois viewports.

A auditoria roda junto com `npm run e2e`, então uma regressão de
acessibilidade quebra o build como qualquer outro teste.

## Violação encontrada e corrigida

### Contraste insuficiente no micro-rótulo (eyebrow) — `serious`

**Onde:** todas as 19 rotas. O componente `SectionHeading` e mais seis
lugares usavam `--color-brand-secondary` (rosé queimado `#C6866B`) como cor
de texto sobre fundo creme.

**Medição:** 2.79:1 — abaixo do mínimo de 4.5:1 para texto normal.

**Causa:** o [Design System](../design-system/design-system.md#validação-de-contraste)
já documentava que o rosé queimado falha como cor de texto e só serve como
elemento decorativo. A regra existia e foi violada na implementação; nenhuma
verificação automatizada existia para pegar isso até esta auditoria.

**Correção:** novo token `--color-rose-800` (`#8E604D`), derivado do rosé
oficial, medindo 4.99:1 sobre `cream-25`, 4.69:1 sobre `cream-50` e 5.26:1
sobre `surface-raised`. Exposto semanticamente como
`--color-brand-secondary-text`.

A separação agora é explícita nos tokens:
- `--color-brand-secondary` → decorativo (bordas, divisores, ícones)
- `--color-brand-secondary-text` → quando o tom rosé precisa ser lido

Ícones puramente decorativos (`ProductGrid`, `EmptyState`, o chevron do
`Breadcrumb`) mantiveram o rosé claro — não são texto e não carregam
informação sozinhos.

## Também verificado por teste

Além da varredura do axe, estes comportamentos têm teste próprio, porque
são invisíveis para ferramenta automatizada:

- O drawer de navegação mobile **devolve o foco** ao botão que o abriu — sem
  isso, quem navega por teclado é jogado para o topo do documento
- O drawer fecha com **Escape**
- O link "pular para o conteúdo" **aparece ao receber foco** e é o primeiro
  item na ordem de tabulação

## O que o axe NÃO cobre — precisa de conferência humana

A ferramenta verifica o que é decidível por máquina. Continua pendente de
avaliação manual:

| Item | Por que a máquina não resolve |
|---|---|
| **Ordem de foco fazer sentido** | O axe vê se o foco é possível, não se a sequência é lógica |
| **Texto alternativo estar correto** | Detecta `alt` ausente, não `alt` que descreve a imagem errada |
| **Contraste sobre imagem** | Texto sobre fotografia varia conforme o pixel atrás |
| **Compreensibilidade da linguagem** | Rótulo pode ser tecnicamente válido e ainda assim confuso |
| **Leitor de tela real** | Comportamento no NVDA/VoiceOver difere do que a árvore de acessibilidade sugere |
| **Zoom até 200%** | Exige inspeção visual do reflow |

Recomendação: fazer uma passagem manual com leitor de tela antes do
lançamento, cobrindo o caminho de compra completo.

## Como rodar

```bash
npm run e2e -- acessibilidade
```
