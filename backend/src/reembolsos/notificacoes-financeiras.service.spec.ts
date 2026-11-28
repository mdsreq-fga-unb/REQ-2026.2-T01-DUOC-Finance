import { NotFoundException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service.js';
import { NotificacoesFinanceirasService } from './notificacoes-financeiras.service.js';

function tabela() { return { findMany: vi.fn(), updateMany: vi.fn(), findFirst: vi.fn() }; }
const reembolsos = tabela(), adiantamentos = tabela();
const service = new NotificacoesFinanceirasService({ solicitacaoReembolso: reembolsos, solicitacaoAdiantamento: adiantamentos } as unknown as PrismaService);
beforeEach(() => {
  vi.resetAllMocks();
  reembolsos.findMany.mockResolvedValue([]);
  adiantamentos.findMany.mockResolvedValue([]);
});
describe('RN27 — notificações financeiras', () => {
  it('lista apenas decisões não lidas do titular e ordena pela data', async () => {
    reembolsos.findMany.mockResolvedValue([{ id: 'r', status: 'APROVADO', deliberadoEm: new Date('2026-11-27') }]);
    adiantamentos.findMany.mockResolvedValue([{ id: 'a', status: 'REJEITADO', deliberadoEm: new Date('2026-11-28') }]);
    const resultado = await service.listarNaoLidas('autor');
    expect(resultado.map(r => r.tipo)).toEqual(['adiantamento', 'reembolso']);
    for (const t of [reembolsos, adiantamentos]) {
      expect(t.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { solicitanteId: 'autor', notificacaoLidaEm: null, deliberadoEm: { not: null } } }));
    }
  });
  it.each(['reembolso', 'adiantamento'] as const)('marca como lida apenas a decisão do titular: %s', async tipo => {
    const t = tipo === 'reembolso' ? reembolsos : adiantamentos;
    t.updateMany.mockResolvedValue({ count: 1 });
    await expect(service.marcarLida('autor', tipo, 'id')).resolves.toEqual({ lida: true });
    expect(t.updateMany).toHaveBeenCalledWith({ where: { id: 'id', solicitanteId: 'autor', notificacaoLidaEm: null, deliberadoEm: { not: null } }, data: { notificacaoLidaEm: expect.any(Date) } });
  });
  it('não permite marcar decisão de outro solicitante ou solicitação pendente', async () => {
    adiantamentos.updateMany.mockResolvedValue({ count: 0 });
    adiantamentos.findFirst.mockResolvedValue(null);
    await expect(service.marcarLida('outro', 'adiantamento', 'id')).rejects.toBeInstanceOf(NotFoundException);
  });
  it('é idempotente quando a decisão já foi lida', async () => {
    reembolsos.updateMany.mockResolvedValue({ count: 0 });
    reembolsos.findFirst.mockResolvedValue({ id: 'id' });
    await expect(service.marcarLida('autor', 'reembolso', 'id')).resolves.toEqual({ lida: true });
  });
});
