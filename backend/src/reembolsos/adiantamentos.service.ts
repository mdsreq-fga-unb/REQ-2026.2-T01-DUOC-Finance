import { ConflictException, ForbiddenException, Injectable, NotFoundException, Optional, UnprocessableEntityException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AuditoriaService } from '../auditoria/auditoria.service.js';
import { Prisma, StatusAdiantamento, StatusColaborador, StatusContratoObra } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { garantirPeriodoAberto } from '../fechamento/periodo-fechado.util.js';
import { dataUtc, hojeOperacional } from '../fechamento/periodo-quinzenal.util.js';
import { emTransacaoSerializavel } from '../fechamento/transacao.util.js';
import type { LiberarAdiantamentoDto } from './dto/liberar-adiantamento.dto.js';
import type { CriarAdiantamentoDto } from './dto/criar-adiantamento.dto.js';
import type { DeliberarReembolsoDto } from './dto/deliberar-reembolso.dto.js';

const SELECT = {
  id: true, codigo: true, justificativa: true, valorCentavos: true, status: true,
  parecer: true, deliberadoEm: true, createdAt: true,
  liberadoEm: true, referenciaLiberacao: true,
  solicitante: { select: { id: true, email: true } },
  contrato: { select: { id: true, codigo: true, nome: true } },
} satisfies Prisma.SolicitacaoAdiantamentoSelect;

// RN26: vínculo persistido entre a conta ativa, o colaborador ativo e a obra.
function filtroAlocacao(usuarioId: string): Prisma.ObraColaboradorWhereInput {
  return {
    colaborador: {
      status: StatusColaborador.ATIVO,
      usuario: { is: { id: usuarioId, ativo: true } },
    },
  };
}

@Injectable()
export class AdiantamentosService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly auditoria?: AuditoriaService,
  ) {}

  // RF28/RN26: o titular vem da sessão e a alocação é verificada no banco.
  async criar(usuarioId: string, dto: CriarAdiantamentoDto) {
    return this.prisma.$transaction(async (tx) => {
      const contrato = await tx.contratoObra.findUnique({ where: { id: dto.contratoId }, select: { status: true } });
      if (!contrato || contrato.status !== StatusContratoObra.ATIVO) {
        throw new UnprocessableEntityException('Selecione um contrato de obra ativo.');
      }
      const alocacao = await tx.obraColaborador.findFirst({
        where: { obraId: dto.contratoId, ...filtroAlocacao(usuarioId) },
        select: { obraId: true },
      });
      if (!alocacao) {
        throw new UnprocessableEntityException('Você precisa estar alocado neste contrato de obra como colaborador ativo (RN26).');
      }
      return tx.solicitacaoAdiantamento.create({
        data: { codigo: `ADI-${randomUUID().replaceAll('-', '').slice(0, 24).toUpperCase()}`,
          solicitanteId: usuarioId, contratoId: dto.contratoId,
          justificativa: dto.justificativa, valorCentavos: dto.valorCentavos },
        select: SELECT,
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  listarContratosElegiveis(usuarioId: string) {
    return this.prisma.contratoObra.findMany({
      where: {
        status: StatusContratoObra.ATIVO,
        colaboradores: { some: filtroAlocacao(usuarioId) },
      },
      select: { id: true, codigo: true, nome: true },
      orderBy: { nome: 'asc' },
    });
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

  // Registro de liberação integral após transferência efetivamente realizada fora do sistema.
  async liberar(usuarioId: string, id: string, dto: LiberarAdiantamentoDto) {
    return emTransacaoSerializavel(this.prisma, async (tx) => {
      const autor = await tx.usuario.findUnique({ where: { id: usuarioId },
        select: { email: true, papel: true, ativo: true } });
      if (!autor?.ativo || autor.papel !== 'ADMIN_FINANCEIRO') {
        throw new ForbiddenException('Somente o administrador financeiro pode registrar a liberação.');
      }
      const atual = await tx.solicitacaoAdiantamento.findUnique({ where: { id },
        select: { codigo: true, status: true, liberadoEm: true, solicitanteId: true, valorCentavos: true } });
      if (!atual) throw new NotFoundException('Adiantamento não encontrado.');
      if (atual.solicitanteId === usuarioId) throw new ForbiddenException('Não é permitido liberar o próprio adiantamento.');
      if (atual.status !== StatusAdiantamento.APROVADO || atual.liberadoEm) {
        throw new ConflictException('Somente adiantamentos aprovados e ainda não liberados podem ser liberados.');
      }
      const agora = new Date();
      await garantirPeriodoAberto(tx, dataUtc(hojeOperacional(agora)), 'A liberação');
      const resultado = await tx.solicitacaoAdiantamento.updateMany({
        where: { id, status: StatusAdiantamento.APROVADO, liberadoEm: null },
        data: { liberadoEm: agora, liberadoPorId: usuarioId, referenciaLiberacao: dto.referencia },
      });
      if (resultado.count !== 1) throw new ConflictException('Outra liberação já foi registrada.');
      // A mesma transação registra o desembolso e sua trilha; falha da auditoria cancela a operação.
      await tx.trilhaAuditoria.create({ data: {
        codigo: `EVT-${randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase()}`,
        modulo: 'ADIANTAMENTOS', acao: 'ADIANTAMENTO_LIBERADO', entidade: 'SolicitacaoAdiantamento',
        entidadeId: id, registro: `Liberação ${atual.codigo}`, antes: 'APROVADO', depois: 'LIBERADO',
        autorId: usuarioId, autorEmail: autor.email, autorPapel: autor.papel,
        metadados: { valorCentavos: atual.valorCentavos, referencia: dto.referencia, liberadoEm: agora.toISOString() },
      } });
      return tx.solicitacaoAdiantamento.findUniqueOrThrow({ where: { id }, select: SELECT });
    });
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
