import { ConflictException, Injectable, NotFoundException, Optional, ServiceUnavailableException, UnprocessableEntityException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AuditoriaService } from '../auditoria/auditoria.service.js';
import { Prisma, StatusAdiantamento, StatusContratoObra } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CriarAdiantamentoDto } from './dto/criar-adiantamento.dto.js';
import type { DeliberarReembolsoDto } from './dto/deliberar-reembolso.dto.js';

const SELECT = {
  id: true, codigo: true, justificativa: true, valorCentavos: true, status: true,
  parecer: true, deliberadoEm: true, createdAt: true,
  solicitante: { select: { id: true, email: true } },
  contrato: { select: { id: true, codigo: true, nome: true } },
} satisfies Prisma.SolicitacaoAdiantamentoSelect;

@Injectable()
export class AdiantamentosService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly auditoria?: AuditoriaService,
  ) {}

  // RF28: o titular vem exclusivamente da sessão. RN26 ainda depende do cadastro de alocação.
  async criar(usuarioId: string, dto: CriarAdiantamentoDto) {
    return this.prisma.$transaction(async (tx) => {
      const contrato = await tx.contratoObra.findUnique({ where: { id: dto.contratoId }, select: { status: true } });
      if (!contrato || contrato.status !== StatusContratoObra.ATIVO) {
        throw new UnprocessableEntityException('Selecione um contrato de obra ativo.');
      }
      // TODO(#208/#211): substituir o modo de teste por consulta de alocação real (RN26).
      // Sem a fonte de alocação, não autorizar criação fora de desenvolvimento explicitamente habilitado.
      if (process.env.NODE_ENV !== 'development' || process.env.ADIANTAMENTOS_TESTE_LOCAL !== 'true') {
        throw new ServiceUnavailableException('Validação de alocação do colaborador ainda indisponível.');
      }
      return tx.solicitacaoAdiantamento.create({
        data: { codigo: `ADI-${randomUUID().replaceAll('-', '').slice(0, 24).toUpperCase()}`,
          solicitanteId: usuarioId, contratoId: dto.contratoId,
          justificativa: dto.justificativa, valorCentavos: dto.valorCentavos },
        select: SELECT,
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  listarMeus(usuarioId: string) {
    return this.prisma.solicitacaoAdiantamento.findMany({ where: { solicitanteId: usuarioId },
      select: SELECT, orderBy: { createdAt: 'desc' }, take: 100 });
  }

  async listarAdministrativo() {
    // Totais globais: não dependem do limite de registros exibidos na tabela.
    return this.prisma.$transaction(async (tx) => {
      const registros = await tx.solicitacaoAdiantamento.findMany({ select: SELECT, orderBy: { createdAt: 'desc' }, take: 100 });
      const totais = await tx.solicitacaoAdiantamento.groupBy({ by: ['status'], _sum: { valorCentavos: true }, _count: { _all: true } });
      return { registros, totais: totais.map(t => ({ status: t.status, valorCentavos: t._sum.valorCentavos ?? 0, quantidade: t._count._all })) };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  }

  // RF29: transição atômica; aprovação não representa desembolso efetivo.
  async deliberar(usuarioId: string, id: string, dto: DeliberarReembolsoDto) {
    return this.prisma.$transaction(async (tx) => {
      const atual = await tx.solicitacaoAdiantamento.findUnique({ where: { id }, select: { status: true } });
      if (!atual) throw new NotFoundException('Adiantamento não encontrado.');
      if (atual.status !== StatusAdiantamento.PENDENTE) throw new ConflictException('Adiantamento já deliberado.');
      const resultado = await tx.solicitacaoAdiantamento.updateMany({
        where: { id, status: StatusAdiantamento.PENDENTE },
        data: { status: dto.decisao === 'APROVAR' ? StatusAdiantamento.APROVADO : StatusAdiantamento.REJEITADO,
          parecer: dto.parecer, deliberadoPorId: usuarioId, deliberadoEm: new Date() },
      });
      if (resultado.count !== 1) throw new ConflictException('Outra decisão já foi registrada.');
      const atualizado = await tx.solicitacaoAdiantamento.findUniqueOrThrow({ where: { id }, select: SELECT });
      await this.auditoria?.registrar({
        modulo: 'ADIANTAMENTOS',
        acao: dto.decisao === 'APROVAR' ? 'ADIANTAMENTO_APROVADO' : 'ADIANTAMENTO_REJEITADO',
        entidade: 'SolicitacaoAdiantamento',
        entidadeId: id,
        registro: `Deliberação ${atualizado.codigo}`,
        antes: 'PENDENTE',
        depois: atualizado.status,
        motivo: dto.parecer,
        autorId: usuarioId,
        metadados: { valorCentavos: atualizado.valorCentavos },
      });
      return atualizado;
    });
  }
}
