import {
  codigoFechamento,
  hojeOperacional,
  periodoQuinzenal,
  quinzenaDaData,
  quinzenaEncerrada,
  validarPeriodo,
} from './periodo-quinzenal.util.js';

describe('periodo quinzenal', () => {
  it.each([
    [2026, 11, 1, '2026-11-01', '2026-11-15'],
    [2026, 11, 2, '2026-11-16', '2026-11-30'],
    [2026, 12, 2, '2026-12-16', '2026-12-31'],
    [2028, 2, 2, '2028-02-16', '2028-02-29'], // bissexto
    [2027, 2, 2, '2027-02-16', '2027-02-28'],
  ] as const)('%s-%s Q%s vai de %s a %s', (ano, mes, q, inicio, fim) => {
    expect(periodoQuinzenal(ano, mes, q)).toMatchObject({ inicio, fim });
  });

  it('identifica a quinzena de uma data', () => {
    expect(quinzenaDaData('2026-11-15').quinzena).toBe(1);
    expect(quinzenaDaData('2026-11-16').quinzena).toBe(2);
  });

  it('valida parâmetros recebidos da API', () => {
    expect(validarPeriodo('2026', '11', '2').inicio).toBe('2026-11-16');
    expect(() => validarPeriodo(2026, 13, 1)).toThrow(RangeError);
    expect(() => validarPeriodo(2026, 11, 3)).toThrow(RangeError);
    expect(() => validarPeriodo('x', 11, 1)).toThrow(RangeError);
  });

  it('usa o fuso de Brasília para decidir se a quinzena terminou', () => {
    const q1 = periodoQuinzenal(2026, 11, 1);
    // 15/11 às 23h em Brasília = 16/11 02h UTC: ainda é dia 15
    expect(hojeOperacional(new Date('2026-11-16T02:00:00Z'))).toBe('2026-11-15');
    expect(quinzenaEncerrada(q1, new Date('2026-11-16T02:00:00Z'))).toBe(false);
    expect(quinzenaEncerrada(q1, new Date('2026-11-16T03:00:00Z'))).toBe(true);
  });

  it('gera código legível do lote', () => {
    expect(codigoFechamento(periodoQuinzenal(2026, 11, 1), 2)).toBe('FEC-2026-11-Q1-V2');
  });
});
