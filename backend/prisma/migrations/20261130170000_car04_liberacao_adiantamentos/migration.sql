-- Aprovação prévia não comprova pagamento: não preencher registros antigos automaticamente.
ALTER TABLE "solicitacoes_adiantamento"
  ADD COLUMN "liberado_em" TIMESTAMP(3),
  ADD COLUMN "liberado_por_id" TEXT,
  ADD COLUMN "referencia_liberacao" VARCHAR(255);
ALTER TABLE "solicitacoes_adiantamento"
  ADD CONSTRAINT "solicitacoes_adiantamento_liberado_por_id_fkey"
  FOREIGN KEY ("liberado_por_id") REFERENCES "usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "solicitacoes_adiantamento"
  ADD CONSTRAINT "adiantamento_liberacao_consistente" CHECK (
    ("liberado_em" IS NULL AND "liberado_por_id" IS NULL AND "referencia_liberacao" IS NULL)
    OR ("status" = 'APROVADO' AND "liberado_em" IS NOT NULL AND "liberado_por_id" IS NOT NULL
      AND "referencia_liberacao" IS NOT NULL AND "deliberado_em" IS NOT NULL
      AND "liberado_em" >= "deliberado_em"
      AND char_length(btrim("referencia_liberacao")) BETWEEN 10 AND 255)
  );
