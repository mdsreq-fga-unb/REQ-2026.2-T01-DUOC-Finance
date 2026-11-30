-- RN27: confirmação de leitura por solicitação (a deliberação persistida é o evento).
ALTER TABLE "solicitacoes_reembolso" ADD COLUMN "notificacao_lida_em" TIMESTAMP(3);
ALTER TABLE "solicitacoes_adiantamento" ADD COLUMN "notificacao_lida_em" TIMESTAMP(3);
