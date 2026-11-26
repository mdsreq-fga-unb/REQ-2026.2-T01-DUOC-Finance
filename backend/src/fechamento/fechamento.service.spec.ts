import {
  ConflictException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';
import { consolidarFechamento } from './calculo-financeiro.util.js';
import { FechamentoService, resumirPorBeneficiario } from './fechamento.service.js';
import { periodoQuinzenal } from './periodo-quinzenal.util.js';

const Q1_NOV = periodoQuinzenal(2026, 11, 1);
const DEPOIS_DA_Q1 = new Date('2026-11-20T15:00:00Z');
const DURANTE_A_Q1 = new Date('2026-11-10T15:00:00Z');

function diariaDoBanco(sobrescritas: Record<string, unknown> = {}) {
  return {
    id: 'diaria-1',
    rvtId: 'rvt-1',
    colaboradorId: 'colab-a',
    contratoId: 'ctr-x',
    dataJornada: new Date('2026-11-03T00:00:00Z'),
    status: 'APROVADA',
    horasHomologadas: '7.5',
    horasReferencia: '8',
    valorDiariaCentavos: 25000,
    valorCentavos: 23438,
    contrato: { codigo: 'OBR-X', percentualComissao: '5' },
    tabela: { categoria: 'Técnico' },
    ...sobrescritas,
  };
}

const HASH_ESPERADO = consolidarFechamento(
  [
    {
      diariaId: 'diaria-1',
      rvtId: 'rvt-1',
      colaboradorId: 'colab-a',
      contratoId: 'ctr-x',
      contratoCodigo: 'OBR-X',
      percentualComissao: '5',
      dataJornada: '2026-11-03',
      categoria: 'Técnico',
      horasHomologadas: '7.5',
      horasReferencia: '8',
      valorDiariaCentavos: 25000,
      valorCentavos: 23438,
    },
  ],
  [],
).hashItens;

function loteDoBanco(sobrescritas: Record<string, unknown> = {}) {
  return {
    id: 'fec-1',
    codigo: 'FEC-2026-11-Q1-V1',
    ano: 2026,
    mes: 11,
    quinzena: 1,
    versao: 1,
    periodoInicio: new Date('2026-11-01T00:00:00Z'),
    periodoFim: new Date('2026-11-15T00:00:00Z'),
    status: 'PREVIA',
    totalDiariasCentavos: 23438,
    totalComissoesCentavos: 1172,
    totalReembolsosCentavos: 0,
    totalGeralCentavos: 24610,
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
    diariaTecnica: { findMany: vi.fn().mockResolvedValue([diariaDoBanco()]) },
    solicitacaoReembolso: {
      findMany: vi.fn().mockResolvedValue([]),
      count: vi.fn().mockResolvedValue(0),
    },
    rvt: { count: vi.fn().mockResolvedValue(0) },
    eventoFinanceiro: { create: vi.fn(), findMany: vi.fn().mockResolvedValue([]) },
    $transaction: vi.fn(),
  };
  prisma.$transaction.mockImplementation((operacao: (tx: unknown) => unknown) => operacao(prisma));
  const service = new FechamentoService(prisma as unknown as PrismaService);
  return { prisma, service };
}

describe('FechamentoService.gerarPrevia (RF05)', () => {
  it('cria a versão 1 da prévia com itens, totais, hash e trilha', async () => {
    const { prisma, service } = criarMocks();

    await service.gerarPrevia('admin-1', Q1_NOV);

    const { data } = prisma.fechamentoFinanceiro.create.mock.calls[0][0];
    expect(data).toMatchObject({
      codigo: 'FEC-2026-11-Q1-V1',
      versao: 1,
      status: 'PREVIA',
      totalDiariasCentavos: 23438,
      totalComissoesCentavos: 1172, // 5% de 234,38 = 11,719
      totalReembolsosCentavos: 0,
      totalGeralCentavos: 24610,
      hashItens: HASH_ESPERADO,
      geradoPorId: 'admin-1',
    });
    expect(data.itens.createMany.data.map((i: { tipo: string }) => i.tipo)).toEqual(['DIARIA', 'COMISSAO']);
    expect(prisma.eventoFinanceiro.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ entidade: 'FECHAMENTO', acao: 'PREVIA_GERADA', autorUsuarioId: 'admin-1' }),
    });
  });

  it('considera apenas diárias aprovadas de RVTs homologados (RN05)', async () => {
    const { prisma, service } = criarMocks();
    await service.gerarPrevia('admin-1', Q1_NOV);
    expect(prisma.diariaTecnica.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ status: 'APROVADA', rvt: { status: 'HOMOLOGADO' } }),
      }),
    );
    expect(prisma.solicitacaoReembolso.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ status: 'APROVADO' }) }),
    );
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

  it('bloqueia prévia com divergência aritmética entre valor gravado e recálculo', async () => {
    const { prisma, service } = criarMocks();
    prisma.diariaTecnica.findMany.mockResolvedValue([diariaDoBanco({ valorCentavos: 23437 })]);
    await expect(service.gerarPrevia('admin-1', Q1_NOV)).rejects.toBeInstanceOf(
      UnprocessableEntityException,
    );
    expect(prisma.fechamentoFinanceiro.create).not.toHaveBeenCalled();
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

  it('recusa com RVTs, diárias ou reembolsos pendentes no período', async () => {
    const { prisma, service } = criarMocks();
    prisma.rvt.count.mockResolvedValueOnce(2).mockResolvedValueOnce(1);
    prisma.solicitacaoReembolso.count.mockResolvedValue(1);
    await expect(
      service.homologar('admin-1', 'fec-1', { hashItens: HASH_ESPERADO }, DEPOIS_DA_Q1),
    ).rejects.toThrow(/2 RVT\(s\) aguardando o gestor, 1 diária\(s\) sem aprovação, 1 reembolso/);
    expect(prisma.fechamentoFinanceiro.updateMany).not.toHaveBeenCalled();
  });

  it('recusa prévia desatualizada (dados mudaram depois da conferência)', async () => {
    const { prisma, service } = criarMocks();
    prisma.diariaTecnica.findMany.mockResolvedValue([
      diariaDoBanco(),
      diariaDoBanco({ id: 'diaria-2', rvtId: 'rvt-2', horasHomologadas: '8', valorCentavos: 25000 }),
    ]);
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
  const JUSTIFICATIVA = 'Diária de 03/11 lançada no contrato errado.';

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

describe('FechamentoService.consultarQuinzena', () => {
  it('separa o lote ativo das versões estornadas e informa pendências', async () => {
    const { prisma, service } = criarMocks();
    prisma.fechamentoFinanceiro.findMany.mockResolvedValue([
      loteDoBanco({ id: 'fec-2', versao: 2, codigo: 'FEC-2026-11-Q1-V2' }),
      loteDoBanco({ status: 'ESTORNADO', justificativaEstorno: 'Valor de diária desatualizado.' }),
    ]);
    prisma.rvt.count.mockResolvedValueOnce(3).mockResolvedValueOnce(0);

    const resposta = await service.consultarQuinzena(Q1_NOV);

    expect(resposta.ativo?.codigo).toBe('FEC-2026-11-Q1-V2');
    expect(resposta.historico.map((h) => h.status)).toEqual(['ESTORNADO']);
    expect(resposta.pendencias).toEqual({
      rvtsAguardandoGestor: 3,
      diariasSemDecisao: 0,
      reembolsosPendentes: 0,
      total: 3,
    });
  });
});

describe('resumirPorBeneficiario', () => {
  it('soma horas, frações de diária e valores por pessoa sem perda', () => {
    const resumo = resumirPorBeneficiario([
      { tipo: 'DIARIA', beneficiario: 'a', valorCentavos: 23438, memoria: { horasHomologadas: '7.50', quantidadeDiarias: '0.9375' } },
      { tipo: 'DIARIA', beneficiario: 'a', valorCentavos: 12500, memoria: { horasHomologadas: '4.00', quantidadeDiarias: '0.5000' } },
      { tipo: 'COMISSAO', beneficiario: 'a', valorCentavos: 1797, memoria: {} },
      { tipo: 'REEMBOLSO', beneficiario: 'b@duoc', valorCentavos: 15990, memoria: {} },
    ]);
    expect(resumo).toEqual([
      {
        beneficiario: 'a',
        diarias: 2,
        horasHomologadas: '11.50',
        quantidadeDiarias: '1.4375',
        diariasCentavos: 35938,
        comissoesCentavos: 1797,
        reembolsosCentavos: 0,
        totalCentavos: 37735,
      },
      {
        beneficiario: 'b@duoc',
        diarias: 0,
        horasHomologadas: '0.00',
        quantidadeDiarias: '0.0000',
        diariasCentavos: 0,
        comissoesCentavos: 0,
        reembolsosCentavos: 15990,
        totalCentavos: 15990,
      },
    ]);
  });
});
