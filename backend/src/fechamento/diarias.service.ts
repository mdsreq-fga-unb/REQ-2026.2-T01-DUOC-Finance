import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  Prisma,
  StatusDiaria,
  StatusFechamento,
  StatusRvt,
} from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { calcularValorDiaria, validarPercentual } from './calculo-financeiro.util.js';
import type {
  AtualizarComissaoDto,
  CriarVigenciaDiariaDto,
  DecidirDiariasDto,
} from './dto/fechamento.dto.js';
import { ACAO, ENTIDADE } from './fechamento.constants.js';
import { garantirPeriodoAberto } from './periodo-fechado.util.js';
import {
  dataIso,
  dataUtc,
  hojeOperacional,
  type PeriodoQuinzenal,
} from './periodo-quinzenal.util.js';
import { emTransacaoSerializavel } from './transacao.util.js';

type Tx = Prisma.TransactionClient;

export interface VigenciaDiariaResposta {
  id: string;
  categoria: string;
  valorCentavos: number;
  horasReferencia: number;
  vigenciaInicio: string;
  vigenciaFim: string | null;
  vigenteHoje: boolean;
  criadoPor: string;
  createdAt: string;
}

export interface ContratoComissaoResposta {
  id: string;
  codigo: string;
  nome: string;
  status: string;
  percentualComissao: string;
}

export interface DiariaResposta {
  status: StatusDiaria;
  categoria: string | null;
  horasReferencia: number | null;
  valorDiariaCentavos: number | null;
  quantidadeDiarias: string | null;
  valorCentavos: number;
  justificativa: string | null;
  decididoPor: string;
  decididoEm: string;
}

export interface RvtDiariaResposta {
  rvtId: string;
  colaboradorId: string;
  contrato: { id: string; codigo: string; nome: string };
  dataJornada: string;
  horasHomologadas: number;
  escopoExecutado: string;
  diaria: DiariaResposta | null;
}

export interface FilaDiariasResposta {
  periodo: PeriodoQuinzenal;
  /** Fechamento ativo (prévia ou homologado) da quinzena */
  fechamento: { id: string; codigo: string; status: StatusFechamento } | null;
  bloqueado: boolean;
  rvtsAguardandoGestor: number;
  apontamentos: RvtDiariaResposta[];
  /** Vigências que cobrem ao menos um dia da quinzena */
  categorias: VigenciaDiariaResposta[];
}

export interface OperadorFinanceiro {
  usuarioId: string;
  colaboradorId?: string;
}

const INCLUDE_TABELA = {
  criadoPor: { select: { email: true } },
} satisfies Prisma.TabelaDiariaTecnicaInclude;

type VigenciaComAutor = Prisma.TabelaDiariaTecnicaGetPayload<{ include: typeof INCLUDE_TABELA }>;

function mapearVigencia(v: VigenciaComAutor, hoje = hojeOperacional()): VigenciaDiariaResposta {
  const inicio = dataIso(v.vigenciaInicio);
  const fim = v.vigenciaFim ? dataIso(v.vigenciaFim) : null;
  return {
    id: v.id,
    categoria: v.categoria,
    valorCentavos: v.valorCentavos,
    horasReferencia: Number(v.horasReferencia),
    vigenciaInicio: inicio,
    vigenciaFim: fim,
    vigenteHoje: inicio <= hoje && (fim === null || hoje <= fim),
    criadoPor: v.criadoPor.email,
    createdAt: v.createdAt.toISOString(),
  };
}

function diaAnterior(data: string): string {
  const d = dataUtc(data);
  d.setUTCDate(d.getUTCDate() - 1);
  return dataIso(d);
}

function sobrepoe(aInicio: string, aFim: string | null, bInicio: string, bFim: string | null): boolean {
  return aInicio <= (bFim ?? '9999-12-31') && bInicio <= (aFim ?? '9999-12-31');
}

function rotuloVigencia(inicio: string, fim: string | null): string {
  const br = (d: string) => d.split('-').reverse().join('/');
  return fim ? `${br(inicio)} a ${br(fim)}` : `a partir de ${br(inicio)}`;
}

@Injectable()
export class DiariasService {
  constructor(private readonly prisma: PrismaService) {}

  // -------------------------------------------------------------------------
  // RF27 — tabela de valores de diárias técnicas
  // -------------------------------------------------------------------------

  async listarTabela(): Promise<VigenciaDiariaResposta[]> {
    const linhas = await this.prisma.tabelaDiariaTecnica.findMany({
      include: INCLUDE_TABELA,
      orderBy: [{ categoria: 'asc' }, { vigenciaInicio: 'desc' }],
    });
    const hoje = hojeOperacional();
    return linhas.map((l) => mapearVigencia(l, hoje));
  }

