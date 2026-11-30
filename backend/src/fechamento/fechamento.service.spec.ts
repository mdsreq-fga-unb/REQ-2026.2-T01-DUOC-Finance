import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';
import { consolidarFechamento } from './calculo-financeiro.util.js';
import { FechamentoService, resumirPorBeneficiario } from './fechamento.service.js';
import { periodoQuinzenal } from './periodo-quinzenal.util.js';

const Q1_NOV = periodoQuinzenal(2026, 11, 1); // 10 dias úteis
const DEPOIS_DA_Q1 = new Date('2026-11-20T15:00:00Z');
const DURANTE_A_Q1 = new Date('2026-11-10T15:00:00Z');

const PEDREIRO = { id: 'cargo-pedreiro', funcao: 'Pedreiro', setor: 'Operacional', valorDiariaCentavos: 15_000, valorDiaMesCentavos: 0 };
const CHEFE = { id: 'cargo-chefe', funcao: 'Chefe de obra', setor: 'Operacional', valorDiariaCentavos: 0, valorDiaMesCentavos: 30_000 };

const CARLINHOS = { id: 'colab-carlinhos', nome: 'Carlinhos', tipoContrato: 'DIARISTA', status: 'ATIVO', cargo: PEDREIRO };
const MARQUINHO = { id: 'colab-marquinho', nome: 'Marquinho', tipoContrato: 'CLT', status: 'ATIVO', cargo: CHEFE };

const dia = (d: string) => new Date(`${d}T00:00:00Z`);

/** Carlinhos apontou 03, 04, 05 e 07/11 (4 dias) e teve a presença confirmada */
function rvtsDoCarlinhos() {
  return ['2026-11-03', '2026-11-04', '2026-11-05', '2026-11-07'].map((d) => ({
    colaboradorId: CARLINHOS.id,
    dataJornada: dia(d),
  }));
}

function presencaDoCarlinhos(sobrescritas: Record<string, unknown> = {}) {
  return {
    colaboradorId: CARLINHOS.id,
    dias: 4,
    diasSugeridos: 4,
    justificativa: null,
    confirmadoPor: { email: 'financeiro@duoc.com.br' },
    confirmadoEm: new Date('2026-11-16T10:00:00Z'),
    ...sobrescritas,
  };
}

const COMISSAO_MARQUINHO = {
  colaboradorId: MARQUINHO.id,
  valorCentavos: 50_000,
  lancadoPor: { email: 'financeiro@duoc.com.br' },
  lancadoEm: new Date('2026-11-16T11:00:00Z'),
};

const HASH_ESPERADO = consolidarFechamento(
  [
    {
      colaboradorId: CARLINHOS.id,
      nome: 'Carlinhos',
      cargo: 'Pedreiro (Operacional)',
      tipoContrato: 'DIARISTA',
      valorDiariaCentavos: 15_000,
      valorDiaMesCentavos: 0,
      presenca: 4,
      presencaConfirmada: true,
    },
  ],
  [
    { colaboradorId: CARLINHOS.id, nome: 'Carlinhos', valorCentavos: 0 },
    { colaboradorId: MARQUINHO.id, nome: 'Marquinho', valorCentavos: 50_000 },
  ],
  [],
  10,
).hashItens;

function loteDoBanco(sobrescritas: Record<string, unknown> = {}) {
  return {
    id: 'fec-1',
    codigo: 'FEC-2026-11-Q1-V1',
    ano: 2026,
    mes: 11,
    quinzena: 1,
    versao: 1,
    periodoInicio: dia('2026-11-01'),
    periodoFim: dia('2026-11-15'),
    status: 'PREVIA',
    totalDiariasCentavos: 60_000,
    totalComissoesCentavos: 50_000,
    totalReembolsosCentavos: 0,
    totalGeralCentavos: 110_000,
    hashItens: HASH_ESPERADO,
    geradoPor: { email: 'financeiro@duoc.com.br' },
    geradoEm: new Date('2026-11-16T12:00:00Z'),
    homologadoPor: null,
    homologadoEm: null,
    estornadoPor: null,
    estornadoEm: null,
    justificativaEstorno: null,
    itens: [],
    ...sobrescritas,
  };
}

