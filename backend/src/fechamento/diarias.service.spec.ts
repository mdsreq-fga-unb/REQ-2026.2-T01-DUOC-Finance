import {
  ForbiddenException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';
import { DiariasService } from './diarias.service.js';
import { periodoQuinzenal } from './periodo-quinzenal.util.js';

const Q1_NOV = periodoQuinzenal(2026, 11, 1);
const ID_CARLINHOS = '11111111-1111-4111-8111-111111111111';
const ID_ANA = '22222222-2222-4222-8222-222222222222';

const PEDREIRO = { id: 'cargo-pedreiro', funcao: 'Pedreiro', setor: 'Operacional', valorDiariaCentavos: 15_000, valorDiaMesCentavos: 0 };
const TECNICO = { id: 'cargo-tecnico', funcao: 'Técnica', setor: 'Operacional', valorDiariaCentavos: 0, valorDiaMesCentavos: 20_000 };

const CARLINHOS = { id: ID_CARLINHOS, nome: 'Carlinhos', tipoContrato: 'DIARISTA', status: 'ATIVO', cargo: PEDREIRO };
const ANA = { id: ID_ANA, nome: 'Ana', tipoContrato: 'CLT', status: 'ATIVO', cargo: TECNICO };

const dia = (d: string) => new Date(`${d}T00:00:00Z`);

function criarMocks() {
  const prisma = {
    cargo: {
      findMany: vi.fn().mockResolvedValue([{ ...PEDREIRO, _count: { colaboradores: 3 } }]),
      findUnique: vi.fn().mockResolvedValue({ ...PEDREIRO, _count: { colaboradores: 3 } }),
      update: vi.fn().mockResolvedValue({ ...PEDREIRO, valorDiariaCentavos: 16_000, _count: { colaboradores: 3 } }),
    },
    fechamentoFinanceiro: { findFirst: vi.fn().mockResolvedValue(null) },
    rvt: {
      // Carlinhos: 03, 04, 07 (sáb.); Ana (CLT): 03, 04, 07 (sáb.)
      findMany: vi.fn().mockResolvedValue(
        ['2026-11-03', '2026-11-04', '2026-11-07'].flatMap((d) => [
          { colaboradorId: ID_CARLINHOS, dataJornada: dia(d) },
          { colaboradorId: ID_ANA, dataJornada: dia(d) },
        ]),
      ),
      count: vi.fn().mockResolvedValue(0),
    },
    presencaQuinzenal: { findMany: vi.fn().mockResolvedValue([]), upsert: vi.fn() },
    comissaoQuinzenal: { findMany: vi.fn().mockResolvedValue([]) },
    colaborador: {
      // Filtra por id como o banco faria
      findMany: vi.fn().mockImplementation(async ({ where }: { where?: { id?: { in: string[] } } }) =>
        [CARLINHOS, ANA].filter((c) => !where?.id || where.id.in.includes(c.id)),
      ),
    },
    solicitacaoReembolso: { findMany: vi.fn().mockResolvedValue([]), count: vi.fn().mockResolvedValue(0) },
    eventoFinanceiro: { create: vi.fn(), createMany: vi.fn() },
    $transaction: vi.fn(),
  };
  prisma.$transaction.mockImplementation((operacao: (tx: unknown) => unknown) => operacao(prisma));
  const service = new DiariasService(prisma as unknown as PrismaService);
  return { prisma, service };
}

describe('DiariasService — valores por cargo', () => {
  it('lista valor_diaria e valor_dia_mes de cada cargo', async () => {
    const { service } = criarMocks();
    expect(await service.listarCargos()).toEqual([
      {
        id: 'cargo-pedreiro',
        funcao: 'Pedreiro',
        setor: 'Operacional',
        valorDiariaCentavos: 15_000,
        valorDiaMesCentavos: 0,
        colaboradoresAtivos: 3,
      },
    ]);
  });

  it('altera os valores e registra de/para na trilha', async () => {
    const { prisma, service } = criarMocks();
    const cargo = await service.atualizarValoresCargo('admin-1', 'cargo-pedreiro', { valorDiariaCentavos: 16_000 });
    expect(prisma.cargo.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'cargo-pedreiro' }, data: { valorDiariaCentavos: 16_000 } }),
    );
    expect(prisma.eventoFinanceiro.create.mock.calls[0][0].data).toMatchObject({
      entidade: 'CARGO',
      acao: 'VALORES_CARGO_ALTERADOS',
      dados: {
        de: { valorDiariaCentavos: 15_000, valorDiaMesCentavos: 0 },
        para: { valorDiariaCentavos: 16_000, valorDiaMesCentavos: 0 },
      },
    });
    expect(cargo.valorDiariaCentavos).toBe(16_000);
  });

  it('responde 404 para cargo inexistente', async () => {
    const { prisma, service } = criarMocks();
    prisma.cargo.findUnique.mockResolvedValue(null);
    await expect(
      service.atualizarValoresCargo('admin-1', 'cargo-x', { valorDiaMesCentavos: 1 }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe('DiariasService.listarPresencas', () => {
  it('sugere todos os dias com RVT ao diarista e só os dias úteis ao CLT', async () => {
    const { service } = criarMocks();
    const fila = await service.listarPresencas(Q1_NOV);
    const porNome = Object.fromEntries(fila.colaboradores.map((c) => [c.nome, c]));

    expect(fila.diasUteis).toBe(10);
    expect(porNome.Carlinhos).toMatchObject({ diasRvt: 3, diasRvtUteis: 2, presencaSugerida: 3, presenca: null });
    expect(porNome.Carlinhos.calculo.valorCentavos).toBe(45_000);
    expect(porNome.Ana).toMatchObject({ diasRvt: 3, diasRvtUteis: 2, presencaSugerida: 2 });
    // 20.000 × 10 − 20.000 × 8
    expect(porNome.Ana.calculo.valorCentavos).toBe(40_000);
    expect(fila.pendencias.presencasSemConfirmacao).toBe(2);
    expect(fila.bloqueado).toBe(false);
  });
});

describe('DiariasService.confirmarPresencas', () => {
  it('confirma a presença sugerida sem exigir justificativa', async () => {
    const { prisma, service } = criarMocks();

    await service.confirmarPresencas(
      { usuarioId: 'admin-1' },
      { periodo: Q1_NOV, itens: [{ colaboradorId: ID_CARLINHOS, dias: 3 }] },
    );

    expect(prisma.presencaQuinzenal.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({ colaboradorId: ID_CARLINHOS, dias: 3, diasSugeridos: 3, justificativa: null }),
      }),
    );
    expect(prisma.eventoFinanceiro.createMany.mock.calls[0][0].data[0]).toMatchObject({
      entidade: 'PRESENCA',
      acao: 'PRESENCA_CONFIRMADA',
    });
  });

  it('corrige a presença com justificativa e registra a correção', async () => {
    const { prisma, service } = criarMocks();
    const justificativa = 'Sábado 07/11 foi só entrega de material.';

    await service.confirmarPresencas(
      { usuarioId: 'admin-1' },
      { periodo: Q1_NOV, itens: [{ colaboradorId: ID_CARLINHOS, dias: 2, justificativa }] },
    );

    expect(prisma.presencaQuinzenal.upsert.mock.calls[0][0].update).toMatchObject({
      dias: 2,
      diasSugeridos: 3,
      justificativa,
    });
    expect(prisma.eventoFinanceiro.createMany.mock.calls[0][0].data[0]).toMatchObject({
      acao: 'PRESENCA_CORRIGIDA',
      justificativa,
      dados: expect.objectContaining({ diasSugeridos: 3, dias: 2 }),
    });
  });

  it('exige justificativa para corrigir a sugestão e não grava trilha', async () => {
    const { prisma, service } = criarMocks();
    await expect(
      service.confirmarPresencas(
        { usuarioId: 'admin-1' },
        { periodo: Q1_NOV, itens: [{ colaboradorId: ID_CARLINHOS, dias: 5 }] },
      ),
    ).rejects.toThrow(/Carlinhos/);
    expect(prisma.eventoFinanceiro.createMany).not.toHaveBeenCalled();
  });

  it('impede confirmar a própria presença (RN16)', async () => {
    const { service } = criarMocks();
    await expect(
      service.confirmarPresencas(
        { usuarioId: 'admin-1', colaboradorId: ID_ANA },
        { periodo: Q1_NOV, itens: [{ colaboradorId: ID_ANA, dias: 2 }] },
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('responde 404 quando algum colaborador não existe', async () => {
    const { prisma, service } = criarMocks();
    prisma.colaborador.findMany.mockResolvedValueOnce([]);
    await expect(
      service.confirmarPresencas(
        { usuarioId: 'admin-1' },
        { periodo: Q1_NOV, itens: [{ colaboradorId: ID_CARLINHOS, dias: 3 }] },
      ),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('trava a presença em quinzena homologada (RF06)', async () => {
    const { prisma, service } = criarMocks();
    prisma.fechamentoFinanceiro.findFirst.mockResolvedValue({ codigo: 'FEC-2026-11-Q1-V1' });
    await expect(
      service.confirmarPresencas(
        { usuarioId: 'admin-1' },
        { periodo: Q1_NOV, itens: [{ colaboradorId: ID_CARLINHOS, dias: 3 }] },
      ),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
    expect(prisma.presencaQuinzenal.upsert).not.toHaveBeenCalled();
  });
});
