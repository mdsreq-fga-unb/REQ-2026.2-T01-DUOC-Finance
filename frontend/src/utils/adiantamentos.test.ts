import { describe, expect, it } from 'vitest'
import { valorEmCentavos } from './adiantamentos'

describe('valorEmCentavos', () => {
  it.each([['0,01', 1], ['12.34', 1234], ['15', 1500], ['0,10', 10], ['21474836,47', 2147483647]])('converte %s', (entrada, esperado) => {
    expect(valorEmCentavos(entrada)).toBe(esperado)
  })
  it.each(['', '0', '-1', '1.001', '1e3', '21474836,48', '1.000,00'])('rejeita %s', entrada => {
    expect(valorEmCentavos(entrada)).toBeNull()
  })
})
