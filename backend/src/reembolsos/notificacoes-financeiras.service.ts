import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export type TipoNotificacaoFinanceira = 'reembolso' | 'adiantamento';
const SELECT = { id: true, codigo: true, status: true, parecer: true, deliberadoEm: true } as const;

/** RN27: a decisão persistida é o evento de notificação; sem envio duplicado ou perda por falha de mensageria. */
@Injectable()
export class NotificacoesFinanceirasService {
  constructor(private readonly prisma: PrismaService) {}

  async listarNaoLidas(usuarioId: string) {
    const where = { solicitanteId: usuarioId, notificacaoLidaEm: null, deliberadoEm: { not: null } };
    const [reembolsos, adiantamentos] = await Promise.all([
      this.prisma.solicitacaoReembolso.findMany({ where, select: SELECT, orderBy: { deliberadoEm: 'desc' }, take: 100 }),
      this.prisma.solicitacaoAdiantamento.findMany({ where, select: SELECT, orderBy: { deliberadoEm: 'desc' }, take: 100 }),
    ]);
    return [
      ...reembolsos.map(item => ({ ...item, tipo: 'reembolso' as const })),
      ...adiantamentos.map(item => ({ ...item, tipo: 'adiantamento' as const })),
    ].sort((a, b) => (b.deliberadoEm?.getTime() ?? 0) - (a.deliberadoEm?.getTime() ?? 0)).slice(0, 100);
  }

  async marcarLida(usuarioId: string, tipo: TipoNotificacaoFinanceira, id: string) {
    const where = { id, solicitanteId: usuarioId, deliberadoEm: { not: null } };
    const filtro = { ...where, notificacaoLidaEm: null };
    const data = { notificacaoLidaEm: new Date() };
    const resultado = tipo === 'reembolso'
      ? await this.prisma.solicitacaoReembolso.updateMany({ where: filtro, data })
      : await this.prisma.solicitacaoAdiantamento.updateMany({ where: filtro, data });
    if (resultado.count === 0) {
      // Repetição da mesma operação é segura; não revela solicitações de terceiros.
      const existente = tipo === 'reembolso'
        ? await this.prisma.solicitacaoReembolso.findFirst({ where, select: { id: true } })
        : await this.prisma.solicitacaoAdiantamento.findFirst({ where, select: { id: true } });
      if (!existente) throw new NotFoundException('Notificação não encontrada.');
    }
    return { lida: true };
  }
}
