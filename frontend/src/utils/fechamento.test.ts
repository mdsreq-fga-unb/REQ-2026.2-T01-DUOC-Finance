import { describe, expect, it } from 'vitest'
import {
  descreverMemoria,
  deslocarQuinzena,
  formatarCentavos,
  periodoQuinzenal,
  quinzenaParaConferencia,
  reaisParaCentavos,
} from './fechamento'

describe('valores monetários em centavos inteiros', () => {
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

describe('memória de cálculo (regras da cliente)', () => {
  it('mostra bruto, vínculo, abatimento e líquido do reembolso', () => {
    expect(descreverMemoria({ tipo: 'REEMBOLSO', memoria: { codigo: 'DES-1', categoria: 'Material', comprovanteSha256: 'abcdef0123',
      adiantamentoCodigo: 'ADI-1', valorBrutoCentavos: 35075, abatimentoCentavos: 25050, valorLiquidoCentavos: 10025 } }))
      .toContain('bruto R$ 350,75 − adiantamento ADI-1 (R$ 250,50) = R$ 100,25')
  })
  it('descreve diarista/PJ, CLT, comissão e reembolso', () => {
    expect(
      descreverMemoria({ tipo: 'DIARIA', memoria: { tipoContrato: 'DIARISTA', valorDiariaCentavos: 15000, presenca: 4 } }),
    ).toBe('R$ 150,00 × 4 dias de presença')
    expect(
      descreverMemoria({ tipo: 'DIARIA', memoria: { tipoContrato: 'PJ', valorDiariaCentavos: 30000, presenca: 1 } }),
    ).toBe('R$ 300,00 × 1 dia de presença')
    expect(
      descreverMemoria({
        tipo: 'DIARIA',
        memoria: { tipoContrato: 'CLT', valorDiaMesCentavos: 20000, diasUteis: 10, ausencias: 2, presenca: 8 },
      }),
    ).toBe('R$ 200,00 × 10 dias úteis − R$ 200,00 × 2 ausências (presença 8)')
    expect(descreverMemoria({ tipo: 'COMISSAO', memoria: {} })).toBe('Valor lançado pelo Administrador Financeiro')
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
})
