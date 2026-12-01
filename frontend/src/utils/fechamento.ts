import type { PeriodoQuinzenal, Quinzena } from '../types/fechamento'

/** RF21 — mesma régua do backend para estorno e correção de presença */
export const JUSTIFICATIVA_MIN_CARACTERES = 15
export const JUSTIFICATIVA_MAX_CARACTERES = 2000

/**
 * Formata centavos inteiros em reais sem passar por ponto flutuante:
 * 2343800 → "R$ 23.438,00". Não há arredondamento: os valores já chegam
 * em centavos inteiros.
 */
export function formatarCentavos(centavos: number): string {
  const negativo = centavos < 0
  const texto = String(Math.abs(Math.trunc(centavos))).padStart(3, '0')
  const inteiro = texto.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `${negativo ? '-' : ''}R$ ${inteiro},${texto.slice(-2)}`
}

/**
 * Converte o texto digitado ("1.250,5", "250", "R$ 99,90") em centavos
 * inteiros por manipulação de texto. Retorna null se inválido ou com mais
 * de duas casas decimais.
 */
export function reaisParaCentavos(texto: string): number | null {
  const limpo = texto.replace(/R\$\s?/i, '').trim()
  if (!/^\d{1,3}(\.\d{3})*(,\d{1,2})?$|^\d+(,\d{1,2})?$/.test(limpo)) return null
  const [inteiro, fracao = ''] = limpo.replace(/\./g, '').split(',')
  const centavos = Number(inteiro) * 100 + Number(fracao.padEnd(2, '0'))
  return Number.isSafeInteger(centavos) ? centavos : null
}

export function formatarDataIso(data: string): string {
  return data.slice(0, 10).split('-').reverse().join('/')
}

export function formatarDataHora(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  })
}

function ultimoDia(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate()
}

export function periodoQuinzenal(ano: number, mes: number, quinzena: Quinzena): PeriodoQuinzenal {
  const prefixo = `${ano}-${String(mes).padStart(2, '0')}`
  return {
    ano,
    mes,
    quinzena,
    inicio: `${prefixo}-${quinzena === 1 ? '01' : '16'}`,
    fim: `${prefixo}-${quinzena === 1 ? '15' : String(ultimoDia(ano, mes)).padStart(2, '0')}`,
  }
}

/** Data de hoje em Brasília (YYYY-MM-DD) */
export function hojeOperacional(agora = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(agora)
}

/**
 * Quinzena sugerida ao abrir as telas: a última já encerrada, que é a que
 * normalmente está em conferência.
 */
export function quinzenaParaConferencia(agora = new Date()): PeriodoQuinzenal {
  const [ano, mes, dia] = hojeOperacional(agora).split('-').map(Number)
  if (dia > 15) return periodoQuinzenal(ano, mes, 1)
  return mes === 1 ? periodoQuinzenal(ano - 1, 12, 2) : periodoQuinzenal(ano, mes - 1, 2)
}

export function deslocarQuinzena(p: PeriodoQuinzenal, passos: number): PeriodoQuinzenal {
  const indice = p.ano * 24 + (p.mes - 1) * 2 + (p.quinzena - 1) + passos
  const ano = Math.floor(indice / 24)
  const resto = indice - ano * 24
  return periodoQuinzenal(ano, Math.floor(resto / 2) + 1, ((resto % 2) + 1) as Quinzena)
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export function rotuloQuinzena(p: PeriodoQuinzenal): string {
  return `${p.quinzena}ª quinzena de ${MESES[p.mes - 1]}/${p.ano} · ${formatarDataIso(p.inicio)} a ${formatarDataIso(p.fim)}`
}

export const NOME_ACAO: Record<string, string> = {
  PREVIA_GERADA: 'Prévia gerada',
  PREVIA_ATUALIZADA: 'Prévia atualizada',
  HOMOLOGADO: 'Fechamento homologado',
  ESTORNADO: 'Fechamento estornado',
}

export const NOME_TIPO_CONTRATO: Record<string, string> = {
  CLT: 'CLT',
  DIARISTA: 'Diarista',
  PJ: 'Prestador (PJ)',
}

/** Memória de cálculo legível de uma linha do lote (regras da cliente) */
export function descreverMemoria(item: {
  tipo: 'DIARIA' | 'COMISSAO' | 'REEMBOLSO'
  memoria: Record<string, string | number | boolean>
}): string {
  const m = item.memoria
  if (item.tipo === 'DIARIA') {
    if (m.tipoContrato === 'CLT') {
      const valor = formatarCentavos(Number(m.valorDiaMesCentavos))
      return (
        `${valor} × ${m.diasUteis} dias úteis − ${valor} × ${m.ausencias} ausência` +
        `${Number(m.ausencias) === 1 ? '' : 's'} (presença ${m.presenca})`
      )
    }
    return `${formatarCentavos(Number(m.valorDiariaCentavos))} × ${m.presenca} dia${Number(m.presenca) === 1 ? '' : 's'} de presença`
  }
  if (item.tipo === 'COMISSAO') return 'Valor lançado pelo Administrador Financeiro'
  const base = `${m.codigo} · ${m.categoria} · comprovante ${String(m.comprovanteSha256).slice(0, 8)}`
  if (m.adiantamentoCodigo && typeof m.abatimentoCentavos === 'number') {
    return `${base} · bruto ${formatarCentavos(Number(m.valorBrutoCentavos))} − adiantamento ${m.adiantamentoCodigo} (${formatarCentavos(m.abatimentoCentavos)}) = ${formatarCentavos(Number(m.valorLiquidoCentavos))}`
  }
  return base
}

export function hashCurto(hash: string): string {
  return `${hash.slice(0, 8)}…${hash.slice(-4)}`
}
