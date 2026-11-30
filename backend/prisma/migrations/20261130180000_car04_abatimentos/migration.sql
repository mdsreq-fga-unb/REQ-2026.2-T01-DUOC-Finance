-- Não presumir que despesas antigas foram custeadas por adiantamentos.
ALTER TABLE "solicitacoes_reembolso"
  ADD COLUMN "adiantamento_id" TEXT,
  ADD COLUMN "abatimento_centavos" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "solicitacoes_reembolso"
  ADD CONSTRAINT "solicitacoes_reembolso_adiantamento_id_fkey"
  FOREIGN KEY ("adiantamento_id") REFERENCES "solicitacoes_adiantamento"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "reembolso_abatimento_consistente" CHECK (
    ("adiantamento_id" IS NULL AND "abatimento_centavos" = 0)
    OR ("adiantamento_id" IS NOT NULL AND "status" = 'APROVADO'
      AND "valor_aprovado_centavos" IS NOT NULL AND "abatimento_centavos" > 0
      AND "abatimento_centavos" <= "valor_aprovado_centavos")
  );
CREATE INDEX "solicitacoes_reembolso_adiantamento_id_idx" ON "solicitacoes_reembolso"("adiantamento_id");
-- Cada despesa entra no máximo uma vez por lote; versões estornadas preservam o histórico.
CREATE UNIQUE INDEX "fechamento_itens_fechamento_id_reembolso_id_key"
  ON "fechamento_itens"("fechamento_id", "reembolso_id");