function criarMocks() {
  const prisma = {
    fechamentoFinanceiro: {
      findFirst: vi.fn().mockResolvedValue(null),
      findUnique: vi.fn().mockResolvedValue(loteDoBanco()),
      findMany: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockResolvedValue({ id: 'fec-1' }),
      update: vi.fn(),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      aggregate: vi.fn().mockResolvedValue({ _max: { versao: null } }),
    },
    fechamentoItem: { deleteMany: vi.fn() },
    rvt: {
      findMany: vi.fn().mockResolvedValue(rvtsDoCarlinhos()),
      count: vi.fn().mockResolvedValue(0),
    },
    presencaQuinzenal: { findMany: vi.fn().mockResolvedValue([presencaDoCarlinhos()]) },
    comissaoQuinzenal: {
      findMany: vi.fn().mockResolvedValue([COMISSAO_MARQUINHO]),
      findUnique: vi.fn().mockResolvedValue(null),
      upsert: vi.fn(),
    },
    colaborador: {
      // 1ª chamada: quem apontou/tem lançamento; 2ª: ativos (elegíveis à comissão)
      findMany: vi.fn().mockResolvedValue([CARLINHOS, MARQUINHO]),
      findUnique: vi.fn().mockResolvedValue({ id: MARQUINHO.id }),
    },
    solicitacaoReembolso: {
      findMany: vi.fn().mockResolvedValue([]),
      count: vi.fn().mockResolvedValue(0),
    },
    eventoFinanceiro: { create: vi.fn(), findMany: vi.fn().mockResolvedValue([]) },
    $transaction: vi.fn(),
  };
  prisma.$transaction.mockImplementation((operacao: (tx: unknown) => unknown) => operacao(prisma));
  const service = new FechamentoService(prisma as unknown as PrismaService);
  return { prisma, service };
}

