CREATE TYPE "StatusAdiantamento" AS ENUM ('PENDENTE', 'APROVADO', 'REJEITADO');
CREATE TABLE "solicitacoes_adiantamento" (
    "id" TEXT NOT NULL,
    "codigo" VARCHAR(32) NOT NULL,
    "solicitante_id" TEXT NOT NULL,
    "contrato_id" TEXT NOT NULL,
    "justificativa" TEXT NOT NULL,
    "valor_centavos" INTEGER NOT NULL,
    "status" "StatusAdiantamento" NOT NULL DEFAULT 'PENDENTE',
    "parecer" TEXT,
    "deliberado_por_id" TEXT,
    "deliberado_em" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "solicitacoes_adiantamento_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "adiantamento_valor_positivo" CHECK ("valor_centavos" > 0),
    CONSTRAINT "adiantamento_decisao_consistente" CHECK (
      ("status" = 'PENDENTE' AND "parecer" IS NULL AND "deliberado_por_id" IS NULL AND "deliberado_em" IS NULL)
      OR ("status" <> 'PENDENTE' AND "parecer" IS NOT NULL AND "deliberado_por_id" IS NOT NULL AND "deliberado_em" IS NOT NULL
        AND char_length(btrim("parecer")) >= CASE WHEN "status" = 'REJEITADO' THEN 20 ELSE 10 END)
    ),
    CONSTRAINT "adiantamento_justificativa_valida" CHECK (char_length(btrim("justificativa")) BETWEEN 10 AND 2000)
);
CREATE UNIQUE INDEX "solicitacoes_adiantamento_codigo_key" ON "solicitacoes_adiantamento"("codigo");
CREATE INDEX "solicitacoes_adiantamento_solicitante_id_created_at_idx" ON "solicitacoes_adiantamento"("solicitante_id", "created_at");
CREATE INDEX "solicitacoes_adiantamento_contrato_id_status_idx" ON "solicitacoes_adiantamento"("contrato_id", "status");
CREATE INDEX "solicitacoes_adiantamento_status_created_at_idx" ON "solicitacoes_adiantamento"("status", "created_at");
ALTER TABLE "solicitacoes_adiantamento" ADD CONSTRAINT "solicitacoes_adiantamento_solicitante_id_fkey" FOREIGN KEY ("solicitante_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "solicitacoes_adiantamento" ADD CONSTRAINT "solicitacoes_adiantamento_deliberado_por_id_fkey" FOREIGN KEY ("deliberado_por_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "solicitacoes_adiantamento" ADD CONSTRAINT "solicitacoes_adiantamento_contrato_id_fkey" FOREIGN KEY ("contrato_id") REFERENCES "contratos_obra"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
