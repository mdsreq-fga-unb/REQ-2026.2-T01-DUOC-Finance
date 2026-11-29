import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Prisma, StatusFechamento } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  apurarQuinzena,
  type ColaboradorApurado,
  type Pendencias,
} from './apuracao-quinzena.js';
import type {
  AtualizarValoresCargoDto,
  ConfirmarPresencasDto,
} from './dto/fechamento.dto.js';
import { ACAO, ENTIDADE, JUSTIFICATIVA_MIN_CARACTERES } from './fechamento.constants.js';
import { garantirPeriodoAberto } from './periodo-fechado.util.js';
import { dataUtc, type PeriodoQuinzenal } from './periodo-quinzenal.util.js';
import { emTransacaoSerializavel } from './transacao.util.js';

export interface CargoValoresResposta {
  id: string;
  funcao: string;
  setor: string;
  valorDiariaCentavos: number;
  valorDiaMesCentavos: number;
  colaboradoresAtivos: number;
}

export interface FilaPresencasResposta {
  periodo: PeriodoQuinzenal;
  diasUteis: number;
  /** Fechamento ativo (prévia ou homologado) da quinzena */
  fechamento: { id: string; codigo: string; status: StatusFechamento } | null;
  bloqueado: boolean;
  pendencias: Pendencias;
  colaboradores: ColaboradorApurado[];
}

export interface OperadorFinanceiro {
  usuarioId: string;
  colaboradorId?: string;
}

const SELECT_CARGO = {
  id: true,
  funcao: true,
  setor: true,
  valorDiariaCentavos: true,
  valorDiaMesCentavos: true,
  _count: { select: { colaboradores: { where: { status: 'ATIVO' } } } },
} satisfies Prisma.CargoSelect;

type CargoComContagem = Prisma.CargoGetPayload<{ select: typeof SELECT_CARGO }>;

function mapearCargo(c: CargoComContagem): CargoValoresResposta {
  return {
    id: c.id,
    funcao: c.funcao,
    setor: c.setor,
    valorDiariaCentavos: c.valorDiariaCentavos,
    valorDiaMesCentavos: c.valorDiaMesCentavos,
    colaboradoresAtivos: c._count.colaboradores,
  };
}

@Injectable()
export class DiariasService {
  constructor(private readonly prisma: PrismaService) {}

  // -------------------------------------------------------------------------
  // Valores por cargo (substitui a tabela de diárias com vigência)
  // -------------------------------------------------------------------------

  async listarCargos(): Promise<CargoValoresResposta[]> {
    const cargos = await this.prisma.cargo.findMany({
      select: SELECT_CARGO,
      orderBy: [{ setor: 'asc' }, { funcao: 'asc' }],
    });
    return cargos.map(mapearCargo);
  }

  /**
   * Altera valor_diaria / valor_dia_mes do cargo. Quinzenas homologadas não
   * mudam: o valor usado fica congelado na memória de cada item do lote.
   * Prévias abertas ficam desatualizadas e precisam ser geradas de novo.
   */
  async atualizarValoresCargo(
    usuarioId: string,
    cargoId: string,
    dto: AtualizarValoresCargoDto,
  ): Promise<CargoValoresResposta> {
    return emTransacaoSerializavel(this.prisma, async (tx) => {
      const atual = await tx.cargo.findUnique({ where: { id: cargoId }, select: SELECT_CARGO });
      if (!atual) throw new NotFoundException('Cargo não encontrado.');
      const cargo = await tx.cargo.update({ where: { id: cargoId }, data: dto, select: SELECT_CARGO });
      await tx.eventoFinanceiro.create({
        data: {
          entidade: ENTIDADE.CARGO,
          entidadeId: cargoId,
          acao: ACAO.VALORES_CARGO_ALTERADOS,
          autorUsuarioId: usuarioId,
          dados: {
            cargo: `${atual.funcao} (${atual.setor})`,
            de: {
              valorDiariaCentavos: atual.valorDiariaCentavos,
              valorDiaMesCentavos: atual.valorDiaMesCentavos,
            },
            para: {
              valorDiariaCentavos: cargo.valorDiariaCentavos,
              valorDiaMesCentavos: cargo.valorDiaMesCentavos,
            },
          },
        },
      });
      return mapearCargo(cargo);
    });
  }

  // -------------------------------------------------------------------------
  // Presença da quinzena (rota /diarias/aprovacao)
  // -------------------------------------------------------------------------

