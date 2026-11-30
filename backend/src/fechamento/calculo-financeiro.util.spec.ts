import {
  calcularDiariaColaborador,
  calcularHashItens,
  consolidarFechamento,
  contarDiasUteis,
  ehDiaUtil,
  formatarCentavos,
  somarCentavos,
  type ColaboradorParaConsolidar,
  type ReembolsoParaConsolidar,
} from './calculo-financeiro.util.js';

describe('contarDiasUteis', () => {
  it('conta segunda a sexta da quinzena, sem feriados', () => {
    // 01/11/2026 é domingo: dias úteis 2–6 e 9–13
    expect(contarDiasUteis('2026-11-01', '2026-11-15')).toBe(10);
    // 16 a 30/11/2026: 16–20, 23–27 e 30
    expect(contarDiasUteis('2026-11-16', '2026-11-30')).toBe(11);
  });

  it('identifica fim de semana', () => {
    expect(ehDiaUtil('2026-11-06')).toBe(true); // sexta
    expect(ehDiaUtil('2026-11-07')).toBe(false); // sábado
    expect(ehDiaUtil('2026-11-08')).toBe(false); // domingo
  });
});

describe('calcularDiariaColaborador — regras da cliente', () => {
  it('diarista: valor_diaria × presença', () => {
    const r = calcularDiariaColaborador({
      tipoContrato: 'DIARISTA',
      valorDiariaCentavos: 15_000,
      valorDiaMesCentavos: 99_999,
      presenca: 4,
      diasUteis: 10,
    });
    expect(r.valorCentavos).toBe(60_000);
    expect(r.memoria).toMatchObject({ formula: 'valor_diaria × presença', valorDiariaCentavos: 15_000, presenca: 4 });
  });

  it('PJ usa a mesma fórmula do diarista', () => {
    const r = calcularDiariaColaborador({
      tipoContrato: 'PJ',
      valorDiariaCentavos: 30_000,
      valorDiaMesCentavos: 0,
      presenca: 7,
      diasUteis: 10,
    });
    expect(r.valorCentavos).toBe(210_000);
  });

  it('CLT: valor_dia_mes × dias úteis − valor_dia_mes × ausências', () => {
    const r = calcularDiariaColaborador({
      tipoContrato: 'CLT',
      valorDiariaCentavos: 99_999,
      valorDiaMesCentavos: 20_000,
      presenca: 8,
      diasUteis: 10,
    });
    // 20.000 × 10 − 20.000 × 2
    expect(r.valorCentavos).toBe(160_000);
    expect(r.memoria).toMatchObject({ diasUteis: 10, presenca: 8, ausencias: 2 });
  });

  it('CLT sem ausências recebe a quinzena cheia e presença acima dos úteis não gera ausência negativa', () => {
    const base = { tipoContrato: 'CLT' as const, valorDiariaCentavos: 0, valorDiaMesCentavos: 20_000, diasUteis: 10 };
    expect(calcularDiariaColaborador({ ...base, presenca: 10 }).valorCentavos).toBe(200_000);
    const r = calcularDiariaColaborador({ ...base, presenca: 12 });
    expect(r.valorCentavos).toBe(200_000);
    expect(r.memoria.ausencias).toBe(0);
  });

  it('nunca gera fração de centavo (não há arredondamento)', () => {
    const r = calcularDiariaColaborador({
      tipoContrato: 'DIARISTA',
      valorDiariaCentavos: 12_345,
      valorDiaMesCentavos: 0,
      presenca: 3,
      diasUteis: 10,
    });
    expect(r.valorCentavos).toBe(37_035);
    expect(Number.isInteger(r.valorCentavos)).toBe(true);
  });

  it('recusa entradas fracionadas ou negativas', () => {
    const base = { tipoContrato: 'DIARISTA' as const, valorDiaMesCentavos: 0, diasUteis: 10 };
    expect(() => calcularDiariaColaborador({ ...base, valorDiariaCentavos: 100.5, presenca: 1 })).toThrow(RangeError);
    expect(() => calcularDiariaColaborador({ ...base, valorDiariaCentavos: 100, presenca: -1 })).toThrow(RangeError);
    expect(() => calcularDiariaColaborador({ ...base, valorDiariaCentavos: 100, presenca: 1.5 })).toThrow(RangeError);
  });
});

