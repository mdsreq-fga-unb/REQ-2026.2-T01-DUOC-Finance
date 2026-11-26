import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';
import { DiariasService } from './diarias.service.js';

const RVT_1 = '11111111-1111-4111-8111-111111111111';
const RVT_2 = '22222222-2222-4222-8222-222222222222';

function vigencia(sobrescritas: Record<string, unknown> = {}) {
  return {
    id: 'tab-1',
    categoria: 'Técnico',
    valorCentavos: 25000,
    horasReferencia: '8',
    vigenciaInicio: new Date('2026-01-01T00:00:00Z'),
    vigenciaFim: null,
    criadoPorId: 'admin-1',
    criadoPor: { email: 'financeiro@duoc.com.br' },
    createdAt: new Date('2026-01-01T12:00:00Z'),
    updatedAt: new Date('2026-01-01T12:00:00Z'),
    ...sobrescritas,
  };
}

function rvt(sobrescritas: Record<string, unknown> = {}) {
  return {
    id: RVT_1,
    colaboradorId: 'colab-a',
    contratoId: 'ctr-x',
    dataJornada: new Date('2026-11-03T00:00:00Z'),
    horasTrabalhadas: '7.5',
    status: 'HOMOLOGADO',
    diaria: null,
    ...sobrescritas,
  };
}

function criarMocks() {
  const prisma = {
    tabelaDiariaTecnica: {
      findMany: vi.fn().mockResolvedValue([]),
      create: vi.fn().mockImplementation(async ({ data }) => vigencia({ ...data, id: 'tab-nova' })),
      update: vi.fn(),
    },
    diariaTecnica: { count: vi.fn().mockResolvedValue(0), upsert: vi.fn() },
    rvt: { findMany: vi.fn().mockResolvedValue([rvt()]) },
    contratoObra: { findUnique: vi.fn(), update: vi.fn() },
    fechamentoFinanceiro: { findFirst: vi.fn().mockResolvedValue(null) },
    eventoFinanceiro: { create: vi.fn(), createMany: vi.fn() },
    $transaction: vi.fn(),
  };
  prisma.$transaction.mockImplementation((operacao: (tx: unknown) => unknown) => operacao(prisma));
  const service = new DiariasService(prisma as unknown as PrismaService);
  return { prisma, service };
}

describe('DiariasService.criarVigencia (RF27 / RN25)', () => {
  const DTO = { categoria: 'Técnico', valorCentavos: 27500, horasReferencia: '8.00', vigenciaInicio: '2026-12-01' };

  it('cadastra a primeira vigência da categoria com trilha de auditoria', async () => {
    const { prisma, service } = criarMocks();

    const resposta = await service.criarVigencia('admin-1', DTO);

    expect(prisma.tabelaDiariaTecnica.create.mock.calls[0][0].data).toMatchObject({
      categoria: 'Técnico',
      valorCentavos: 27500,
      vigenciaInicio: new Date('2026-12-01T00:00:00Z'),
      vigenciaFim: null,
      criadoPorId: 'admin-1',
    });
    expect(resposta).toMatchObject({ vigenciaInicio: '2026-12-01', vigenciaFim: null });
    expect(prisma.eventoFinanceiro.create.mock.calls[0][0].data).toMatchObject({
      entidade: 'TABELA_DIARIA',
      acao: 'VIGENCIA_CRIADA',
    });
  });

  it('encerra a vigência aberta anterior no dia anterior ao novo valor', async () => {
    const { prisma, service } = criarMocks();
    prisma.tabelaDiariaTecnica.findMany.mockResolvedValue([vigencia({ categoria: 'TÉCNICO' })]);

    await service.criarVigencia('admin-1', DTO);

    expect(prisma.tabelaDiariaTecnica.update).toHaveBeenCalledWith({
      where: { id: 'tab-1' },
      data: { vigenciaFim: new Date('2026-11-30T00:00:00Z') },
    });
    // Mantém a grafia já cadastrada da categoria
    expect(prisma.tabelaDiariaTecnica.create.mock.calls[0][0].data.categoria).toBe('TÉCNICO');
    expect(prisma.eventoFinanceiro.create.mock.calls.map((c) => c[0].data.acao)).toEqual([
      'VIGENCIA_ENCERRADA',
      'VIGENCIA_CRIADA',
    ]);
  });

  it('recusa sobreposição com vigência fechada', async () => {
    const { prisma, service } = criarMocks();
    prisma.tabelaDiariaTecnica.findMany.mockResolvedValue([
      vigencia({ vigenciaFim: new Date('2026-12-31T00:00:00Z') }),
    ]);
    await expect(service.criarVigencia('admin-1', DTO)).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.tabelaDiariaTecnica.create).not.toHaveBeenCalled();
  });

  it('recusa vigência retroativa sobre diárias já aprovadas com o valor anterior', async () => {
    const { prisma, service } = criarMocks();
    prisma.tabelaDiariaTecnica.findMany.mockResolvedValue([vigencia()]);
    prisma.diariaTecnica.count.mockResolvedValue(4);
    await expect(service.criarVigencia('admin-1', DTO)).rejects.toThrow(/4 diária/);
    expect(prisma.tabelaDiariaTecnica.update).not.toHaveBeenCalled();
  });
});

