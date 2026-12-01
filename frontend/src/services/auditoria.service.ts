import { AuthApi, ErroAuth } from './auth.service'

export type ModuloAuditoria =
  | 'ACESSOS'
  | 'RVT'
  | 'REEMBOLSOS'
  | 'ADIANTAMENTOS'
  | 'CONTRATOS'

export interface EventoAuditoria {
  id: string
  codigo: string
  modulo: ModuloAuditoria | string
  acao: string
  entidade: string
  entidadeId: string
  registro: string
  antes: string | null
  depois: string | null
  motivo: string | null
  autorId: string | null
  autorEmail: string
  autorPapel: string
  metadados: Record<string, unknown> | null
  ocorridoEm: string
}

export interface ListaAuditoriaResposta {
  itens: EventoAuditoria[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface FiltroAuditoria {
  busca?: string
  modulo?: ModuloAuditoria | 'TODOS'
  inicio?: string
  fim?: string
  page?: number
  limit?: number
}

function montarQuery(filtro: FiltroAuditoria): string {
  const params = new URLSearchParams()
  if (filtro.busca?.trim()) params.set('busca', filtro.busca.trim())
  if (filtro.modulo && filtro.modulo !== 'TODOS') params.set('modulo', filtro.modulo)
  if (filtro.inicio) params.set('inicio', filtro.inicio)
  if (filtro.fim) params.set('fim', filtro.fim)
  if (filtro.page) params.set('page', String(filtro.page))
  if (filtro.limit) params.set('limit', String(filtro.limit))
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

async function requisitar<T>(url: string): Promise<T> {
  let resposta: Response
  try {
    resposta = await AuthApi.requisicaoAutenticada(url)
  } catch (erro) {
    if (erro instanceof ErroAuth && erro.status === 401) throw erro
    throw new Error('Falha de conexão com o servidor ao consultar a trilha de auditoria.')
  }

  if (!resposta.ok) {
    const corpo = await resposta.json().catch(() => null)
    const mensagem = Array.isArray(corpo?.message) ? corpo.message.join(' ') : corpo?.message
    throw new Error(mensagem || `Não foi possível consultar a auditoria (HTTP ${resposta.status}).`)
  }

  return resposta.json() as Promise<T>
}

export const AuditoriaApi = {
  listar(filtro: FiltroAuditoria = {}) {
    return requisitar<ListaAuditoriaResposta>(`/api/auditoria${montarQuery(filtro)}`)
  },

  async exportar(filtro: FiltroAuditoria, formato: 'csv' | 'json') {
    const qs = montarQuery({ ...filtro, page: undefined, limit: undefined })
    const separador = qs ? '&' : '?'
    const url = `/api/auditoria/exportar${qs}${separador}formato=${formato}`

    let resposta: Response
    try {
      resposta = await AuthApi.requisicaoAutenticada(url)
    } catch (erro) {
      if (erro instanceof ErroAuth && erro.status === 401) throw erro
      throw new Error('Falha de conexão ao exportar a trilha de auditoria.')
    }

    if (!resposta.ok) {
      throw new Error(`Não foi possível exportar a auditoria (HTTP ${resposta.status}).`)
    }

    const blob = await resposta.blob()
    const dataStamp = new Date().toISOString().slice(0, 10)
    return { blob, nomeArquivo: `trilha-auditoria-${dataStamp}.${formato}` }
  },
}
