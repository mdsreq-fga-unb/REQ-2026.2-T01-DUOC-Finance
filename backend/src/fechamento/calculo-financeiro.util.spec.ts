import {
  calcularComissao,
  calcularHashItens,
  calcularValorDiaria,
  consolidarFechamento,
  decimalParaInteiro,
  dividirArredondandoBancario,
  formatarCentavos,
  inteiroParaDecimal,
  validarPercentual,
  type DiariaParaConsolidar,
  type ReembolsoParaConsolidar,
} from './calculo-financeiro.util.js';

describe('aritmética inteira (RNF06)', () => {
  it('converte decimais exatos sem ponto flutuante', () => {
    expect(decimalParaInteiro('7.5', 2)).toBe(750n);
    expect(decimalParaInteiro(8, 2)).toBe(800n);
    expect(decimalParaInteiro('0.10', 2)).toBe(10n);
    expect(decimalParaInteiro({ toString: () => '12.3456' }, 4)).toBe(123456n);
    expect(inteiroParaDecimal(750n, 2)).toBe('7.50');
    expect(inteiroParaDecimal(5n, 4)).toBe('0.0005');
  });

  it('recusa valores com casas além da precisão em vez de arredondar escondido', () => {
    expect(() => decimalParaInteiro('7.505', 2)).toThrow(RangeError);
    expect(() => decimalParaInteiro('abc', 2)).toThrow(RangeError);
    expect(() => decimalParaInteiro('1e3', 2)).toThrow(RangeError);
  });

  it.each([
    [125n, 10n, 12n], // 12,5 → par (12)
    [135n, 10n, 14n], // 13,5 → par (14)
    [126n, 10n, 13n],
    [124n, 10n, 12n],
    [-125n, 10n, -12n],
    [0n, 7n, 0n],
  ])('arredonda %s ÷ %s pelo padrão bancário = %s', (n, d, esperado) => {
    expect(dividirArredondandoBancario(n, d)).toBe(esperado);
  });

  it('formata centavos em reais', () => {
    expect(formatarCentavos(9838400)).toBe('R$ 98.384,00');
    expect(formatarCentavos(5)).toBe('R$ 0,05');
  });
});

/**
 * Casos no formato da planilha de diárias da DUOC:
 * valor da diária integral × horas homologadas ÷ jornada de referência.
 */
describe('calcularValorDiaria (RN25 / RN31)', () => {
  it.each([
    // [descrição, valorDiária, horas, referência, valorEsperado, quantidade]
    ['jornada integral', 25000, '8', '8', 25000, '1.0000'],
    ['7h30 de 8h (empate ímpar sobe)', 25000, '7.5', '8', 23438, '0.9375'],
    ['meia jornada com centavo ímpar (empate fica no par)', 25001, '4', '8', 12500, '0.5000'],
    ['referência fracionada 8h48', 18000, '9', '8.8', 18409, '1.0227'],
    ['dízima: R$ 333,33 por 6h15', 33333, '6.25', '8', 26041, '0.7812'],
    ['quarto de hora com empate', 10000, '0.25', '8', 312, '0.0312'],
    ['hora extra acima da referência', 20000, '12', '8', 30000, '1.5000'],
    ['zero hora', 25000, '0', '8', 0, '0.0000'],
  ])('%s', (_d, valorDiariaCentavos, horas, referencia, valor, quantidade) => {
    expect(
      calcularValorDiaria({
        valorDiariaCentavos: valorDiariaCentavos as number,
        horasHomologadas: horas as string,
        horasReferencia: referencia as string,
      }),
    ).toEqual({ valorCentavos: valor, quantidadeDiarias: quantidade });
  });

  it('aceita o Decimal do Prisma e número com 2 casas', () => {
    const decimal = { toString: () => '7.50' };
    expect(
      calcularValorDiaria({ valorDiariaCentavos: 25000, horasHomologadas: decimal, horasReferencia: 8 })
        .valorCentavos,
    ).toBe(23438);
  });

  it('recusa entradas inválidas', () => {
    const base = { valorDiariaCentavos: 25000, horasHomologadas: '8', horasReferencia: '8' };
    expect(() => calcularValorDiaria({ ...base, valorDiariaCentavos: 0 })).toThrow(RangeError);
    expect(() => calcularValorDiaria({ ...base, valorDiariaCentavos: 100.5 })).toThrow(RangeError);
    expect(() => calcularValorDiaria({ ...base, horasReferencia: '0' })).toThrow(RangeError);
    expect(() => calcularValorDiaria({ ...base, horasHomologadas: '-1' })).toThrow(RangeError);
  });
});

describe('calcularComissao (RN31)', () => {
  it.each([
    [25000, '5', 1250],
    [23438, '2.5', 586], // 585,95
    [12345, '3.3333', 411], // 411,495885
    [10050, '5', 502], // 502,5 → par
    [10150, '5', 508], // 507,5 → par
    [60938, '5', 3047], // 3.046,90
    [99999, '0', 0],
    [99999, '100', 99999],
  ])('base %s × %s%% = %s centavos', (base, percentual, esperado) => {
    expect(calcularComissao(base, percentual)).toBe(esperado);
  });

  it('valida percentual entre 0 e 100 com até 4 casas', () => {
    expect(validarPercentual('5.25')).toBe('5.2500');
    expect(() => validarPercentual('100.0001')).toThrow(RangeError);
    expect(() => validarPercentual('-1')).toThrow(RangeError);
    expect(() => validarPercentual('1.23456')).toThrow(RangeError);
  });
});

