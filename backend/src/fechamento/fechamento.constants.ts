/** RF21 — justificativa mínima do estorno; mesma régua para glosa de diária */
export const JUSTIFICATIVA_MIN_CARACTERES = 15;
export const JUSTIFICATIVA_MAX_CARACTERES = 2000;

/** Teto por operação em lote na aprovação de diárias (RNF05: até 500 RVTs) */
export const MAX_RVTS_POR_DECISAO = 500;

export const CATEGORIA_MAX_CARACTERES = 80;

/** Limite do Int do PostgreSQL com folga: R$ 100.000,00 por diária */
export const VALOR_DIARIA_MAX_CENTAVOS = 10_000_000;

/** RN17 — entidades e ações gravadas em eventos_financeiros */
export const ENTIDADE = {
  TABELA_DIARIA: 'TABELA_DIARIA',
  DIARIA: 'DIARIA',
  CONTRATO: 'CONTRATO',
  FECHAMENTO: 'FECHAMENTO',
} as const;

export const ACAO = {
  VIGENCIA_CRIADA: 'VIGENCIA_CRIADA',
  VIGENCIA_ENCERRADA: 'VIGENCIA_ENCERRADA',
  DIARIA_APROVADA: 'DIARIA_APROVADA',
  DIARIA_GLOSADA: 'DIARIA_GLOSADA',
  COMISSAO_ALTERADA: 'COMISSAO_ALTERADA',
  PREVIA_GERADA: 'PREVIA_GERADA',
  PREVIA_ATUALIZADA: 'PREVIA_ATUALIZADA',
  HOMOLOGADO: 'HOMOLOGADO',
  ESTORNADO: 'ESTORNADO',
} as const;