describe('formatação e soma', () => {
  it('formata centavos em reais', () => {
    expect(formatarCentavos(123_456_789)).toBe('R$ 1.234.567,89');
    expect(formatarCentavos(5)).toBe('R$ 0,05');
    expect(formatarCentavos(-25_000)).toBe('-R$ 250,00');
  });

  it('soma sem perder exatidão', () => {
    expect(somarCentavos([1, 2, 3])).toBe(6);
    expect(() => somarCentavos([Number.MAX_SAFE_INTEGER, 1])).toThrow(RangeError);
  });
});

const CARLINHOS: ColaboradorParaConsolidar = {
  colaboradorId: 'colab-carlinhos',
  nome: 'Carlinhos',
  cargo: 'Pedreiro (Operacional)',
  tipoContrato: 'DIARISTA',
  valorDiariaCentavos: 15_000,
  valorDiaMesCentavos: 0,
  presenca: 4,
  presencaConfirmada: true,
};

const ANA: ColaboradorParaConsolidar = {
  colaboradorId: 'colab-ana',
  nome: 'Ana',
  cargo: 'Técnica (Operacional)',
  tipoContrato: 'CLT',
  valorDiariaCentavos: 0,
  valorDiaMesCentavos: 20_000,
  presenca: 8,
  presencaConfirmada: true,
};

const REEMBOLSO: ReembolsoParaConsolidar = {
  reembolsoId: 'rb-1',
  codigo: 'DES-0001',
  solicitante: 'carlinhos@duoc.com.br',
  contratoId: 'ctr-x',
  contratoCodigo: 'OBR-X',
  dataDespesa: '2026-11-04',
  categoria: 'Material',
  valorAprovadoCentavos: 15_990,
  comprovanteHashSha256: 'c'.repeat(64),
};

describe('CAR-04 — abatimentos no fechamento', () => {
  const vinculado = { ...REEMBOLSO, valorAprovadoCentavos: 35_075,
    adiantamento: { id: 'adi-1', codigo: 'ADI-1', abatimentoCentavos: 25_050 } };
  it('deduz somente a parcela vinculada do reembolso, não das diárias ou comissões', () => {
    const lote = consolidarFechamento([CARLINHOS], [{ colaboradorId: 'colab-carlinhos', nome: 'Carlinhos', valorCentavos: 25_000 }], [vinculado], 10);
    expect(lote.totais).toEqual({ diariasCentavos: 60_000, comissoesCentavos: 25_000, reembolsosCentavos: 10_025, geralCentavos: 95_025 });
    expect(lote.itens.find(i => i.tipo === 'REEMBOLSO')).toMatchObject({ valorCentavos: 10_025,
      memoria: { valorBrutoCentavos: 35_075, abatimentoCentavos: 25_050, valorLiquidoCentavos: 10_025, adiantamentoCodigo: 'ADI-1' } });
  });
  it('preserva item e comprovante mesmo quando todo o reembolso foi custeado pelo adiantamento', () => {
    const lote = consolidarFechamento([], [], [{ ...vinculado, valorAprovadoCentavos: 25_050 }], 10);
    expect(lote.itens).toHaveLength(1);
    expect(lote.itens[0]).toMatchObject({ valorCentavos: 0, reembolsoId: 'rb-1' });
    expect(lote.totais.geralCentavos).toBe(0);
  });
  it('não aceita abatimento maior que a despesa', () => {
    expect(() => consolidarFechamento([], [], [{ ...vinculado, valorAprovadoCentavos: 1 }], 10)).toThrow(RangeError);
  });
  it('não conta a mesma despesa duas vezes', () => {
    expect(() => consolidarFechamento([], [], [vinculado, vinculado], 10)).toThrow(/duplicado/);
  });
  it('invalida o hash de uma prévia anterior ao vínculo', () => {
    expect(consolidarFechamento([], [], [vinculado], 10).hashItens).not.toBe(
      consolidarFechamento([], [], [{ ...vinculado, adiantamento: undefined }], 10).hashItens);
  });
});

