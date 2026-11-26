import { describe, expect, it } from 'vitest'
import {
  categoriasAplicaveis,
  descreverMemoria,
  deslocarQuinzena,
  formatarCentavos,
  formatarPercentual,
  normalizarPercentual,
  periodoQuinzenal,
  quinzenaParaConferencia,
  reaisParaCentavos,
} from './fechamento'

describe('valores monetários (RNF06)', () => {
  it.each([
    [9838400, 'R$ 98.384,00'],
    [23438, 'R$ 234,38'],
    [5, 'R$ 0,05'],
    [0, 'R$ 0,00'],
    [-1250, '-R$ 12,50'],
  ])('formata %s centavos como %s', (centavos, texto) => {
    expect(formatarCentavos(centavos)).toBe(texto)
  })

  it.each([
    ['250', 25000],
    ['250,5', 25050],
    ['1.250,99', 125099],
    ['R$ 0,10', 10],
    ['1250,00', 125000],
  ])('converte "%s" em %s centavos', (texto, centavos) => {
    expect(reaisParaCentavos(texto)).toBe(centavos)
  })

  it.each(['', 'abc', '10,999', '1,2,3', '-5'])('recusa "%s"', (texto) => {
    expect(reaisParaCentavos(texto)).toBeNull()
  })

  it('soma de 0,10 três vezes sem erro de ponto flutuante', () => {
    const total = [reaisParaCentavos('0,10'), reaisParaCentavos('0,10'), reaisParaCentavos('0,10')].reduce(
      (s, v) => (s ?? 0) + (v ?? 0),
      0,
    )
    expect(formatarCentavos(total ?? 0)).toBe('R$ 0,30')
  })
})

describe('percentual de comissão', () => {
  it('formata e normaliza', () => {
    expect(formatarPercentual('5.2500')).toBe('5,25%')
    expect(formatarPercentual('0.0000')).toBe('0%')
    expect(normalizarPercentual('5,25')).toBe('5.25')
    expect(normalizarPercentual('100')).toBe('100')
    expect(normalizarPercentual('100,01')).toBeNull()
    expect(normalizarPercentual('1,23456')).toBeNull()
  })
})

describe('memória de cálculo', () => {
  it('descreve diária, comissão e reembolso', () => {
    expect(
      descreverMemoria({
        tipo: 'DIARIA',
        memoria: { valorDiariaCentavos: 25000, horasHomologadas: '7.50', horasReferencia: '8.00', quantidadeDiarias: '0.9375' },
      }),
    ).toBe('R$ 250,00 × 7,5 h ÷ 8 h = 0,9375 diária')
    expect(
      descreverMemoria({ tipo: 'COMISSAO', memoria: { percentual: '5.0000', baseDiariasCentavos: 60938, diariasNaBase: 3 } }),
    ).toBe('5% × R$ 609,38 (3 diárias)')
    expect(
      descreverMemoria({ tipo: 'REEMBOLSO', memoria: { codigo: 'DES-1', categoria: 'Combustível', comprovanteSha256: 'abcdef0123' } }),
    ).toBe('DES-1 · Combustível · comprovante abcdef01')
  })
})

describe('quinzenas', () => {
  it('sugere a última quinzena encerrada', () => {
    expect(quinzenaParaConferencia(new Date('2026-11-25T12:00:00Z'))).toMatchObject({ mes: 11, quinzena: 1 })
    expect(quinzenaParaConferencia(new Date('2026-11-10T12:00:00Z'))).toMatchObject({ mes: 10, quinzena: 2 })
    expect(quinzenaParaConferencia(new Date('2026-01-05T12:00:00Z'))).toMatchObject({ ano: 2025, mes: 12, quinzena: 2 })
  })

  it('navega entre quinzenas atravessando o ano', () => {
    const dez2 = periodoQuinzenal(2026, 12, 2)
    expect(deslocarQuinzena(dez2, 1)).toMatchObject({ ano: 2027, mes: 1, quinzena: 1 })
    expect(deslocarQuinzena(periodoQuinzenal(2027, 1, 1), -1)).toMatchObject({ ano: 2026, mes: 12, quinzena: 2, fim: '2026-12-31' })
  })

  it('lista só categorias vigentes em todas as datas selecionadas (RN25)', () => {
    const vigencias = [
      { categoria: 'Técnico', vigenciaInicio: '2026-01-01', vigenciaFim: '2026-11-04' },
      { categoria: 'Técnico', vigenciaInicio: '2026-11-05', vigenciaFim: null },
      { categoria: 'Auxiliar', vigenciaInicio: '2026-11-10', vigenciaFim: null },
    ]
    expect(categoriasAplicaveis(vigencias, ['2026-11-03', '2026-11-12'])).toEqual(['Técnico'])
    expect(categoriasAplicaveis(vigencias, ['2026-11-12'])).toEqual(['Auxiliar', 'Técnico'])
  })
})
