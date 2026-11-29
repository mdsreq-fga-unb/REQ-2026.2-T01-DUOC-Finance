-- CreateTable
CREATE TABLE "trilha_auditoria" (
    "id" TEXT NOT NULL,
    "codigo" VARCHAR(32) NOT NULL,
    "modulo" VARCHAR(40) NOT NULL,
    "acao" VARCHAR(60) NOT NULL,
    "entidade" VARCHAR(60) NOT NULL,
    "entidade_id" VARCHAR(80) NOT NULL,
    "registro" VARCHAR(160) NOT NULL,
    "antes" VARCHAR(255),
    "depois" VARCHAR(255),
    "motivo" TEXT,
    "autor_id" TEXT,
    "autor_email" VARCHAR(254) NOT NULL,
    "autor_papel" VARCHAR(40) NOT NULL,
    "metadados" JSONB,
    "ocorrido_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trilha_auditoria_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "trilha_auditoria_codigo_key" ON "trilha_auditoria"("codigo");

-- CreateIndex
CREATE INDEX "trilha_auditoria_ocorrido_em_idx" ON "trilha_auditoria"("ocorrido_em");

-- CreateIndex
CREATE INDEX "trilha_auditoria_modulo_ocorrido_em_idx" ON "trilha_auditoria"("modulo", "ocorrido_em");

-- CreateIndex
CREATE INDEX "trilha_auditoria_autor_id_ocorrido_em_idx" ON "trilha_auditoria"("autor_id", "ocorrido_em");

-- AddForeignKey
ALTER TABLE "trilha_auditoria" ADD CONSTRAINT "trilha_auditoria_autor_id_fkey" FOREIGN KEY ("autor_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
