import { ConflictException, ForbiddenException, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';
import { AdiantamentosService } from './adiantamentos.service.js';
import { validarLiberarAdiantamento } from './dto/liberar-adiantamento.dto.js';

const tx = {
  usuario: { findUnique: vi.fn() },
  fechamentoFinanceiro: { findFirst: vi.fn() },
  solicitacaoAdiantamento: { findUnique: vi.fn(), updateMany: vi.fn(), findUniqueOrThrow: vi.fn() },
  trilhaAuditoria: { create: vi.fn() },
};
const prisma = { $transaction: async (fn: (t: typeof tx) => unknown) => fn(tx) } as unknown as PrismaService;
const service = new AdiantamentosService(prisma);
const dto = { referencia: 'TRANSFERENCIA-TESTE-210' };
const aprovado = { codigo: 'ADI-1', status: 'APROVADO', liberadoEm: null, solicitanteId: 'tecnico', valorCentavos: 25050 };

beforeEach(() => {
  vi.resetAllMocks();
  tx.usuario.findUnique.mockResolvedValue({ email: 'financeiro@example.invalid', papel: 'ADMIN_FINANCEIRO', ativo: true });
  tx.solicitacaoAdiantamento.findUnique.mockResolvedValue(aprovado);
  tx.fechamentoFinanceiro.findFirst.mockResolvedValue(null);
  tx.solicitacaoAdiantamento.updateMany.mockResolvedValue({ count: 1 });
  tx.solicitacaoAdiantamento.findUniqueOrThrow.mockResolvedValue({ id: 'adi', status: 'APROVADO', liberadoEm: new Date() });
});

describe('Registro de liberação de adiantamento', () => {
  it('registra uma única liberação integral com ator e trilha auditável', async () => {
    await service.liberar('admin', 'adi', dto);
    expect(tx.solicitacaoAdiantamento.updateMany).toHaveBeenCalledWith({
      where: { id: 'adi', status: 'APROVADO', liberadoEm: null },
      data: { liberadoEm: expect.any(Date), liberadoPorId: 'admin', referenciaLiberacao: dto.referencia },
    });
    expect(tx.trilhaAuditoria.create).toHaveBeenCalledWith({ data: expect.objectContaining({
      acao: 'ADIANTAMENTO_LIBERADO', autorId: 'admin', entidadeId: 'adi',
      metadados: expect.objectContaining({ valorCentavos: 25050, referencia: dto.referencia }),
    }) });
  });
  it.each(['PENDENTE', 'REJEITADO'])('recusa liberação com status %s', async (status) => {
    tx.solicitacaoAdiantamento.findUnique.mockResolvedValue({ ...aprovado, status });
    await expect(service.liberar('admin', 'adi', dto)).rejects.toBeInstanceOf(ConflictException);
    expect(tx.solicitacaoAdiantamento.updateMany).not.toHaveBeenCalled();
  });
  it('recusa segunda liberação', async () => {
    tx.solicitacaoAdiantamento.findUnique.mockResolvedValue({ ...aprovado, liberadoEm: new Date() });
    await expect(service.liberar('admin', 'adi', dto)).rejects.toBeInstanceOf(ConflictException);
    expect(tx.trilhaAuditoria.create).not.toHaveBeenCalled();
  });
  it('recusa disputa concorrente sem registrar evento indevido', async () => {
    tx.solicitacaoAdiantamento.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.liberar('admin', 'adi', dto)).rejects.toBeInstanceOf(ConflictException);
    expect(tx.trilhaAuditoria.create).not.toHaveBeenCalled();
  });
  it('recusa período homologado', async () => {
    tx.fechamentoFinanceiro.findFirst.mockResolvedValue({ codigo: 'FEC-1' });
    await expect(service.liberar('admin', 'adi', dto)).rejects.toBeInstanceOf(UnprocessableEntityException);
    expect(tx.solicitacaoAdiantamento.updateMany).not.toHaveBeenCalled();
  });
  it('recusa ator que não é financeiro', async () => {
    tx.usuario.findUnique.mockResolvedValue({ ativo: true, papel: 'ADMIN_SISTEMA' });
    await expect(service.liberar('admin', 'adi', dto)).rejects.toBeInstanceOf(ForbiddenException);
    expect(tx.solicitacaoAdiantamento.updateMany).not.toHaveBeenCalled();
  });
  it('recusa liberação própria', async () => {
    tx.solicitacaoAdiantamento.findUnique.mockResolvedValue({ ...aprovado, solicitanteId: 'admin' });
    await expect(service.liberar('admin', 'adi', dto)).rejects.toBeInstanceOf(ForbiddenException);
  });
  it('recusa adiantamento inexistente', async () => {
    tx.solicitacaoAdiantamento.findUnique.mockResolvedValue(null);
    await expect(service.liberar('admin', 'adi', dto)).rejects.toBeInstanceOf(NotFoundException);
  });
  it('propaga falha de auditoria para abortar a transação', async () => {
    tx.trilhaAuditoria.create.mockRejectedValue(new Error('Auditoria indisponível'));
    await expect(service.liberar('admin', 'adi', dto)).rejects.toThrow('Auditoria indisponível');
    expect(tx.solicitacaoAdiantamento.findUniqueOrThrow).not.toHaveBeenCalled();
  });
  it('valida referência e ignora valor, data e ator enviados pelo cliente', () => {
    expect(validarLiberarAdiantamento({ ...dto, valorCentavos: 1, liberadoEm: '2020-01-01', usuarioId: 'outro' })).toEqual(dto);
    expect(() => validarLiberarAdiantamento({ referencia: 'curta' })).toThrow();
    expect(() => validarLiberarAdiantamento({ referencia: 'x'.repeat(256) })).toThrow();
  });
});
