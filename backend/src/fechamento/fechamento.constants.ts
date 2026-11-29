/** RF21 — justificativa mínima do estorno; mesma régua para corrigir presença */
export const JUSTIFICATIVA_MIN_CARACTERES = 15;
export const JUSTIFICATIVA_MAX_CARACTERES = 2000;

/** Teto por operação em lote na confirmação de presenças */
export const MAX_PRESENCAS_POR_OPERACAO = 500;

/** Uma quinzena tem no máximo 16 dias */
export const MAX_DIAS_QUINZENA = 16;

/** Limite com folga do Int do PostgreSQL: R$ 100.000,00 por dia */
export const VALOR_DIA_MAX_CENTAVOS = 10_000_000;

/** Limite com folga do Int do PostgreSQL: R$ 1.000.000,00 por comissão */
export const COMISSAO_MAX_CENTAVOS = 100_000_000;

/** RN17 — entidades e ações gravadas em eventos_financeiros */
export const ENTIDADE = {
  CARGO: 'CARGO',
  PRESENCA: 'PRESENCA',
  COMISSAO: 'COMISSAO',
  FECHAMENTO: 'FECHAMENTO',
} as const;

export const ACAO = {
  VALORES_CARGO_ALTERADOS: 'VALORES_CARGO_ALTERADOS',
  PRESENCA_CONFIRMADA: 'PRESENCA_CONFIRMADA',
  PRESENCA_CORRIGIDA: 'PRESENCA_CORRIGIDA',
  COMISSAO_LANCADA: 'COMISSAO_LANCADA',
  PREVIA_GERADA: 'PREVIA_GERADA',
  PREVIA_ATUALIZADA: 'PREVIA_ATUALIZADA',
  HOMOLOGADO: 'HOMOLOGADO',
  ESTORNADO: 'ESTORNADO',
} as const;