  /**
   * Cadastra uma vigência. Se a categoria tiver vigência em aberto iniciada
   * antes, ela é encerrada no dia anterior (atualização de valor); qualquer
   * outra sobreposição é recusada para que cada data tenha um único valor
   * vigente (RN25).
   */
  async criarVigencia(
    usuarioId: string,
    dto: CriarVigenciaDiariaDto,
  ): Promise<VigenciaDiariaResposta> {
    const criada = await emTransacaoSerializavel(this.prisma, async (tx) => {
      const existentes = await tx.tabelaDiariaTecnica.findMany({
        where: { categoria: { equals: dto.categoria, mode: 'insensitive' } },
        orderBy: { vigenciaInicio: 'asc' },
      });
      // Mantém a grafia já cadastrada para a categoria
      const categoria = existentes[0]?.categoria ?? dto.categoria;
      const novoFim = dto.vigenciaFim ?? null;

      for (const e of existentes) {
        const inicio = dataIso(e.vigenciaInicio);
        const fim = e.vigenciaFim ? dataIso(e.vigenciaFim) : null;
        if (!sobrepoe(inicio, fim, dto.vigenciaInicio, novoFim)) continue;

        const podeEncerrar = fim === null && inicio < dto.vigenciaInicio;
        if (!podeEncerrar) {
          throw new ConflictException(
            `A categoria "${categoria}" já tem valor vigente ${rotuloVigencia(inicio, fim)}. ` +
              'Cada data deve ter um único valor vigente (RN25).',
          );
        }
        const usadas = await tx.diariaTecnica.count({
          where: { tabelaId: e.id, dataJornada: { gte: dataUtc(dto.vigenciaInicio) } },
        });
        if (usadas > 0) {
          throw new ConflictException(
            `Já existem ${usadas} diária(s) aprovada(s) com o valor anterior ` +
              `${rotuloVigencia(dto.vigenciaInicio, null)}. ` +
              'Glose essas diárias antes de alterar a vigência.',
          );
        }
        const novoFimAnterior = diaAnterior(dto.vigenciaInicio);
        await tx.tabelaDiariaTecnica.update({
          where: { id: e.id },
          data: { vigenciaFim: dataUtc(novoFimAnterior) },
        });
        await tx.eventoFinanceiro.create({
          data: {
            entidade: ENTIDADE.TABELA_DIARIA,
            entidadeId: e.id,
            acao: ACAO.VIGENCIA_ENCERRADA,
            autorUsuarioId: usuarioId,
            dados: { categoria, vigenciaFim: novoFimAnterior },
          },
        });
      }

      const nova = await tx.tabelaDiariaTecnica.create({
        data: {
          categoria,
          valorCentavos: dto.valorCentavos,
          horasReferencia: dto.horasReferencia,
          vigenciaInicio: dataUtc(dto.vigenciaInicio),
          vigenciaFim: novoFim ? dataUtc(novoFim) : null,
          criadoPorId: usuarioId,
        },
        include: INCLUDE_TABELA,
      });
      await tx.eventoFinanceiro.create({
        data: {
          entidade: ENTIDADE.TABELA_DIARIA,
          entidadeId: nova.id,
          acao: ACAO.VIGENCIA_CRIADA,
          autorUsuarioId: usuarioId,
          dados: {
            categoria,
            valorCentavos: dto.valorCentavos,
            horasReferencia: dto.horasReferencia,
            vigenciaInicio: dto.vigenciaInicio,
            vigenciaFim: novoFim,
          },
        },
      });
      return nova;
    });
    return mapearVigencia(criada);
  }

  // -------------------------------------------------------------------------
  // RN31 — percentual de comissão por contrato
  // -------------------------------------------------------------------------

  async listarComissoes(): Promise<ContratoComissaoResposta[]> {
    const contratos = await this.prisma.contratoObra.findMany({
      select: { id: true, codigo: true, nome: true, status: true, percentualComissao: true },
      orderBy: { codigo: 'asc' },
    });
    return contratos.map((c) => ({
      ...c,
      percentualComissao: validarPercentual(c.percentualComissao),
    }));
  }

  async atualizarComissao(
    usuarioId: string,
    contratoId: string,
    dto: AtualizarComissaoDto,
  ): Promise<ContratoComissaoResposta> {
    return emTransacaoSerializavel(this.prisma, async (tx) => {
      const atual = await tx.contratoObra.findUnique({
        where: { id: contratoId },
        select: { percentualComissao: true },
      });
      if (!atual) throw new NotFoundException('Contrato não encontrado.');
      const anterior = validarPercentual(atual.percentualComissao);

      const contrato = await tx.contratoObra.update({
        where: { id: contratoId },
        data: { percentualComissao: dto.percentual },
        select: { id: true, codigo: true, nome: true, status: true, percentualComissao: true },
      });
      await tx.eventoFinanceiro.create({
        data: {
          entidade: ENTIDADE.CONTRATO,
          entidadeId: contratoId,
          acao: ACAO.COMISSAO_ALTERADA,
          autorUsuarioId: usuarioId,
          dados: { de: anterior, para: dto.percentual },
        },
      });
      return { ...contrato, percentualComissao: dto.percentual };
    });
  }

