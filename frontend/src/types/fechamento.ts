/** CAR-03 · Contratos da API de presença, valores por cargo e fechamento (RF05, RF06, RF21, RF27) */

export type Quinzena = 1 | 2

export interface PeriodoQuinzenal {
  ano: number
  mes: number
  quinzena: Quinzena
  inicio: string
  fim: string
}

export type TipoContrato = 'CLT' | 'DIARISTA' | 'PJ'

/** valor_diaria (diarista/PJ) e valor_dia_mes (CLT) do cargo, em centavos */
export interface CargoValores {
  id: string
  funcao: string
  setor: string
  valorDiariaCentavos: number
  valorDiaMesCentavos: number
  colaboradoresAtivos: number
}

export interface PresencaRegistrada {
  dias: number
  diasSugeridos: number
  justificativa: string | null
  confirmadoPor: string
  confirmadoEm: string
}

export interface ColaboradorApurado {
  colaboradorId: string
  nome: string
  tipoContrato: TipoContrato
  cargo: Omit<CargoValores, 'colaboradoresAtivos'>
  datasRvt: string[]
  diasRvt: number
  diasRvtUteis: number
  presencaSugerida: number
  presenca: PresencaRegistrada | null
  presencaDesatualizada: boolean
  presencaUsada: number
  semValorNoCargo: boolean
  calculo: { valorCentavos: number; memoria: Record<string, string | number> }
}

export type StatusFechamento = 'PREVIA' | 'HOMOLOGADO' | 'ESTORNADO'

export interface Pendencias {
  rvtsAguardandoGestor: number
  presencasSemConfirmacao: number
  rvtsSemColaborador: number
  cargosSemValor: number
  reembolsosPendentes: number
  total: number
}

export interface FilaPresencas {
  periodo: PeriodoQuinzenal
  diasUteis: number
  fechamento: { id: string; codigo: string; status: StatusFechamento } | null
  bloqueado: boolean
  pendencias: Pendencias
  colaboradores: ColaboradorApurado[]
}

export interface ItemPresenca {
  colaboradorId: string
  dias: number
  justificativa?: string
}

export interface ComissaoQuinzena {
  colaboradorId: string
  nome: string
  cargo: string
  valorCentavos: number
  lancadoPor: string | null
  lancadoEm: string | null
}

export type TipoItemFechamento = 'DIARIA' | 'COMISSAO' | 'REEMBOLSO'

export interface ItemFechamento {
  id: string
  tipo: TipoItemFechamento
  beneficiario: string
  colaboradorId: string | null
  contratoId: string | null
  contratoCodigo: string | null
  reembolsoId: string | null
  referencia: string | null
  descricao: string
  memoria: Record<string, string | number | boolean>
  valorCentavos: number
}

export interface ResumoBeneficiario {
  beneficiario: string
  presenca: number
  diariasCentavos: number
  comissoesCentavos: number
  reembolsosCentavos: number
  totalCentavos: number
}

export interface EventoFechamento {
  acao: string
  autor: string
  justificativa: string | null
  dados: unknown
  ocorridoEm: string
}

export interface TotaisFechamento {
  diariasCentavos: number
  comissoesCentavos: number
  reembolsosCentavos: number
  geralCentavos: number
}

export interface FechamentoResumo {
  id: string
  codigo: string
  ano: number
  mes: number
  quinzena: number
  versao: number
  periodoInicio: string
  periodoFim: string
  status: StatusFechamento
  totais: TotaisFechamento
  hashItens: string
  geradoPor: string
  geradoEm: string
  homologadoPor: string | null
  homologadoEm: string | null
  estornadoPor: string | null
  estornadoEm: string | null
  justificativaEstorno: string | null
}

export interface FechamentoDetalhe extends FechamentoResumo {
  itens: ItemFechamento[]
  resumoPorBeneficiario: ResumoBeneficiario[]
  eventos: EventoFechamento[]
}

export interface PainelQuinzena {
  periodo: PeriodoQuinzenal
  rotulo: string
  encerrada: boolean
  diasUteis: number
  pendencias: Pendencias
  comissoes: ComissaoQuinzena[]
  ativo: FechamentoDetalhe | null
  historico: FechamentoResumo[]
}