  async listarPresencas(periodo: PeriodoQuinzenal): Promise<FilaPresencasResposta> {
    const [fechamento, apuracao] = await Promise.all([
      this.prisma.fechamentoFinanceiro.findFirst({
        where: {
          ano: periodo.ano,
          mes: periodo.mes,
          quinzena: periodo.quinzena,
          status: { in: [StatusFechamento.PREVIA, StatusFechamento.HOMOLOGADO] },
        },
        select: { id: true, codigo: true, status: true },
      }),
      apurarQuinzena(this.prisma, periodo),
    ]);
    return {
      periodo,
      diasUteis: apuracao.diasUteis,
      fechamento,
      bloqueado: fechamento?.status === StatusFechamento.HOMOLOGADO,
      pendencias: apuracao.pendencias,
      colaboradores: apuracao.colaboradores,
    };
  }

  /**
   * Confirma a presença sugerida pelos RVTs ou a corrige com justificativa.
   * Pode ser refeita enquanto a quinzena não for homologada; depois disso só
   * com estorno (RF21).
   */
  async confirmarPresencas(
    operador: OperadorFinanceiro,
    dto: ConfirmarPresencasDto,
  ): Promise<{ processados: number }> {
    const { periodo, itens } = dto;
    return emTransacaoSerializavel(this.prisma, async (tx) => {
      await garantirPeriodoAberto(tx, dataUtc(periodo.inicio), 'A presença');

      // RN16 — segregação de funções: ninguém confirma a própria presença
      if (operador.colaboradorId && itens.some((i) => i.colaboradorId === operador.colaboradorId)) {
        throw new ForbiddenException('Você não pode confirmar a sua própria presença (RN16).');
      }

      const ids = itens.map((i) => i.colaboradorId);
      const existentes = await tx.colaborador.findMany({ where: { id: { in: ids } }, select: { id: true } });
      if (existentes.length !== ids.length) {
        throw new NotFoundException('Um ou mais colaboradores não foram encontrados.');
      }

      const apuracao = await apurarQuinzena(tx, periodo);
      const sugeridaPorId = new Map(apuracao.colaboradores.map((c) => [c.colaboradorId, c]));

      const semJustificativa: string[] = [];
      const eventos: Prisma.EventoFinanceiroCreateManyInput[] = [];
      for (const item of itens) {
        const apurado = sugeridaPorId.get(item.colaboradorId);
        const sugerida = apurado?.presencaSugerida ?? 0;
        const corrigida = item.dias !== sugerida;
        if (corrigida && (item.justificativa?.length ?? 0) < JUSTIFICATIVA_MIN_CARACTERES) {
          semJustificativa.push(apurado?.nome ?? item.colaboradorId);
          continue;
        }
        const dados = {
          diasSugeridos: sugerida,
          dias: item.dias,
          justificativa: corrigida ? item.justificativa! : null,
          confirmadoPorId: operador.usuarioId,
          confirmadoEm: new Date(),
        };
        await tx.presencaQuinzenal.upsert({
          where: {
            colaboradorId_ano_mes_quinzena: {
              colaboradorId: item.colaboradorId,
              ano: periodo.ano,
              mes: periodo.mes,
              quinzena: periodo.quinzena,
            },
          },
          create: {
            ...dados,
            colaboradorId: item.colaboradorId,
            ano: periodo.ano,
            mes: periodo.mes,
            quinzena: periodo.quinzena,
          },
          update: dados,
        });
        eventos.push({
          entidade: ENTIDADE.PRESENCA,
          entidadeId: item.colaboradorId,
          acao: corrigida ? ACAO.PRESENCA_CORRIGIDA : ACAO.PRESENCA_CONFIRMADA,
          autorUsuarioId: operador.usuarioId,
          justificativa: dados.justificativa,
          dados: {
            ano: periodo.ano,
            mes: periodo.mes,
            quinzena: periodo.quinzena,
            diasSugeridos: sugerida,
            dias: item.dias,
            anterior: apurado?.presenca?.dias ?? null,
          },
        });
      }

      if (semJustificativa.length > 0) {
        throw new UnprocessableEntityException(
          `Corrigir a presença sugerida exige justificativa com ao menos ${JUSTIFICATIVA_MIN_CARACTERES} ` +
            `caracteres: ${semJustificativa.join(', ')}.`,
        );
      }
      await tx.eventoFinanceiro.createMany({ data: eventos });
      return { processados: itens.length };
    });
  }
}