describe('consolidarFechamento (RF05)', () => {
  it('monta diárias por colaborador, comissões lançadas e reembolsos, com totais exatos', () => {
    const c = consolidarFechamento(
      [CARLINHOS, ANA],
      [
        { colaboradorId: 'colab-marquinho', nome: 'Marquinho', valorCentavos: 50_000 },
        { colaboradorId: 'colab-carlinhos', nome: 'Carlinhos', valorCentavos: 25_000 },
      ],
      [REEMBOLSO],
      10,
    );

    expect(c.itens.map((i) => [i.tipo, i.beneficiario, i.valorCentavos])).toEqual([
      ['DIARIA', 'Ana', 160_000],
      ['DIARIA', 'Carlinhos', 60_000],
      ['COMISSAO', 'Carlinhos', 25_000],
      ['COMISSAO', 'Marquinho', 50_000],
      ['REEMBOLSO', 'carlinhos@duoc.com.br', 15_990],
    ]);
    expect(c.totais).toEqual({
      diariasCentavos: 220_000,
      comissoesCentavos: 75_000,
      reembolsosCentavos: 15_990,
      geralCentavos: 310_990,
    });
  });

  it('congela na memória os valores do cargo usados', () => {
    const [item] = consolidarFechamento([CARLINHOS], [], [], 10).itens;
    expect(item.memoria).toMatchObject({
      tipoContrato: 'DIARISTA',
      valorDiariaCentavos: 15_000,
      presenca: 4,
      cargo: 'Pedreiro (Operacional)',
      presencaConfirmada: true,
    });
    expect(item.colaboradorId).toBe('colab-carlinhos');
  });

  it('omite presença zero, comissão zero e reembolso sem comprovante (RN08)', () => {
    const c = consolidarFechamento(
      [{ ...CARLINHOS, presenca: 0 }],
      [{ colaboradorId: 'colab-x', nome: 'X', valorCentavos: 0 }],
      [{ ...REEMBOLSO, comprovanteHashSha256: null }, { ...REEMBOLSO, reembolsoId: 'rb-2', valorAprovadoCentavos: null }],
      10,
    );
    expect(c.itens).toEqual([]);
    expect(c.totais.geralCentavos).toBe(0);
  });

  it('gera o mesmo hash independentemente da ordem de entrada', () => {
    const a = consolidarFechamento([CARLINHOS, ANA], [], [REEMBOLSO], 10);
    const b = consolidarFechamento([ANA, CARLINHOS], [], [REEMBOLSO], 10);
    expect(a.hashItens).toBe(b.hashItens);
    expect(a.hashItens).toBe(calcularHashItens(a.itens));
  });

  it('muda o hash quando a presença, o valor do cargo ou a comissão mudam', () => {
    const base = consolidarFechamento([CARLINHOS], [], [], 10).hashItens;
    expect(consolidarFechamento([{ ...CARLINHOS, presenca: 5 }], [], [], 10).hashItens).not.toBe(base);
    expect(consolidarFechamento([{ ...CARLINHOS, valorDiariaCentavos: 16_000 }], [], [], 10).hashItens).not.toBe(base);
    expect(
      consolidarFechamento([CARLINHOS], [{ colaboradorId: 'colab-carlinhos', nome: 'Carlinhos', valorCentavos: 1 }], [], 10)
        .hashItens,
    ).not.toBe(base);
  });
});
