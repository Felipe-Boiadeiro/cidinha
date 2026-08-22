-- Liga/desliga a promoção sem perder o preço promocional digitado.
--
-- A regra de exibição é a conjunção: há desconto quando este campo é TRUE E
-- promotionalPrice está preenchido. Nasce FALSE para que nenhuma variação já
-- existente passe a anunciar desconto sozinha ao aplicar esta migration.
ALTER TABLE "ProductVariant"
  ADD COLUMN "promotionalPriceActive" BOOLEAN NOT NULL DEFAULT false;

-- ---------------------------------------------------------------------------
-- REMOVIDO À MÃO, DE PROPÓSITO:
--
--   ALTER TABLE "Product" ALTER COLUMN "searchVector" DROP DEFAULT;
--
-- O Prisma gera esta linha em TODA migration nova. `searchVector` é uma coluna
-- GENERATED ALWAYS ... STORED criada na migration inicial, e o Prisma não
-- enxerga a expressão que a gera — só vê "tem default, o schema não declara
-- default" e tenta corrigir. Aplicá-la derrubaria a busca full-text (ADR-008)
-- sem que ninguém tivesse pedido.
--
-- Já aconteceu antes, na migration que removeu freeShippingThreshold. Se você
-- está gerando uma migration nova e ela aparecer de novo: apague de novo.
-- ---------------------------------------------------------------------------