  // -------------------------------------------------------------------------
  // Aprovação de diárias (rota /diarias/aprovacao)
  // -------------------------------------------------------------------------

  async listarParaAprovacao(periodo: PeriodoQuinzenal): Promise<FilaDiariasResposta> {
    const intervalo = { gte: dataUtc(periodo.inicio), lte: dataUtc(periodo.fim) };
    const [fechamento, rvts, aguardandoGestor, vigencias] = await Promise.all([
      this.prisma.fechamentoFinanceiro.findFirst({
        where: {
          ano: periodo.ano,
          mes: periodo.mes,
          quinzena: periodo.quinzena,
          status: { in: [StatusFechamento.PREVIA, StatusFechamento.HOMOLOGADO] },
        },
        select: { id: true, codigo: true, status: true },
      }),
      this.prisma.rvt.findMany({
        where: { status: StatusRvt.HOMOLOGADO, dataJornada: intervalo },
        include: {
          contrato: { select: { id: true, codigo: true, nome: true } },
          diaria: {
            include: {
              tabela: { select: { categoria: true } },
              decididoPor: { select: { email: true } },
            },
          },
        },
        orderBy: [{ dataJornada: 'asc' }, { colaboradorId: 'asc' }, { createdAt: 'asc' }],
        take: 1000,
      }),
      this.prisma.rvt.count({
        where: { status: StatusRvt.PENDENTE, dataJornada: intervalo },
      }),
      this.prisma.tabelaDiariaTecnica.findMany({
        where: {
          vigenciaInicio: { lte: dataUtc(periodo.fim) },
          OR: [{ vigenciaFim: null }, { vigenciaFim: { gte: dataUtc(periodo.inicio) } }],
        },
        include: INCLUDE_TABELA,
        orderBy: [{ categoria: 'asc' }, { vigenciaInicio: 'asc' }],
      }),
    ]);

    const hoje = hojeOperacional();
    return {
      periodo,
      fechamento,
      bloqueado: fechamento?.status === StatusFechamento.HOMOLOGADO,
      rvtsAguardandoGestor: aguardandoGestor,
      categorias: vigencias.map((v) => mapearVigencia(v, hoje)),
      apontamentos: rvts.map((r) => ({
        rvtId: r.id,
        colaboradorId: r.colaboradorId,
        contrato: r.contrato,
        dataJornada: dataIso(r.dataJornada),
        horasHomologadas: Number(r.horasTrabalhadas),
        escopoExecutado: r.escopoExecutado,
        diaria: r.diaria
          ? {
              status: r.diaria.status,
              categoria: r.diaria.tabela?.categoria ?? null,
              horasReferencia: r.diaria.horasReferencia === null ? null : Number(r.diaria.horasReferencia),
              valorDiariaCentavos: r.diaria.valorDiariaCentavos,
              quantidadeDiarias:
                r.diaria.status === StatusDiaria.APROVADA &&
                r.diaria.horasReferencia !== null &&
                r.diaria.valorDiariaCentavos !== null
                  ? calcularValorDiaria({
                      horasHomologadas: r.diaria.horasHomologadas,
                      horasReferencia: r.diaria.horasReferencia,
                      valorDiariaCentavos: r.diaria.valorDiariaCentavos,
                    }).quantidadeDiarias
                  : null,
              valorCentavos: r.diaria.valorCentavos,
              justificativa: r.diaria.justificativa,
              decididoPor: r.diaria.decididoPor.email,
              decididoEm: r.diaria.decididoEm.toISOString(),
            }
          : null,
      })),
    };
  }

