import { AuthApi, ErroAuth } from './auth.service'
import type {
  ContratoComissao,
  CriarVigenciaDados,
  DecidirDiariasDados,
  FechamentoDetalhe,
  FilaDiarias,
  PainelQuinzena,
  Quinzena,
  VigenciaDiaria,
} from '../types/fechamento'

/** CAR-03 — API real (sem modo local): valores financeiros nunca vêm do navegador. */
async function enviar<T>(url: string, opcoes: RequestInit = {}): Promise<T> {
  let resposta: Response
  try {
    resposta = await AuthApi.requisicaoAutenticada(url, opcoes)
  } catch (erro) {
    if (erro instanceof ErroAuth && erro.status === 401) throw erro
    throw new Error('Falha de conexão com o servidor. Verifique o backend.')
  }
  if (!resposta.ok) {
    const corpo = await resposta.json().catch(() => null)
    const mensagem = Array.isArray(corpo?.message) ? corpo.message.join(' ') : corpo?.message
    throw new Error(mensagem || `Falha ao consultar a API (HTTP ${resposta.status}).`)
  }
  return resposta.json() as Promise<T>
}

function json(metodo: string, corpo: unknown): RequestInit {
  return {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  }
}

function query(ano: number, mes: number, quinzena: Quinzena): string {
  return new URLSearchParams({ ano: String(ano), mes: String(mes), quinzena: String(quinzena) }).toString()
}

export const DiariasApi = {
  tabela() {
    return enviar<VigenciaDiaria[]>('/api/diarias/tabela')
  },
  criarVigencia(dados: CriarVigenciaDados) {
    return enviar<VigenciaDiaria>('/api/diarias/tabela', json('POST', dados))
  },
  comissoes() {
    return enviar<ContratoComissao[]>('/api/diarias/comissoes')
  },
  atualizarComissao(contratoId: string, percentual: string) {
    return enviar<ContratoComissao>(
      `/api/diarias/comissoes/${encodeURIComponent(contratoId)}`,
      json('PATCH', { percentual }),
    )
  },
  fila(ano: number, mes: number, quinzena: Quinzena) {
    return enviar<FilaDiarias>(`/api/diarias/aprovacao?${query(ano, mes, quinzena)}`)
  },
  decidir(dados: DecidirDiariasDados) {
    return enviar<{ processados: number; valorTotalCentavos: number }>(
      '/api/diarias/decisoes',
      json('POST', dados),
    )
  },
}

export const FechamentoApi = {
  quinzena(ano: number, mes: number, quinzena: Quinzena) {
    return enviar<PainelQuinzena>(`/api/fechamentos/quinzena?${query(ano, mes, quinzena)}`)
  },
  detalhar(id: string) {
    return enviar<FechamentoDetalhe>(`/api/fechamentos/${encodeURIComponent(id)}`)
  },
  gerarPrevia(ano: number, mes: number, quinzena: Quinzena) {
    return enviar<FechamentoDetalhe>('/api/fechamentos/previa', json('POST', { ano, mes, quinzena }))
  },
  homologar(id: string, hashItens: string) {
    return enviar<FechamentoDetalhe>(
      `/api/fechamentos/${encodeURIComponent(id)}/homologacao`,
      json('POST', { hashItens }),
    )
  },
  estornar(id: string, justificativa: string) {
    return enviar<FechamentoDetalhe>(
      `/api/fechamentos/${encodeURIComponent(id)}/estorno`,
      json('POST', { justificativa }),
    )
  },
}
