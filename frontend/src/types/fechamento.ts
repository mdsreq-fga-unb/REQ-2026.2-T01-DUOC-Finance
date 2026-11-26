/** CAR-03 · Contratos da API de diárias e fechamento (RF05, RF06, RF21, RF27) */

export type Quinzena = 1 | 2

export interface PeriodoQuinzenal {
  ano: number
  mes: number
  quinzena: Quinzena
  inicio: string
  fim: string
}

export interface VigenciaDiaria {
  id: string
  categoria: string
  valorCentavos: number
  horasReferencia: number
  vigenciaInicio: string
  vigenciaFim: string | null
  vigenteHoje: boolean
  criadoPor: string
  createdAt: string
}

export interface CriarVigenciaDados {
  categoria: string
  valorCentavos: number
  horasReferencia: string
  vigenciaInicio: string
  vigenciaFim?: string
}

export interface ContratoComissao {
  id: string
  codigo: string
  nome: string
  status: string
  percentualComissao: string
}

export type StatusDiaria = 'APROVADA' | 'GLOSADA'

export interface DiariaDecidida {
  status: StatusDiaria
  categoria: string | null
  horasReferencia: number | null
  valorDiariaCentavos: number | null
  quantidadeDiarias: string | null
  valorCentavos: number
  justificativa: string | null
  decididoPor: string
  decididoEm: string
}

export interface RvtDiaria {
  rvtId: string
  colaboradorId: string
  contrato: { id: string; codigo: string; nome: string }
  dataJornada: string
  horasHomologadas: number
  escopoExecutado: string
  diaria: DiariaDecidida | null
}

export type StatusFechamento = 'PREVIA' | 'HOMOLOGADO' | 'ESTORNADO'

export interface FilaDiarias {
  periodo: PeriodoQuinzenal
  fechamento: { id: string; codigo: string; status: StatusFechamento } | null
  bloqueado: boolean
  rvtsAguardandoGestor: number
  apontamentos: RvtDiaria[]
  categorias: VigenciaDiaria[]
}

export interface DecidirDiariasDados {
  rvtIds: string[]
  decisao: 'APROVAR' | 'GLOSAR'
  categoria?: string
  justificativa?: string
}

export type TipoItemFechamento = 'DIARIA' | 'COMISSAO' | 'REEMBOLSO'

export interface ItemFechamento {
  id: string
  tipo: TipoItemFechamento
  beneficiario: string
  contratoId: string
  contratoCodigo: string
  rvtId: string | null
  reembolsoId: string | null
  referencia: string | null
  descricao: string
  memoria: Record<string, string | number>
  valorCentavos: number
}

export interface ResumoBeneficiario {
  beneficiario: string
  diarias: number
  horasHomologadas: string
  quantidadeDiarias: string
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

export interface Pendencias {
  rvtsAguardandoGestor: number
  diariasSemDecisao: number
  reembolsosPendentes: number
  total: number
}

export interface PainelQuinzena {
  periodo: PeriodoQuinzenal
  rotulo: string
  encerrada: boolean
  pendencias: Pendencias
  ativo: FechamentoDetalhe | null
  historico: FechamentoResumo[]
}