  /**
   * Aprova (aplicando o valor vigente da categoria na data da jornada, RN25)
   * ou glosa as diárias de RVTs homologados. Pode ser refeita enquanto a
   * quinzena não for homologada; depois disso só com estorno (RF21).
   */
  async decidir(
    operador: OperadorFinanceiro,
    dto: DecidirDiariasDto,
  ): Promise<{ processados: number; valorTotalCentavos: number }> {
    return emTransacaoSerializavel(this.prisma, async (tx) => {
      const rvts = await tx.rvt.findMany({
        where: { id: { in: dto.rvtIds } },
        select: {
          id: true,
          colaboradorId: true,
          contratoId: true,
          dataJornada: true,
          horasTrabalhadas: true,
          status: true,
          diaria: { select: { status: true, valorCentavos: true, tabelaId: true } },
        },
      });
      if (rvts.length !== dto.rvtIds.length) {
        throw new NotFoundException('Um ou mais apontamentos não foram encontrados.');
      }
      const naoHomologados = rvts.filter((r) => r.status !== StatusRvt.HOMOLOGADO);
      if (naoHomologados.length > 0) {
        throw new UnprocessableEntityException(
          'Somente apontamentos homologados pelo Gestor de Obras geram diária (RN05).',
        );
      }
      // RN16 — segregação de funções: ninguém aprova a própria diária
      if (operador.colaboradorId && rvts.some((r) => r.colaboradorId === operador.colaboradorId)) {
        throw new ForbiddenException('Você não pode decidir a diária do próprio apontamento (RN16).');
      }

      await this.garantirDatasAbertas(tx, rvts.map((r) => r.dataJornada));

      const vigencias =
        dto.decisao === 'APROVAR'
          ? await tx.tabelaDiariaTecnica.findMany({
              where: { categoria: { equals: dto.categoria, mode: 'insensitive' } },
            })
          : [];
      if (dto.decisao === 'APROVAR' && vigencias.length === 0) {
        throw new UnprocessableEntityException(`Categoria de diária "${dto.categoria}" não cadastrada (RF27).`);
      }

      let valorTotal = 0;
      const eventos: Prisma.EventoFinanceiroCreateManyInput[] = [];
      const semVigencia: string[] = [];

      for (const rvt of rvts) {
        const data = dataIso(rvt.dataJornada);
        let dados: Omit<Prisma.DiariaTecnicaUncheckedCreateInput, 'rvtId'>;

        if (dto.decisao === 'APROVAR') {
          const vigente = vigencias.find(
            (v) => dataIso(v.vigenciaInicio) <= data && (v.vigenciaFim === null || data <= dataIso(v.vigenciaFim)),
          );
          if (!vigente) {
            semVigencia.push(data.split('-').reverse().join('/'));
            continue;
          }
          const { valorCentavos } = calcularValorDiaria({
            horasHomologadas: rvt.horasTrabalhadas,
            horasReferencia: vigente.horasReferencia,
            valorDiariaCentavos: vigente.valorCentavos,
          });
          valorTotal += valorCentavos;
          dados = {
            colaboradorId: rvt.colaboradorId,
            contratoId: rvt.contratoId,
            dataJornada: rvt.dataJornada,
            tabelaId: vigente.id,
            status: StatusDiaria.APROVADA,
            horasHomologadas: rvt.horasTrabalhadas,
            horasReferencia: vigente.horasReferencia,
            valorDiariaCentavos: vigente.valorCentavos,
            valorCentavos,
            justificativa: null,
            decididoPorId: operador.usuarioId,
            decididoEm: new Date(),
          };
        } else {
          dados = {
            colaboradorId: rvt.colaboradorId,
            contratoId: rvt.contratoId,
            dataJornada: rvt.dataJornada,
            tabelaId: null,
            status: StatusDiaria.GLOSADA,
            horasHomologadas: rvt.horasTrabalhadas,
            horasReferencia: null,
            valorDiariaCentavos: null,
            valorCentavos: 0,
            justificativa: dto.justificativa ?? null,
            decididoPorId: operador.usuarioId,
            decididoEm: new Date(),
          };
        }

        await tx.diariaTecnica.upsert({
          where: { rvtId: rvt.id },
          create: { ...dados, rvtId: rvt.id },
          update: dados,
        });
        eventos.push({
          entidade: ENTIDADE.DIARIA,
          entidadeId: rvt.id,
          acao: dto.decisao === 'APROVAR' ? ACAO.DIARIA_APROVADA : ACAO.DIARIA_GLOSADA,
          autorUsuarioId: operador.usuarioId,
          justificativa: dto.justificativa ?? null,
          dados: {
            dataJornada: data,
            valorCentavos: dados.valorCentavos,
            tabelaId: dados.tabelaId ?? null,
            anterior: rvt.diaria
              ? { status: rvt.diaria.status, valorCentavos: rvt.diaria.valorCentavos, tabelaId: rvt.diaria.tabelaId }
              : null,
          },
        });
      }

      if (semVigencia.length > 0) {
        throw new UnprocessableEntityException(
          `A categoria "${dto.categoria}" não tem valor vigente em: ${[...new Set(semVigencia)].join(', ')} (RN25).`,
        );
      }
      await tx.eventoFinanceiro.createMany({ data: eventos });
      return { processados: rvts.length, valorTotalCentavos: valorTotal };
    });
  }

  private async garantirDatasAbertas(tx: Tx, datas: Date[]): Promise<void> {
    const unicas = [...new Set(datas.map(dataIso))];
    for (const data of unicas) {
      await garantirPeriodoAberto(tx, dataUtc(data), 'A diária');
    }
  }
}