function diaria(sobrescritas: Partial<DiariaParaConsolidar>): DiariaParaConsolidar {
  return {
    diariaId: 'd',
    rvtId: 'rvt',
    colaboradorId: 'colab-a',
    contratoId: 'ctr-x',
    contratoCodigo: 'OBR-X',
    percentualComissao: '5',
    dataJornada: '2026-11-03',
    categoria: 'Técnico',
    horasHomologadas: '8',
    horasReferencia: '8',
    valorDiariaCentavos: 25000,
    valorCentavos: 25000,
    ...sobrescritas,
  };
}

/** Quinzena de referência: 2 colaboradores, 2 contratos, 1 reembolso aprovado */
const DIARIAS: DiariaParaConsolidar[] = [
  diaria({ rvtId: 'rvt-1', dataJornada: '2026-11-03' }),
  diaria({ rvtId: 'rvt-2', dataJornada: '2026-11-04', horasHomologadas: '7.5', valorCentavos: 23438 }),
  diaria({ rvtId: 'rvt-3', dataJornada: '2026-11-05', horasHomologadas: '4', valorCentavos: 12500 }),
  diaria({
    rvtId: 'rvt-4',
    colaboradorId: 'colab-b',
    contratoId: 'ctr-y',
    contratoCodigo: 'OBR-Y',
    percentualComissao: '0',
    horasHomologadas: '9',
    horasReferencia: '8.8',
    valorDiariaCentavos: 18000,
    valorCentavos: 18409,
  }),
];

const REEMBOLSOS: ReembolsoParaConsolidar[] = [
  {
    reembolsoId: 'reb-1',
    codigo: 'DES-1',
    solicitante: 'colab-b@duoc.com.br',
    contratoId: 'ctr-y',
    contratoCodigo: 'OBR-Y',
    dataDespesa: '2026-11-06',
    categoria: 'Combustível',
    valorAprovadoCentavos: 15990,
    comprovanteHashSha256: 'a'.repeat(64),
  },
  {
    reembolsoId: 'reb-2',
    codigo: 'DES-2',
    solicitante: 'colab-b@duoc.com.br',
    contratoId: 'ctr-y',
    contratoCodigo: 'OBR-Y',
    dataDespesa: '2026-11-07',
    categoria: 'Hospedagem',
    valorAprovadoCentavos: null,
    comprovanteHashSha256: 'b'.repeat(64),
  },
];

describe('consolidarFechamento (RF05)', () => {
  it('fecha os totais da quinzena de referência ao centavo', () => {
    const { totais, itens, divergencias } = consolidarFechamento(DIARIAS, REEMBOLSOS);

    expect(divergencias).toEqual([]);
    expect(totais).toEqual({
      diariasCentavos: 79347, // 250,00 + 234,38 + 125,00 + 184,09
      comissoesCentavos: 3047, // 5% sobre 609,38
      reembolsosCentavos: 15990,
      geralCentavos: 98384,
    });
    expect(itens.map((i) => i.tipo)).toEqual([
      'DIARIA',
      'DIARIA',
      'DIARIA',
      'DIARIA',
      'COMISSAO',
      'REEMBOLSO',
    ]);
  });

  it('expõe a memória de cálculo de cada linha', () => {
    const { itens } = consolidarFechamento(DIARIAS, []);
    const meiaJornada = itens.find((i) => i.rvtId === 'rvt-2');
    expect(meiaJornada?.memoria).toMatchObject({
      horasHomologadas: '7.50',
      horasReferencia: '8.00',
      valorDiariaCentavos: 25000,
      quantidadeDiarias: '0.9375',
    });
    const comissao = itens.find((i) => i.tipo === 'COMISSAO');
    expect(comissao).toMatchObject({
      beneficiario: 'colab-a',
      contratoCodigo: 'OBR-X',
      valorCentavos: 3047,
      memoria: { baseDiariasCentavos: 60938, percentual: '5.0000', diariasNaBase: 3 },
    });
  });

  it('ignora reembolso sem valor aprovado ou sem comprovante (RN08)', () => {
    const { itens } = consolidarFechamento([], [
      ...REEMBOLSOS,
      { ...REEMBOLSOS[0], reembolsoId: 'reb-3', comprovanteHashSha256: null },
    ]);
    expect(itens.map((i) => i.reembolsoId)).toEqual(['reb-1']);
  });

  it('aponta divergência entre o valor gravado e o recálculo', () => {
    const { divergencias } = consolidarFechamento(
      [diaria({ rvtId: 'rvt-9', horasHomologadas: '7.5', valorCentavos: 23437 })],
      [],
    );
    expect(divergencias).toHaveLength(1);
    expect(divergencias[0]).toContain('rvt-9');
  });

  it('gera o mesmo hash independentemente da ordem de leitura', () => {
    const a = consolidarFechamento(DIARIAS, REEMBOLSOS);
    const b = consolidarFechamento([...DIARIAS].reverse(), [...REEMBOLSOS].reverse());
    expect(a.hashItens).toMatch(/^[0-9a-f]{64}$/);
    expect(b.hashItens).toBe(a.hashItens);
    expect(calcularHashItens(a.itens)).toBe(a.hashItens);
  });

  it('muda o hash quando qualquer valor muda', () => {
    const a = consolidarFechamento(DIARIAS, REEMBOLSOS);
    const b = consolidarFechamento(DIARIAS, [{ ...REEMBOLSOS[0], valorAprovadoCentavos: 15991 }]);
    expect(b.hashItens).not.toBe(a.hashItens);
  });

  it('retorna lote vazio zerado', () => {
    expect(consolidarFechamento([], []).totais.geralCentavos).toBe(0);
  });
});
