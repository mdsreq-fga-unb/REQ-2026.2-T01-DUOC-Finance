import { ConflictException, ForbiddenException, Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Prisma, StatusAdiantamento, StatusReembolso } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { garantirPeriodoAberto } from '../fechamento/periodo-fechado.util.js';
import { dataIso, hojeOperacional } from '../fechamento/periodo-quinzenal.util.js';
import { emTransacaoSerializavel } from '../fechamento/transacao.util.js';
import type { VincularAdiantamentoDto } from './dto/vincular-adiantamento.dto.js';

type Cliente = Prisma.TransactionClient | PrismaService;

const REEMBOLSO = {
  id: true, codigo: true, status: true, solicitanteId: true, contratoId: true,
  valorAprovadoCentavos: true, comprovanteHashSha256: true, dataDespesa: true,
  adiantamentoId: true, abatimentoCentavos: true,
  adiantamento: { select: { id: true, codigo: true } },
} satisfies Prisma.SolicitacaoReembolsoSelect;

type Despesa = Prisma.SolicitacaoReembolsoGetPayload<{ select: typeof REEMBOLSO }>;

function exigirDespesaAprovada(r: Despesa): number {
  if (r.status !== StatusReembolso.APROVADO || !r.comprovanteHashSha256 || !r.valorAprovadoCentavos || r.valorAprovadoCentavos <= 0) {
    throw new UnprocessableEntityException('Somente despesas aprovadas com comprovante fiscal podem receber abatimento (RN08).');
  }
  return r.valorAprovadoCentavos;
}

@Injectable()
export class PrestacaoAdiantamentoService {
  constructor(private readonly prisma: PrismaService) {}

  private async despesa(cliente: Cliente, id: string) {
    const r = await cliente.solicitacaoReembolso.findUnique({ where: { id }, select: REEMBOLSO });
    if (!r) throw new NotFoundException('Reembolso não encontrado.');
    return r;
  }

  // A lista é apenas informativa; a gravação revalida saldo, data, titularidade e período.
  async consultar(reembolsoId: string) {
    const r = await this.despesa(this.prisma, reembolsoId);
    const bruto = exigirDespesaAprovada(r);
    if (r.adiantamento) {
      return { brutoCentavos: bruto, vinculo: { ...r.adiantamento, abatimentoCentavos: r.abatimentoCentavos }, opcoes: [] };
    }
    await garantirPeriodoAberto(this.prisma, r.dataDespesa, 'A despesa');
    const registros = await this.prisma.solicitacaoAdiantamento.findMany({
      where: { solicitanteId: r.solicitanteId, contratoId: r.contratoId,
        status: StatusAdiantamento.APROVADO, liberadoEm: { not: null } },
      select: { id: true, codigo: true, valorCentavos: true, liberadoEm: true,
        reembolsos: { select: { abatimentoCentavos: true } } },
      orderBy: { liberadoEm: 'asc' },
    });
    const opcoes = registros.filter(a => a.liberadoEm && hojeOperacional(a.liberadoEm) <= dataIso(r.dataDespesa))
      .map(a => ({ id: a.id, codigo: a.codigo,
        saldoCentavos: a.valorCentavos - a.reembolsos.reduce((s, x) => s + x.abatimentoCentavos, 0) }))
      .filter(a => a.saldoCentavos > 0);
    return { brutoCentavos: bruto, vinculo: null, opcoes };
  }

  async vincular(usuarioId: string, reembolsoId: string, dto: VincularAdiantamentoDto) {
    return emTransacaoSerializavel(this.prisma, async tx => {
      const autor = await tx.usuario.findUnique({ where: { id: usuarioId }, select: { ativo: true, email: true, papel: true } });
      if (!autor?.ativo || autor.papel !== 'ADMIN_FINANCEIRO') throw new ForbiddenException('Apenas o administrador financeiro pode vincular despesas.');
      const r = await this.despesa(tx, reembolsoId);
      if (r.solicitanteId === usuarioId) throw new ForbiddenException('Não é permitido vincular a própria despesa.');
      const bruto = exigirDespesaAprovada(r);
      if (r.adiantamentoId) throw new ConflictException('Esta despesa já possui um adiantamento vinculado.');
      await garantirPeriodoAberto(tx, r.dataDespesa, 'A despesa');
      const a = await tx.solicitacaoAdiantamento.findUnique({ where: { id: dto.adiantamentoId },
        select: { id: true, codigo: true, solicitanteId: true, contratoId: true, status: true, liberadoEm: true, valorCentavos: true } });
      if (!a || a.solicitanteId !== r.solicitanteId || a.contratoId !== r.contratoId ||
          a.status !== StatusAdiantamento.APROVADO || !a.liberadoEm || hojeOperacional(a.liberadoEm) > dataIso(r.dataDespesa)) {
        throw new UnprocessableEntityException('O adiantamento deve estar liberado, pertencer à mesma conta e contrato e não ser posterior à despesa.');
      }
      const agregado = await tx.solicitacaoReembolso.aggregate({ where: { adiantamentoId: a.id }, _sum: { abatimentoCentavos: true } });
      const saldo = a.valorCentavos - (agregado._sum.abatimentoCentavos ?? 0);
      if (!Number.isSafeInteger(dto.abatimentoCentavos) || dto.abatimentoCentavos <= 0 || dto.abatimentoCentavos > bruto || dto.abatimentoCentavos > saldo) {
        throw new UnprocessableEntityException('Abatimento superior ao valor aprovado ou ao saldo disponível, ou valor inválido.');
      }
      const atualizado = await tx.solicitacaoReembolso.updateMany({
        where: { id: r.id, status: StatusReembolso.APROVADO, adiantamentoId: null },
        data: { adiantamentoId: a.id, abatimentoCentavos: dto.abatimentoCentavos },
      });
      if (atualizado.count !== 1) throw new ConflictException('A despesa foi vinculada por outra operação.');
      await tx.trilhaAuditoria.create({ data: {
        codigo: `EVT-${randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase()}`,
        modulo: 'ADIANTAMENTOS', acao: 'ADIANTAMENTO_VINCULADO_REEMBOLSO', entidade: 'SolicitacaoReembolso',
        entidadeId: r.id, registro: `Vínculo ${r.codigo} / ${a.codigo}`, antes: 'SEM_VINCULO', depois: a.codigo,
        motivo: dto.justificativa, autorId: usuarioId, autorEmail: autor.email, autorPapel: autor.papel,
        metadados: { adiantamentoId: a.id, brutoCentavos: bruto, abatimentoCentavos: dto.abatimentoCentavos,
          liquidoCentavos: bruto - dto.abatimentoCentavos, saldoAdiantamentoCentavos: saldo - dto.abatimentoCentavos },
      } });
      return { brutoCentavos: bruto, vinculo: { id: a.id, codigo: a.codigo, abatimentoCentavos: dto.abatimentoCentavos }, opcoes: [] };
    });
  }
}