describe('DiariasService.decidir', () => {
  const OPERADOR = { usuarioId: 'admin-1', colaboradorId: 'colab-admin' };

  it('aprova aplicando o valor vigente na data da jornada (RN25)', async () => {
    const { prisma, service } = criarMocks();
    prisma.tabelaDiariaTecnica.findMany.mockResolvedValue([
      vigencia({ vigenciaFim: new Date('2026-10-31T00:00:00Z'), valorCentavos: 20000 }),
      vigencia({ id: 'tab-2', vigenciaInicio: new Date('2026-11-01T00:00:00Z') }),
    ]);

    const resposta = await service.decidir(OPERADOR, { rvtIds: [RVT_1], decisao: 'APROVAR', categoria: 'técnico' });

    expect(resposta).toEqual({ processados: 1, valorTotalCentavos: 23438 });
    const { create } = prisma.diariaTecnica.upsert.mock.calls[0][0];
    expect(create).toMatchObject({
      rvtId: RVT_1,
      status: 'APROVADA',
      tabelaId: 'tab-2',
      valorDiariaCentavos: 25000,
      valorCentavos: 23438,
      decididoPorId: 'admin-1',
    });
    expect(prisma.eventoFinanceiro.createMany.mock.calls[0][0].data[0]).toMatchObject({
      entidade: 'DIARIA',
      acao: 'DIARIA_APROVADA',
    });
  });

  it('glosa com justificativa e valor zero', async () => {
    const { prisma, service } = criarMocks();
    const justificativa = 'Apontamento duplicado com o RVT do dia anterior.';

    await service.decidir(OPERADOR, { rvtIds: [RVT_1], decisao: 'GLOSAR', justificativa });

    expect(prisma.diariaTecnica.upsert.mock.calls[0][0].create).toMatchObject({
      status: 'GLOSADA',
      valorCentavos: 0,
      tabelaId: null,
      justificativa,
    });
  });

  it('recusa RVT que não foi homologado pelo gestor (RN05)', async () => {
    const { prisma, service } = criarMocks();
    prisma.rvt.findMany.mockResolvedValue([rvt({ status: 'PENDENTE' })]);
    await expect(
      service.decidir(OPERADOR, { rvtIds: [RVT_1], decisao: 'APROVAR', categoria: 'Técnico' }),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
  });

  it('impede decidir a diária do próprio apontamento (RN16)', async () => {
    const { prisma, service } = criarMocks();
    prisma.rvt.findMany.mockResolvedValue([rvt({ colaboradorId: 'colab-admin' })]);
    await expect(
      service.decidir(OPERADOR, { rvtIds: [RVT_1], decisao: 'GLOSAR', justificativa: 'x'.repeat(20) }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('responde 404 quando algum RVT não existe', async () => {
    const { service } = criarMocks();
    await expect(
      service.decidir(OPERADOR, { rvtIds: [RVT_1, RVT_2], decisao: 'APROVAR', categoria: 'Técnico' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('recusa data sem valor vigente e não grava nada', async () => {
    const { prisma, service } = criarMocks();
    prisma.tabelaDiariaTecnica.findMany.mockResolvedValue([
      vigencia({ vigenciaInicio: new Date('2026-12-01T00:00:00Z') }),
    ]);
    await expect(
      service.decidir(OPERADOR, { rvtIds: [RVT_1], decisao: 'APROVAR', categoria: 'Técnico' }),
    ).rejects.toThrow(/03\/11\/2026/);
    expect(prisma.eventoFinanceiro.createMany).not.toHaveBeenCalled();
  });

  it('trava a decisão em quinzena homologada (RF06)', async () => {
    const { prisma, service } = criarMocks();
    prisma.fechamentoFinanceiro.findFirst.mockResolvedValue({ codigo: 'FEC-2026-11-Q1-V1' });
    await expect(
      service.decidir(OPERADOR, { rvtIds: [RVT_1], decisao: 'APROVAR', categoria: 'Técnico' }),
    ).rejects.toThrow(/FEC-2026-11-Q1-V1/);
    expect(prisma.diariaTecnica.upsert).not.toHaveBeenCalled();
  });
});

describe('DiariasService.atualizarComissao (RN31)', () => {
  it('atualiza o percentual e registra de/para na trilha', async () => {
    const { prisma, service } = criarMocks();
    prisma.contratoObra.findUnique.mockResolvedValue({ percentualComissao: '2.5' });
    prisma.contratoObra.update.mockResolvedValue({
      id: 'ctr-x', codigo: 'OBR-X', nome: 'Obra X', status: 'ATIVO', percentualComissao: '5.25',
    });

    const resposta = await service.atualizarComissao('admin-1', 'ctr-x', { percentual: '5.2500' });

    expect(resposta.percentualComissao).toBe('5.2500');
    expect(prisma.eventoFinanceiro.create.mock.calls[0][0].data).toMatchObject({
      entidade: 'CONTRATO',
      acao: 'COMISSAO_ALTERADA',
      dados: { de: '2.5000', para: '5.2500' },
    });
  });

  it('responde 404 para contrato inexistente', async () => {
    const { prisma, service } = criarMocks();
    prisma.contratoObra.findUnique.mockResolvedValue(null);
    await expect(
      service.atualizarComissao('admin-1', 'ctr-x', { percentual: '1.0000' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
