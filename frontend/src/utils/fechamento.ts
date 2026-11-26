import type { PeriodoQuinzenal, Quinzena } from '../types/fechamento'

/** RF21 — mesma régua do backend para estorno e glosa */
export const JUSTIFICATIVA_MIN_CARACTERES = 15
export const JUSTIFICATIVA_MAX_CARACTERES = 2000

/**
 * Formata centavos inteiros em reais sem passar por ponto flutuante
 * (RNF06): 2343800 → "R$ 23.438,00".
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

/** "5.2500" → "5,25%" */
export function formatarPercentual(percentual: string): string {
  const [inteiro, fracao = ''] = percentual.split('.')
  const casas = fracao.replace(/0+$/, '')
  return `${inteiro}${casas ? `,${casas}` : ''}%`
}

/** "5,25" → "5.25"; null se não for número entre 0 e 100 com até 4 casas */
export function normalizarPercentual(texto: string): string | null {
  const limpo = texto.replace('%', '').trim().replace(',', '.')
  if (!/^\d{1,3}(\.\d{1,4})?$/.test(limpo)) return null
  return Number(limpo) <= 100 ? limpo : null
}

/** "7.50" → "7,5 h" */
export function formatarHorasDecimal(horas: string | number): string {
  const n = typeof horas === 'number' ? horas : Number(horas)
  return `${n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} h`
}

/** "0.9375" → "0,9375" */
export function formatarQuantidade(quantidade: string): string {
  return quantidade.replace('.', ',')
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

/** A vigência cobre a data? (datas ISO comparáveis como texto) */
export function vigenciaCobre(v: { vigenciaInicio: string; vigenciaFim: string | null }, data: string): boolean {
  return v.vigenciaInicio <= data && (v.vigenciaFim === null || data <= v.vigenciaFim)
}

/** Categorias com valor vigente em TODAS as datas informadas (RN25) */
export function categoriasAplicaveis(
  vigencias: readonly { categoria: string; vigenciaInicio: string; vigenciaFim: string | null }[],
  datas: readonly string[],
): string[] {
  const categorias = [...new Set(vigencias.map((v) => v.categoria))]
  return categorias
    .filter((c) => datas.every((d) => vigencias.some((v) => v.categoria === c && vigenciaCobre(v, d))))
    .sort((a, b) => a.localeCompare(b))
}

export const NOME_ACAO: Record<string, string> = {
  PREVIA_GERADA: 'Prévia gerada',
  PREVIA_ATUALIZADA: 'Prévia atualizada',
  HOMOLOGADO: 'Fechamento homologado',
  ESTORNADO: 'Fechamento estornado',
}

/** Memória de cálculo legível de uma linha do lote */
export function descreverMemoria(item: {
  tipo: 'DIARIA' | 'COMISSAO' | 'REEMBOLSO'
  memoria: Record<string, string | number>
}): string {
  const m = item.memoria
  if (item.tipo === 'DIARIA') {
    return (
      `${formatarCentavos(Number(m.valorDiariaCentavos))} × ${formatarHorasDecimal(String(m.horasHomologadas))}` +
      ` ÷ ${formatarHorasDecimal(String(m.horasReferencia))} = ${formatarQuantidade(String(m.quantidadeDiarias))} diária`
    )
  }
  if (item.tipo === 'COMISSAO') {
    return (
      `${formatarPercentual(String(m.percentual))} × ${formatarCentavos(Number(m.baseDiariasCentavos))}` +
      ` (${m.diariasNaBase} diária${Number(m.diariasNaBase) === 1 ? '' : 's'})`
    )
  }
  return `${m.codigo} · ${m.categoria} · comprovante ${String(m.comprovanteSha256).slice(0, 8)}`
}

export function hashCurto(hash: string): string {
  return `${hash.slice(0, 8)}…${hash.slice(-4)}`
}
