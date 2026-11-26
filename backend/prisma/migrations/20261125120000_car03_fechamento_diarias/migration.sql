-- CAR-03 · Tabela de diárias (RF27), aprovação de diárias, prévia/homologação
-- (RF05/RF06) e estorno (RF21) do fechamento quinzenal. Valores em centavos
-- inteiros (RNF06); trilha em eventos_financeiros (RN17).
-- CreateEnum
CREATE TYPE "StatusDiaria" AS ENUM ('APROVADA', 'GLOSADA');

-- CreateEnum
CREATE TYPE "StatusFechamento" AS ENUM ('PREVIA', 'HOMOLOGADO', 'ESTORNADO');

-- CreateEnum
CREATE TYPE "TipoItemFechamento" AS ENUM ('DIARIA', 'COMISSAO', 'REEMBOLSO');

-- AlterTable
ALTER TABLE "contratos_obra" ADD COLUMN     "percentual_comissao" DECIMAL(7,4) NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "tabela_diarias_tecnicas" (
    "id" TEXT NOT NULL,
    "categoria" VARCHAR(80) NOT NULL,
    "valor_centavos" INTEGER NOT NULL,
    "horas_referencia" DECIMAL(4,2) NOT NULL DEFAULT 8,
    "vigencia_inicio" DATE NOT NULL,
    "vigencia_fim" DATE,
    "criado_por_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tabela_diarias_tecnicas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "diarias_tecnicas" (
    "id" TEXT NOT NULL,
    "rvt_id" TEXT NOT NULL,
    "colaborador_id" TEXT NOT NULL,
    "contrato_id" TEXT NOT NULL,
    "data_jornada" DATE NOT NULL,
    "tabela_id" TEXT,
    "status" "StatusDiaria" NOT NULL,
    "horas_homologadas" DECIMAL(4,2) NOT NULL,
    "horas_referencia" DECIMAL(4,2),
    "valor_diaria_centavos" INTEGER,
    "valor_centavos" INTEGER NOT NULL,
    "justificativa" TEXT,
    "decidido_por_id" TEXT NOT NULL,
    "decidido_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "diarias_tecnicas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fechamentos_financeiros" (
    "id" TEXT NOT NULL,
    "codigo" VARCHAR(32) NOT NULL,
    "ano" INTEGER NOT NULL,
    "mes" INTEGER NOT NULL,
    "quinzena" INTEGER NOT NULL,
    "versao" INTEGER NOT NULL,
    "periodo_inicio" DATE NOT NULL,
    "periodo_fim" DATE NOT NULL,
    "status" "StatusFechamento" NOT NULL DEFAULT 'PREVIA',
    "total_diarias_centavos" INTEGER NOT NULL,
    "total_comissoes_centavos" INTEGER NOT NULL,
    "total_reembolsos_centavos" INTEGER NOT NULL,
    "total_geral_centavos" INTEGER NOT NULL,
    "hash_itens" VARCHAR(64) NOT NULL,
    "gerado_por_id" TEXT NOT NULL,
    "gerado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "homologado_por_id" TEXT,
    "homologado_em" TIMESTAMP(3),
    "estornado_por_id" TEXT,
    "estornado_em" TIMESTAMP(3),
    "justificativa_estorno" TEXT,

    CONSTRAINT "fechamentos_financeiros_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fechamento_itens" (
    "id" TEXT NOT NULL,
    "fechamento_id" TEXT NOT NULL,
    "tipo" "TipoItemFechamento" NOT NULL,
    "beneficiario" VARCHAR(254) NOT NULL,
    "contrato_id" TEXT NOT NULL,
    "contrato_codigo" VARCHAR(64) NOT NULL,
    "rvt_id" TEXT,
    "reembolso_id" TEXT,
    "referencia" DATE,
    "descricao" VARCHAR(255) NOT NULL,
    "memoria" JSONB NOT NULL,
    "valor_centavos" INTEGER NOT NULL,

    CONSTRAINT "fechamento_itens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "eventos_financeiros" (
    "id" TEXT NOT NULL,
    "entidade" VARCHAR(40) NOT NULL,
    "entidade_id" TEXT NOT NULL,
    "acao" VARCHAR(40) NOT NULL,
    "autor_usuario_id" TEXT NOT NULL,
    "justificativa" TEXT,
    "dados" JSONB,
    "ocorrido_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "eventos_financeiros_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "tabela_diarias_tecnicas_categoria_vigencia_inicio_idx" ON "tabela_diarias_tecnicas"("categoria", "vigencia_inicio");

-- CreateIndex
CREATE UNIQUE INDEX "diarias_tecnicas_rvt_id_key" ON "diarias_tecnicas"("rvt_id");

-- CreateIndex
CREATE INDEX "diarias_tecnicas_data_jornada_status_idx" ON "diarias_tecnicas"("data_jornada", "status");

-- CreateIndex
CREATE INDEX "diarias_tecnicas_colaborador_id_data_jornada_idx" ON "diarias_tecnicas"("colaborador_id", "data_jornada");

-- CreateIndex
CREATE UNIQUE INDEX "fechamentos_financeiros_codigo_key" ON "fechamentos_financeiros"("codigo");

-- CreateIndex
CREATE INDEX "fechamentos_financeiros_status_periodo_inicio_periodo_fim_idx" ON "fechamentos_financeiros"("status", "periodo_inicio", "periodo_fim");

-- CreateIndex
CREATE UNIQUE INDEX "fechamentos_financeiros_ano_mes_quinzena_versao_key" ON "fechamentos_financeiros"("ano", "mes", "quinzena", "versao");

-- CreateIndex
CREATE INDEX "fechamento_itens_fechamento_id_tipo_idx" ON "fechamento_itens"("fechamento_id", "tipo");

-- CreateIndex
CREATE INDEX "eventos_financeiros_entidade_entidade_id_ocorrido_em_idx" ON "eventos_financeiros"("entidade", "entidade_id", "ocorrido_em");

-- CreateIndex
CREATE INDEX "rvts_data_jornada_status_idx" ON "rvts"("data_jornada", "status");

-- AddForeignKey
ALTER TABLE "tabela_diarias_tecnicas" ADD CONSTRAINT "tabela_diarias_tecnicas_criado_por_id_fkey" FOREIGN KEY ("criado_por_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diarias_tecnicas" ADD CONSTRAINT "diarias_tecnicas_rvt_id_fkey" FOREIGN KEY ("rvt_id") REFERENCES "rvts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diarias_tecnicas" ADD CONSTRAINT "diarias_tecnicas_contrato_id_fkey" FOREIGN KEY ("contrato_id") REFERENCES "contratos_obra"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diarias_tecnicas" ADD CONSTRAINT "diarias_tecnicas_tabela_id_fkey" FOREIGN KEY ("tabela_id") REFERENCES "tabela_diarias_tecnicas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diarias_tecnicas" ADD CONSTRAINT "diarias_tecnicas_decidido_por_id_fkey" FOREIGN KEY ("decidido_por_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fechamentos_financeiros" ADD CONSTRAINT "fechamentos_financeiros_gerado_por_id_fkey" FOREIGN KEY ("gerado_por_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fechamentos_financeiros" ADD CONSTRAINT "fechamentos_financeiros_homologado_por_id_fkey" FOREIGN KEY ("homologado_por_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fechamentos_financeiros" ADD CONSTRAINT "fechamentos_financeiros_estornado_por_id_fkey" FOREIGN KEY ("estornado_por_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fechamento_itens" ADD CONSTRAINT "fechamento_itens_fechamento_id_fkey" FOREIGN KEY ("fechamento_id") REFERENCES "fechamentos_financeiros"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "eventos_financeiros" ADD CONSTRAINT "eventos_financeiros_autor_usuario_id_fkey" FOREIGN KEY ("autor_usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- ---------------------------------------------------------------------------
-- Integridade de domínio (não expressável no schema Prisma)
-- ---------------------------------------------------------------------------

ALTER TABLE "contratos_obra"
  ADD CONSTRAINT "contratos_obra_percentual_comissao_check"
    CHECK ("percentual_comissao" >= 0 AND "percentual_comissao" <= 100);

ALTER TABLE "tabela_diarias_tecnicas"
  ADD CONSTRAINT "tabela_diarias_tecnicas_valor_check"
    CHECK ("valor_centavos" > 0),
  ADD CONSTRAINT "tabela_diarias_tecnicas_horas_referencia_check"
    CHECK ("horas_referencia" > 0 AND "horas_referencia" <= 24),
  ADD CONSTRAINT "tabela_diarias_tecnicas_vigencia_check"
    CHECK ("vigencia_fim" IS NULL OR "vigencia_fim" >= "vigencia_inicio"),
  ADD CONSTRAINT "tabela_diarias_tecnicas_categoria_check"
    CHECK (length(btrim("categoria")) > 0);

-- Diária aprovada carrega a memória de cálculo; glosa exige justificativa
-- e não gera valor a pagar.
ALTER TABLE "diarias_tecnicas"
  ADD CONSTRAINT "diarias_tecnicas_aprovada_check"
    CHECK (
      "status" <> 'APROVADA'
      OR (
        "tabela_id" IS NOT NULL
        AND "horas_referencia" > 0
        AND "valor_diaria_centavos" > 0
        AND "valor_centavos" >= 0
      )
    ),
  ADD CONSTRAINT "diarias_tecnicas_glosa_check"
    CHECK (
      "status" <> 'GLOSADA'
      OR ("valor_centavos" = 0 AND length(btrim(COALESCE("justificativa", ''))) >= 15)
    );

ALTER TABLE "fechamentos_financeiros"
  ADD CONSTRAINT "fechamentos_financeiros_quinzena_check"
    CHECK ("quinzena" IN (1, 2) AND "mes" BETWEEN 1 AND 12 AND "versao" >= 1),
  ADD CONSTRAINT "fechamentos_financeiros_periodo_check"
    CHECK ("periodo_fim" >= "periodo_inicio"),
  ADD CONSTRAINT "fechamentos_financeiros_totais_check"
    CHECK (
      "total_diarias_centavos" >= 0
      AND "total_comissoes_centavos" >= 0
      AND "total_reembolsos_centavos" >= 0
      AND "total_geral_centavos" =
        "total_diarias_centavos" + "total_comissoes_centavos" + "total_reembolsos_centavos"
    ),
  ADD CONSTRAINT "fechamentos_financeiros_homologacao_check"
    CHECK (
      "status" = 'PREVIA'
      OR ("homologado_por_id" IS NOT NULL AND "homologado_em" IS NOT NULL)
    ),
  -- RF21 — estorno com autor, carimbo e justificativa de no mínimo 15 caracteres
  ADD CONSTRAINT "fechamentos_financeiros_estorno_check"
    CHECK (
      "status" <> 'ESTORNADO'
      OR (
        "estornado_por_id" IS NOT NULL
        AND "estornado_em" IS NOT NULL
        AND length(btrim(COALESCE("justificativa_estorno", ''))) >= 15
      )
    );

-- Um único lote ativo (prévia ou homologado) por quinzena; os estornados
-- permanecem preservados no histórico com versões anteriores. Feito por
-- trigger (e não índice parcial) porque o Prisma não modela índices
-- parciais e um "migrate dev" futuro geraria DROP INDEX silenciosamente.
CREATE FUNCTION "fechamentos_financeiros_quinzena_ativa"() RETURNS trigger AS $$
BEGIN
  IF NEW."status" IN ('PREVIA', 'HOMOLOGADO') AND EXISTS (
    SELECT 1
      FROM "fechamentos_financeiros"
     WHERE "ano" = NEW."ano"
       AND "mes" = NEW."mes"
       AND "quinzena" = NEW."quinzena"
       AND "status" IN ('PREVIA', 'HOMOLOGADO')
       AND "id" <> NEW."id"
  ) THEN
    RAISE EXCEPTION 'Já existe fechamento ativo para %/% quinzena %', NEW."mes", NEW."ano", NEW."quinzena"
      USING ERRCODE = 'unique_violation';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "fechamentos_financeiros_quinzena_ativa"
  BEFORE INSERT OR UPDATE OF "status", "ano", "mes", "quinzena" ON "fechamentos_financeiros"
  FOR EACH ROW EXECUTE FUNCTION "fechamentos_financeiros_quinzena_ativa"();

ALTER TABLE "fechamento_itens"
  ADD CONSTRAINT "fechamento_itens_valor_check"
    CHECK ("valor_centavos" >= 0);

-- ---------------------------------------------------------------------------
-- Imutabilidade no próprio banco (RN17 / RF06 / RF21)
-- ---------------------------------------------------------------------------

-- Trilha de auditoria financeira: somente inserção.
CREATE FUNCTION "eventos_financeiros_somente_insercao"() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'eventos_financeiros aceita somente inserção (RN17)';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "eventos_financeiros_somente_insercao"
  BEFORE UPDATE OR DELETE ON "eventos_financeiros"
  FOR EACH ROW EXECUTE FUNCTION "eventos_financeiros_somente_insercao"();

-- Lote homologado só pode virar estornado, sem mudar valores; estornado é final.
CREATE FUNCTION "fechamentos_financeiros_transicao"() RETURNS trigger AS $$
BEGIN
  IF OLD."status" = 'ESTORNADO' THEN
    RAISE EXCEPTION 'Fechamento % estornado é imutável (RF21)', OLD."codigo";
  END IF;
  IF OLD."status" = 'HOMOLOGADO' THEN
    IF NEW."status" NOT IN ('HOMOLOGADO', 'ESTORNADO')
       OR NEW."hash_itens" <> OLD."hash_itens"
       OR NEW."total_geral_centavos" <> OLD."total_geral_centavos"
       OR NEW."total_diarias_centavos" <> OLD."total_diarias_centavos"
       OR NEW."total_comissoes_centavos" <> OLD."total_comissoes_centavos"
       OR NEW."total_reembolsos_centavos" <> OLD."total_reembolsos_centavos"
       OR NEW."periodo_inicio" <> OLD."periodo_inicio"
       OR NEW."periodo_fim" <> OLD."periodo_fim" THEN
      RAISE EXCEPTION 'Fechamento % homologado só admite estorno (RF06)', OLD."codigo";
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "fechamentos_financeiros_transicao"
  BEFORE UPDATE ON "fechamentos_financeiros"
  FOR EACH ROW EXECUTE FUNCTION "fechamentos_financeiros_transicao"();

CREATE FUNCTION "fechamentos_financeiros_sem_exclusao"() RETURNS trigger AS $$
BEGIN
  IF OLD."status" <> 'PREVIA' THEN
    RAISE EXCEPTION 'Fechamento % não pode ser excluído (RF21)', OLD."codigo";
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "fechamentos_financeiros_sem_exclusao"
  BEFORE DELETE ON "fechamentos_financeiros"
  FOR EACH ROW EXECUTE FUNCTION "fechamentos_financeiros_sem_exclusao"();

-- Itens só mudam enquanto o lote é prévia (a prévia é regerada por inteiro).
CREATE FUNCTION "fechamento_itens_somente_previa"() RETURNS trigger AS $$
DECLARE
  situacao "StatusFechamento";
BEGIN
  SELECT "status" INTO situacao
    FROM "fechamentos_financeiros"
   WHERE "id" = OLD."fechamento_id";
  IF situacao IS DISTINCT FROM 'PREVIA' AND situacao IS NOT NULL THEN
    RAISE EXCEPTION 'Itens de fechamento % não podem ser alterados (RF06)', situacao;
  END IF;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "fechamento_itens_somente_previa"
  BEFORE UPDATE OR DELETE ON "fechamento_itens"
  FOR EACH ROW EXECUTE FUNCTION "fechamento_itens_somente_previa"();