describe('FechamentoService.gerarPrevia (RF05)', () => {
  it('cria a versão 1 com diária pela presença, comissão lançada, totais, hash e trilha', async () => {
    const { prisma, service } = criarMocks();

    await service.gerarPrevia('admin-1', Q1_NOV);

    const { data } = prisma.fechamentoFinanceiro.create.mock.calls[0][0];
    expect(data).toMatchObject({
      codigo: 'FEC-2026-11-Q1-V1',
      versao: 1,
      status: 'PREVIA',
      totalDiariasCentavos: 60_000, // R$ 150,00 × 4 dias
      totalComissoesCentavos: 50_000, // valor livre do Marquinho
      totalReembolsosCentavos: 0,
      totalGeralCentavos: 110_000,
      hashItens: HASH_ESPERADO,
      geradoPorId: 'admin-1',
    });
    const itens = data.itens.createMany.data;
    expect(itens.map((i: { tipo: string; beneficiario: string }) => [i.tipo, i.beneficiario])).toEqual([
      ['DIARIA', 'Carlinhos'],
      ['COMISSAO', 'Marquinho'],
    ]);
    expect(itens[0]).toMatchObject({
      colaboradorId: CARLINHOS.id,
      contratoId: null,
      memoria: expect.objectContaining({ valorDiariaCentavos: 15_000, presenca: 4 }),
    });
    expect(prisma.eventoFinanceiro.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ entidade: 'FECHAMENTO', acao: 'PREVIA_GERADA', autorUsuarioId: 'admin-1' }),
    });
  });

  it('considera apenas RVTs homologados (RN05) e reembolsos aprovados', async () => {
    const { prisma, service } = criarMocks();
    await service.gerarPrevia('admin-1', Q1_NOV);
    expect(prisma.rvt.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ status: 'HOMOLOGADO' }) }),
    );
    expect(prisma.solicitacaoReembolso.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ status: 'APROVADO' }) }),
    );
  });

  it('persiste valor líquido e vínculo de adiantamento na prévia CAR-04', async () => {
    const { prisma, service } = criarMocks();
    prisma.solicitacaoReembolso.findMany.mockResolvedValue([{
      id: 'rb-1', codigo: 'DES-1', solicitante: { email: 'tecnico@duoc.com.br' },
      contratoId: 'ctr-1', contrato: { codigo: 'OBR-1' }, dataDespesa: dia('2026-11-04'),
      categoria: 'Material', valorAprovadoCentavos: 35_075, comprovanteHashSha256: 'a'.repeat(64),
      adiantamento: { id: 'adi-1', codigo: 'ADI-1' }, abatimentoCentavos: 25_050,
    }]);
    await service.gerarPrevia('admin-1', Q1_NOV);
    const { data } = prisma.fechamentoFinanceiro.create.mock.calls[0][0];
    expect(data.totalReembolsosCentavos).toBe(10_025);
    expect(data.totalGeralCentavos).toBe(120_025);
    expect(data.itens.createMany.data).toContainEqual(expect.objectContaining({ tipo: 'REEMBOLSO',
      reembolsoId: 'rb-1', valorCentavos: 10_025, memoria: expect.objectContaining({ adiantamentoId: 'adi-1', abatimentoCentavos: 25_050 }) }));
    await expect(service.homologar('admin-1', 'fec-1', { hashItens: HASH_ESPERADO }, DEPOIS_DA_Q1)).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.fechamentoFinanceiro.updateMany).not.toHaveBeenCalled();
  });

  it('usa a presença sugerida pelos RVTs enquanto não há confirmação', async () => {
    const { prisma, service } = criarMocks();
    prisma.presencaQuinzenal.findMany.mockResolvedValue([]);
    await service.gerarPrevia('admin-1', Q1_NOV);
    const [diaria] = prisma.fechamentoFinanceiro.create.mock.calls[0][0].data.itens.createMany.data;
    expect(diaria.valorCentavos).toBe(60_000);
    expect(diaria.memoria).toMatchObject({ presenca: 4, presencaConfirmada: false });
  });

  it('usa a presença corrigida pelo financeiro', async () => {
    const { prisma, service } = criarMocks();
    prisma.presencaQuinzenal.findMany.mockResolvedValue([
      presencaDoCarlinhos({ dias: 3, justificativa: 'Sábado 07/11 não foi jornada.' }),
    ]);
    await service.gerarPrevia('admin-1', Q1_NOV);
    expect(prisma.fechamentoFinanceiro.create.mock.calls[0][0].data.totalDiariasCentavos).toBe(45_000);
  });

  it('CLT: conta só os dias úteis com RVT e desconta as ausências', async () => {
    const { prisma, service } = criarMocks();
    // Marquinho (CLT, R$ 300/dia) apontou 02 a 06/11 e no sábado 07/11
    prisma.rvt.findMany.mockResolvedValue(
      ['2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06', '2026-11-07'].map((d) => ({
        colaboradorId: MARQUINHO.id,
        dataJornada: dia(d),
      })),
    );
    prisma.presencaQuinzenal.findMany.mockResolvedValue([]);
    prisma.comissaoQuinzenal.findMany.mockResolvedValue([]);
    await service.gerarPrevia('admin-1', Q1_NOV);
    const [diaria] = prisma.fechamentoFinanceiro.create.mock.calls[0][0].data.itens.createMany.data;
    // 30.000 × 10 − 30.000 × (10 − 5)
    expect(diaria.valorCentavos).toBe(150_000);
    expect(diaria.memoria).toMatchObject({ tipoContrato: 'CLT', diasUteis: 10, presenca: 5, ausencias: 5 });
  });

  it('numera nova versão depois de um estorno', async () => {
    const { prisma, service } = criarMocks();
    prisma.fechamentoFinanceiro.aggregate.mockResolvedValue({ _max: { versao: 2 } });
    await service.gerarPrevia('admin-1', Q1_NOV);
    expect(prisma.fechamentoFinanceiro.create.mock.calls[0][0].data).toMatchObject({
      versao: 3,
      codigo: 'FEC-2026-11-Q1-V3',
    });
  });

  it('atualiza a prévia existente substituindo os itens', async () => {
    const { prisma, service } = criarMocks();
    prisma.fechamentoFinanceiro.findFirst.mockResolvedValue({
      id: 'fec-1',
      codigo: 'FEC-2026-11-Q1-V1',
      status: 'PREVIA',
      hashItens: 'a'.repeat(64),
      totalGeralCentavos: 100,
    });

    await service.gerarPrevia('admin-2', Q1_NOV);

    expect(prisma.fechamentoItem.deleteMany).toHaveBeenCalledWith({ where: { fechamentoId: 'fec-1' } });
    expect(prisma.fechamentoFinanceiro.update.mock.calls[0][0].data).toMatchObject({
      hashItens: HASH_ESPERADO,
      geradoPorId: 'admin-2',
    });
    expect(prisma.fechamentoFinanceiro.create).not.toHaveBeenCalled();
    expect(prisma.eventoFinanceiro.create.mock.calls[0][0].data).toMatchObject({
      acao: 'PREVIA_ATUALIZADA',
      dados: expect.objectContaining({ hashAnterior: 'a'.repeat(64), totalAnteriorCentavos: 100 }),
    });
  });

  it('recusa nova prévia sobre quinzena homologada', async () => {
    const { prisma, service } = criarMocks();
    prisma.fechamentoFinanceiro.findFirst.mockResolvedValue({
      id: 'fec-1',
      codigo: 'FEC-2026-11-Q1-V1',
      status: 'HOMOLOGADO',
    });
    await expect(service.gerarPrevia('admin-1', Q1_NOV)).rejects.toBeInstanceOf(ConflictException);
  });
});

