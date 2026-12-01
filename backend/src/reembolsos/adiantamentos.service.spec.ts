import { ConflictException, UnprocessableEntityException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';
import { AdiantamentosService } from './adiantamentos.service.js';

describe('RF28/RF29 — serviço', () => {
  const tx = { contratoObra: { findUnique: vi.fn(), findMany: vi.fn() }, obraColaborador: { findFirst: vi.fn() }, solicitacaoAdiantamento: {
    create: vi.fn(), findMany: vi.fn(), findUnique: vi.fn(), updateMany: vi.fn(), findUniqueOrThrow: vi.fn(), groupBy: vi.fn(),
  } };
  const service = new AdiantamentosService({ ...tx, $transaction: async (fn: (t: typeof tx) => unknown) => fn(tx) } as unknown as PrismaService);
  const dto = { contratoId: 'contrato', justificativa: 'Material emergencial', valorCentavos: 12345 };
  beforeEach(() => { vi.resetAllMocks(); });
  afterEach(() => vi.unstubAllEnvs());
  it('nega criação sem alocação real mesmo com a antiga exceção local habilitada', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('ADIANTAMENTOS_TESTE_LOCAL', 'true');
    tx.contratoObra.findUnique.mockResolvedValue({ status: 'ATIVO' });
    tx.obraColaborador.findFirst.mockResolvedValue(null);
    await expect(service.criar('autor', dto)).rejects.toBeInstanceOf(UnprocessableEntityException);
    expect(tx.solicitacaoAdiantamento.create).not.toHaveBeenCalled();
  });
  it('lista somente contratos ativos com colaborador ativo vinculado ao titular', async () => {
    const obras = [{ id: 'contrato', codigo: 'OBR-1', nome: 'Obra' }];
    tx.contratoObra.findMany.mockResolvedValue(obras);
    await expect(service.listarContratosElegiveis('autor')).resolves.toEqual(obras);
    expect(tx.contratoObra.findMany).toHaveBeenCalledWith({
      where: { status: 'ATIVO', colaboradores: { some: { colaborador: {
        status: 'ATIVO', usuario: { is: { id: 'autor', ativo: true } },
      } } } },
      select: { id: true, codigo: true, nome: true },
      orderBy: { nome: 'asc' },
    });
  });
  it('rejeita contrato inativo', async () => {
    tx.contratoObra.findUnique.mockResolvedValue({ status: 'ENCERRADO' });
    await expect(service.criar('autor', dto)).rejects.toBeInstanceOf(UnprocessableEntityException);
    expect(tx.solicitacaoAdiantamento.create).not.toHaveBeenCalled();
  });
  it('persiste o valor inteiro e o titular da sessão', async () => {
    tx.contratoObra.findUnique.mockResolvedValue({ status: 'ATIVO' });
    vi.stubEnv('NODE_ENV', 'production');
    tx.obraColaborador.findFirst.mockResolvedValue({ obraId: 'contrato' });
    tx.solicitacaoAdiantamento.create.mockResolvedValue({ id: 'adi' });
    await service.criar('autor', dto);
    expect(tx.obraColaborador.findFirst).toHaveBeenCalledWith({
      where: { obraId: 'contrato', colaborador: {
        status: 'ATIVO', usuario: { is: { id: 'autor', ativo: true } },
      } }, select: { obraId: true },
    });
    expect(tx.solicitacaoAdiantamento.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ solicitanteId: 'autor', valorCentavos: 12345 }) }));
  });
  it('restringe consulta à titularidade', async () => {
    tx.solicitacaoAdiantamento.findMany.mockResolvedValue([]);
    await service.listarMeus('autor');
    expect(tx.solicitacaoAdiantamento.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { solicitanteId: 'autor' } }));
  });
  it('rejeita nova deliberação e concorrência', async () => {
    const decisao = { decisao: 'APROVAR' as const, parecer: 'Pedido pertinente.' };
    tx.solicitacaoAdiantamento.findUnique.mockResolvedValue({ status: 'APROVADO' });
    await expect(service.deliberar('admin', 'adi', decisao)).rejects.toBeInstanceOf(ConflictException);
    expect(tx.solicitacaoAdiantamento.updateMany).not.toHaveBeenCalled();
    tx.solicitacaoAdiantamento.findUnique.mockResolvedValue({ status: 'PENDENTE' });
    tx.solicitacaoAdiantamento.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.deliberar('admin', 'adi', decisao)).rejects.toBeInstanceOf(ConflictException);
  });
  it('registra deliberação com compare-and-swap', async () => {
    tx.solicitacaoAdiantamento.findUnique.mockResolvedValue({ status: 'PENDENTE' });
    tx.solicitacaoAdiantamento.updateMany.mockResolvedValue({ count: 1 });
    tx.solicitacaoAdiantamento.findUniqueOrThrow.mockResolvedValue({ status: 'APROVADO' });
    await expect(service.deliberar('admin', 'adi', { decisao: 'APROVAR', parecer: 'Pedido pertinente.' })).resolves.toEqual({ status: 'APROVADO' });
    expect(tx.solicitacaoAdiantamento.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'adi', status: 'PENDENTE' }, data: expect.objectContaining({ deliberadoPorId: 'admin', status: 'APROVADO' }) }));
  });
  it('calcula totais sem limitar aos 100 registros recentes', async () => {
    tx.solicitacaoAdiantamento.findMany.mockResolvedValue([]);
    tx.solicitacaoAdiantamento.groupBy.mockResolvedValue([{ status: 'APROVADO', _sum: { valorCentavos: 12345 }, _count: { _all: 101 } }]);
    await expect(service.listarAdministrativo()).resolves.toEqual({ registros: [], totais: [{ status: 'APROVADO', valorCentavos: 12345, quantidade: 101 }] });
  });
});
