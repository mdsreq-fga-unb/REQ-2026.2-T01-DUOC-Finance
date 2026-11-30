import { AuthApi } from './auth.service'
import type { ContratoReembolso, StatusReembolso } from '../types/reembolso-api'

export interface Adiantamento {
  id: string
  codigo: string
  justificativa: string
  valorCentavos: number
  status: StatusReembolso
  parecer: string | null
  deliberadoEm: string | null
  liberadoEm: string | null
  referenciaLiberacao: string | null
  createdAt: string
  solicitante: { id: string; email: string }
  contrato: { id: string; codigo: string; nome: string }
}
export interface TotalAdiantamentos { status: StatusReembolso; valorCentavos: number; quantidade: number }
export interface PainelAdiantamentos { registros: Adiantamento[]; totais: TotalAdiantamentos[] }
async function enviar<T>(url: string, opcoes?: RequestInit): Promise<T> {
  const resposta = await AuthApi.requisicaoAutenticada(url, opcoes)
  if (!resposta.ok) {
    const corpo = await resposta.json().catch(() => null)
    const mensagem = Array.isArray(corpo?.message) ? corpo.message.join(' ') : corpo?.message
    throw new Error(mensagem || `Falha na API (HTTP ${resposta.status}).`)
  }
  return resposta.json() as Promise<T>
}
function post(dados: object): RequestInit {
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) }
}
export const AdiantamentosApi = {
  contratosElegiveis: () => enviar<ContratoReembolso[]>('/api/adiantamentos/contratos-elegiveis'),
  meus: () => enviar<Adiantamento[]>('/api/adiantamentos/meus'),
  administrativos: () => enviar<PainelAdiantamentos>('/api/adiantamentos'),
  criar: (dados: { contratoId: string; justificativa: string; valorCentavos: number }) => enviar<Adiantamento>('/api/adiantamentos', post(dados)),
  liberar: (id: string, referencia: string) => enviar<Adiantamento>(`/api/adiantamentos/${encodeURIComponent(id)}/liberacao`, post({ referencia })),
  deliberar: (id: string, decisao: 'APROVAR' | 'REJEITAR', parecer: string) => enviar<Adiantamento>(`/api/adiantamentos/${encodeURIComponent(id)}/deliberacao`, post({ decisao, parecer })),
}