describe('FechamentoService.homologar (RF06)', () => {
  it('homologa a prévia conferida e registra autor e carimbo', async () => {
    const { prisma, service } = criarMocks();

    await service.homologar('admin-1', 'fec-1', { hashItens: HASH_ESPERADO }, DEPOIS_DA_Q1);

    expect(prisma.fechamentoFinanceiro.updateMany).toHaveBeenCalledWith({
      where: { id: 'fec-1', status: 'PREVIA' },
      data: { status: 'HOMOLOGADO', homologadoPorId: 'admin-1', homologadoEm: DEPOIS_DA_Q1 },
    });
    expect(prisma.eventoFinanceiro.create.mock.calls[0][0].data).toMatchObject({
      entidade: 'FECHAMENTO',
      entidadeId: 'fec-1',
      acao: 'HOMOLOGADO',
    });
  });

  it('recusa homologar antes do fim da quinzena', async () => {
    const { prisma, service } = criarMocks();
    await expect(
      service.homologar('admin-1', 'fec-1', { hashItens: HASH_ESPERADO }, DURANTE_A_Q1),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
    expect(prisma.fechamentoFinanceiro.updateMany).not.toHaveBeenCalled();
  });

  it('recusa com RVTs, presenças ou reembolsos pendentes no período', async () => {
    const { prisma, service } = criarMocks();
    prisma.rvt.count.mockResolvedValue(2);
    prisma.presencaQuinzenal.findMany.mockResolvedValue([]);
    prisma.solicitacaoReembolso.count.mockResolvedValue(1);
    await expect(
      service.homologar('admin-1', 'fec-1', { hashItens: HASH_ESPERADO }, DEPOIS_DA_Q1),
    ).rejects.toThrow(/2 RVT\(s\) aguardando o gestor, 1 presença\(s\) sem confirmação, 1 reembolso/);
    expect(prisma.fechamentoFinanceiro.updateMany).not.toHaveBeenCalled();
  });

  it('recusa presença confirmada antes de os RVTs mudarem', async () => {
    const { prisma, service } = criarMocks();
    prisma.presencaQuinzenal.findMany.mockResolvedValue([presencaDoCarlinhos({ diasSugeridos: 3, dias: 3 })]);
    await expect(
      service.homologar('admin-1', 'fec-1', { hashItens: HASH_ESPERADO }, DEPOIS_DA_Q1),
    ).rejects.toThrow(/presença\(s\) sem confirmação/);
  });

  it('recusa colaborador cujo cargo não tem o valor da fórmula', async () => {
    const { prisma, service } = criarMocks();
    prisma.colaborador.findMany.mockResolvedValue([
      { ...CARLINHOS, cargo: { ...PEDREIRO, valorDiariaCentavos: 0 } },
      MARQUINHO,
    ]);
    await expect(
      service.homologar('admin-1', 'fec-1', { hashItens: HASH_ESPERADO }, DEPOIS_DA_Q1),
    ).rejects.toThrow(/cargo sem valor de diária/);
  });

  it('recusa RVT de conta sem colaborador cadastrado', async () => {
    const { prisma, service } = criarMocks();
    prisma.rvt.findMany.mockResolvedValue([...rvtsDoCarlinhos(), { colaboradorId: 'id-de-conta-antiga', dataJornada: dia('2026-11-03') }]);
    await expect(
      service.homologar('admin-1', 'fec-1', { hashItens: HASH_ESPERADO }, DEPOIS_DA_Q1),
    ).rejects.toThrow(/1 RVT\(s\) de conta sem colaborador cadastrado/);
  });

  it('recusa prévia desatualizada (comissão mudou depois da conferência)', async () => {
    const { prisma, service } = criarMocks();
    prisma.comissaoQuinzenal.findMany.mockResolvedValue([{ ...COMISSAO_MARQUINHO, valorCentavos: 60_000 }]);
    await expect(
      service.homologar('admin-1', 'fec-1', { hashItens: HASH_ESPERADO }, DEPOIS_DA_Q1),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.fechamentoFinanceiro.updateMany).not.toHaveBeenCalled();
  });

  it('recusa quando a tela enviou o hash de outra prévia', async () => {
    const { service } = criarMocks();
    await expect(
      service.homologar('admin-1', 'fec-1', { hashItens: 'f'.repeat(64) }, DEPOIS_DA_Q1),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('não homologa duas vezes', async () => {
    const { prisma, service } = criarMocks();
    prisma.fechamentoFinanceiro.findUnique.mockResolvedValue(loteDoBanco({ status: 'HOMOLOGADO' }));
    await expect(
      service.homologar('admin-1', 'fec-1', { hashItens: HASH_ESPERADO }, DEPOIS_DA_Q1),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('responde 404 para fechamento inexistente', async () => {
    const { prisma, service } = criarMocks();
    prisma.fechamentoFinanceiro.findUnique.mockResolvedValue(null);
    await expect(
      service.homologar('admin-1', 'fec-x', { hashItens: HASH_ESPERADO }, DEPOIS_DA_Q1),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('FechamentoService.estornar (RF21)', () => {
  const JUSTIFICATIVA = 'Presença de 07/11 lançada em dobro.';

  it('estorna o lote homologado preservando-o e grava a justificativa na trilha', async () => {
    const { prisma, service } = criarMocks();

    await service.estornar('admin-1', 'fec-1', { justificativa: JUSTIFICATIVA });

    expect(prisma.fechamentoFinanceiro.updateMany).toHaveBeenCalledWith({
      where: { id: 'fec-1', status: 'HOMOLOGADO' },
      data: expect.objectContaining({
        status: 'ESTORNADO',
        estornadoPorId: 'admin-1',
        justificativaEstorno: JUSTIFICATIVA,
      }),
    });
    expect(prisma.fechamentoItem.deleteMany).not.toHaveBeenCalled();
    expect(prisma.eventoFinanceiro.create.mock.calls[0][0].data).toMatchObject({
      acao: 'ESTORNADO',
      justificativa: JUSTIFICATIVA,
      autorUsuarioId: 'admin-1',
    });
  });

  it('só estorna lote homologado', async () => {
    const { prisma, service } = criarMocks();
    prisma.fechamentoFinanceiro.updateMany.mockResolvedValue({ count: 0 });
    prisma.fechamentoFinanceiro.findUnique.mockResolvedValue({ id: 'fec-1' });
    await expect(
      service.estornar('admin-1', 'fec-1', { justificativa: JUSTIFICATIVA }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.eventoFinanceiro.create).not.toHaveBeenCalled();
  });

  it('responde 404 para fechamento inexistente', async () => {
    const { prisma, service } = criarMocks();
    prisma.fechamentoFinanceiro.updateMany.mockResolvedValue({ count: 0 });
    prisma.fechamentoFinanceiro.findUnique.mockResolvedValue(null);
    await expect(
      service.estornar('admin-1', 'fec-x', { justificativa: JUSTIFICATIVA }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('FechamentoService.lancarComissao', () => {
  const DTO = { periodo: Q1_NOV, colaboradorId: MARQUINHO.id, valorCentavos: 50_000 };

  it('grava o valor livre e registra de/para na trilha', async () => {
    const { prisma, service } = criarMocks();
    prisma.comissaoQuinzenal.findUnique.mockResolvedValue({ valorCentavos: 40_000 });

    const resposta = await service.lancarComissao({ usuarioId: 'admin-1' }, DTO);

    expect(prisma.comissaoQuinzenal.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { colaboradorId_ano_mes_quinzena: { colaboradorId: MARQUINHO.id, ano: 2026, mes: 11, quinzena: 1 } },
        update: expect.objectContaining({ valorCentavos: 50_000, lancadoPorId: 'admin-1' }),
      }),
    );
    expect(prisma.eventoFinanceiro.create.mock.calls[0][0].data).toMatchObject({
      entidade: 'COMISSAO',
      acao: 'COMISSAO_LANCADA',
      dados: expect.objectContaining({ de: 40_000, para: 50_000 }),
    });
    expect(resposta).toMatchObject({ colaboradorId: MARQUINHO.id, valorCentavos: 50_000 });
  });

  it('trava a comissão de quinzena homologada (RF06)', async () => {
    const { prisma, service } = criarMocks();
    prisma.fechamentoFinanceiro.findFirst.mockResolvedValue({ codigo: 'FEC-2026-11-Q1-V1' });
    await expect(service.lancarComissao({ usuarioId: 'admin-1' }, DTO)).rejects.toBeInstanceOf(
      UnprocessableEntityException,
    );
    expect(prisma.comissaoQuinzenal.upsert).not.toHaveBeenCalled();
  });

  it('impede lançar a própria comissão (RN16)', async () => {
    const { service } = criarMocks();
    await expect(
      service.lancarComissao({ usuarioId: 'admin-1', colaboradorId: MARQUINHO.id }, DTO),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('responde 404 para colaborador inexistente', async () => {
    const { prisma, service } = criarMocks();
    prisma.colaborador.findUnique.mockResolvedValue(null);
    await expect(service.lancarComissao({ usuarioId: 'admin-1' }, DTO)).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('FechamentoService.consultarQuinzena', () => {
  it('separa o lote ativo das versões estornadas e informa dias úteis, pendências e comissões', async () => {
    const { prisma, service } = criarMocks();
    prisma.fechamentoFinanceiro.findMany.mockResolvedValue([
      loteDoBanco({ id: 'fec-2', versao: 2, codigo: 'FEC-2026-11-Q1-V2' }),
      loteDoBanco({ status: 'ESTORNADO', justificativaEstorno: 'Valor do cargo desatualizado.' }),
    ]);
    prisma.rvt.count.mockResolvedValue(3);

    const resposta = await service.consultarQuinzena(Q1_NOV);

    expect(resposta.ativo?.codigo).toBe('FEC-2026-11-Q1-V2');
    expect(resposta.historico.map((h) => h.status)).toEqual(['ESTORNADO']);
    expect(resposta.diasUteis).toBe(10);
    expect(resposta.pendencias).toEqual({
      rvtsAguardandoGestor: 3,
      presencasSemConfirmacao: 0,
      rvtsSemColaborador: 0,
      cargosSemValor: 0,
      reembolsosPendentes: 0,
      total: 3,
    });
    expect(resposta.comissoes.map((c) => [c.nome, c.valorCentavos])).toEqual([
      ['Carlinhos', 0],
      ['Marquinho', 50_000],
    ]);
  });
});

describe('resumirPorBeneficiario', () => {
  it('soma presença e valores por pessoa sem perda', () => {
    const resumo = resumirPorBeneficiario([
      { tipo: 'DIARIA', beneficiario: 'Carlinhos', valorCentavos: 60_000, memoria: { presenca: 4 } },
      { tipo: 'COMISSAO', beneficiario: 'Carlinhos', valorCentavos: 25_000, memoria: {} },
      { tipo: 'REEMBOLSO', beneficiario: 'b@duoc', valorCentavos: 15_990, memoria: {} },
    ]);
    expect(resumo).toEqual([
      {
        beneficiario: 'b@duoc',
        presenca: 0,
        diariasCentavos: 0,
        comissoesCentavos: 0,
        reembolsosCentavos: 15_990,
        totalCentavos: 15_990,
      },
      {
        beneficiario: 'Carlinhos',
        presenca: 4,
        diariasCentavos: 60_000,
        comissoesCentavos: 25_000,
        reembolsosCentavos: 0,
        totalCentavos: 85_000,
      },
    ]);
  });
});
