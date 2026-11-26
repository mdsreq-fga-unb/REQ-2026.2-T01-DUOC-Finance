import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  Prisma,
  StatusDiaria,
  StatusFechamento,
  StatusReembolso,
  StatusRvt,
  TipoItemFechamento,
} from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  consolidarFechamento,
  decimalParaInteiro,
  inteiroParaDecimal,
  somarCentavos,
  type Consolidacao,
} from './calculo-financeiro.util.js';
import type { EstornarFechamentoDto, HomologarFechamentoDto } from './dto/fechamento.dto.js';
import { ACAO, ENTIDADE } from './fechamento.constants.js';
import {
  codigoFechamento,
  dataIso,
  dataUtc,
  periodoQuinzenal,
  quinzenaEncerrada,
  rotuloPeriodo,
  type PeriodoQuinzenal,
  type Quinzena,
} from './periodo-quinzenal.util.js';
import { emTransacaoSerializavel } from './transacao.util.js';

type Tx = Prisma.TransactionClient;
type Cliente = Tx | PrismaService;

export interface Pendencias {
  /** RVTs aguardando o Gestor de Obras (RF32) */
  rvtsAguardandoGestor: number;
  /** RVTs homologados sem decisão de diária */
  diariasSemDecisao: number;
  /** Reembolsos aguardando deliberação (RF08) */
  reembolsosPendentes: number;
  total: number;
}

export interface ItemFechamentoResposta {
  id: string;
  tipo: TipoItemFechamento;
  beneficiario: string;
  contratoId: string;
  contratoCodigo: string;
  rvtId: string | null;
  reembolsoId: string | null;
  referencia: string | null;
  descricao: string;
  memoria: Prisma.JsonValue;
  valorCentavos: number;
}

export interface ResumoBeneficiario {
  beneficiario: string;
  diarias: number;
  horasHomologadas: string;
  quantidadeDiarias: string;
  diariasCentavos: number;
  comissoesCentavos: number;
  reembolsosCentavos: number;
  totalCentavos: number;
}

export interface EventoFechamentoResposta {
  acao: string;
  autor: string;
  justificativa: string | null;
  dados: Prisma.JsonValue;
  ocorridoEm: string;
}

export interface FechamentoResumo {
  id: string;
  codigo: string;
  ano: number;
  mes: number;
  quinzena: number;
  versao: number;
  periodoInicio: string;
  periodoFim: string;
  status: StatusFechamento;
  totais: {
    diariasCentavos: number;
    comissoesCentavos: number;
    reembolsosCentavos: number;
    geralCentavos: number;
  };
  hashItens: string;
  geradoPor: string;
  geradoEm: string;
  homologadoPor: string | null;
  homologadoEm: string | null;
  estornadoPor: string | null;
  estornadoEm: string | null;
  justificativaEstorno: string | null;
}

export interface FechamentoDetalhe extends FechamentoResumo {
  itens: ItemFechamentoResposta[];
  resumoPorBeneficiario: ResumoBeneficiario[];
  eventos: EventoFechamentoResposta[];
}

export interface QuinzenaResposta {
  periodo: PeriodoQuinzenal;
  rotulo: string;
  encerrada: boolean;
  pendencias: Pendencias;
  ativo: FechamentoDetalhe | null;
  /** Lotes estornados preservados (RF21) */
  historico: FechamentoResumo[];
}

const INCLUDE_RESUMO = {
  geradoPor: { select: { email: true } },
  homologadoPor: { select: { email: true } },
  estornadoPor: { select: { email: true } },
} satisfies Prisma.FechamentoFinanceiroInclude;

const INCLUDE_DETALHE = {
  ...INCLUDE_RESUMO,
  itens: true,
} satisfies Prisma.FechamentoFinanceiroInclude;

type FechamentoComAutores = Prisma.FechamentoFinanceiroGetPayload<{ include: typeof INCLUDE_RESUMO }>;
type FechamentoCompleto = Prisma.FechamentoFinanceiroGetPayload<{ include: typeof INCLUDE_DETALHE }>;

const ORDEM_TIPO: Record<TipoItemFechamento, number> = { DIARIA: 0, COMISSAO: 1, REEMBOLSO: 2 };

function periodoDoLote(f: { ano: number; mes: number; quinzena: number }): PeriodoQuinzenal {
  return periodoQuinzenal(f.ano, f.mes, f.quinzena as Quinzena);
}

function mapearResumo(f: FechamentoComAutores): FechamentoResumo {
  return {
    id: f.id,
    codigo: f.codigo,
    ano: f.ano,
    mes: f.mes,
    quinzena: f.quinzena,
    versao: f.versao,
    periodoInicio: dataIso(f.periodoInicio),
    periodoFim: dataIso(f.periodoFim),
    status: f.status,
    totais: {
      diariasCentavos: f.totalDiariasCentavos,
      comissoesCentavos: f.totalComissoesCentavos,
      reembolsosCentavos: f.totalReembolsosCentavos,
      geralCentavos: f.totalGeralCentavos,
    },
    hashItens: f.hashItens,
    geradoPor: f.geradoPor.email,
    geradoEm: f.geradoEm.toISOString(),
    homologadoPor: f.homologadoPor?.email ?? null,
    homologadoEm: f.homologadoEm?.toISOString() ?? null,
    estornadoPor: f.estornadoPor?.email ?? null,
    estornadoEm: f.estornadoEm?.toISOString() ?? null,
    justificativaEstorno: f.justificativaEstorno,
  };
}

/** Memória por pessoa: horas, frações de diária e totais exatos */
export function resumirPorBeneficiario(
  itens: readonly Pick<ItemFechamentoResposta, 'tipo' | 'beneficiario' | 'memoria' | 'valorCentavos'>[],
): ResumoBeneficiario[] {
  const grupos = new Map<
    string,
    { diarias: number; centiHoras: bigint; quantidade: bigint; valores: Record<TipoItemFechamento, number[]> }
  >();
  for (const item of itens) {
    const g = grupos.get(item.beneficiario) ?? {
      diarias: 0,
      centiHoras: 0n,
      quantidade: 0n,
      valores: { DIARIA: [], COMISSAO: [], REEMBOLSO: [] },
    };
    g.valores[item.tipo].push(item.valorCentavos);
    if (item.tipo === 'DIARIA') {
      const memoria = item.memoria as Record<string, string>;
      g.diarias += 1;
      g.centiHoras += decimalParaInteiro(memoria.horasHomologadas, 2);
      g.quantidade += decimalParaInteiro(memoria.quantidadeDiarias, 4);
    }
    grupos.set(item.beneficiario, g);
  }
  return [...grupos.entries()]
    .map(([beneficiario, g]) => {
      const diariasCentavos = somarCentavos(g.valores.DIARIA);
      const comissoesCentavos = somarCentavos(g.valores.COMISSAO);
      const reembolsosCentavos = somarCentavos(g.valores.REEMBOLSO);
      return {
        beneficiario,
        diarias: g.diarias,
        horasHomologadas: inteiroParaDecimal(g.centiHoras, 2),
        quantidadeDiarias: inteiroParaDecimal(g.quantidade, 4),
        diariasCentavos,
        comissoesCentavos,
        reembolsosCentavos,
        totalCentavos: somarCentavos([diariasCentavos, comissoesCentavos, reembolsosCentavos]),
      };
    })
    .sort((a, b) => a.beneficiario.localeCompare(b.beneficiario));
}

@Injectable()
export class FechamentoService {
  constructor(private readonly prisma: PrismaService) {}

  async listar(): Promise<FechamentoResumo[]> {
    const lotes = await this.prisma.fechamentoFinanceiro.findMany({
      include: INCLUDE_RESUMO,
      orderBy: [{ periodoInicio: 'desc' }, { versao: 'desc' }],
      take: 100,
    });
    return lotes.map(mapearResumo);
  }

  async detalhar(id: string): Promise<FechamentoDetalhe> {
    const lote = await this.prisma.fechamentoFinanceiro.findUnique({
      where: { id },
      include: INCLUDE_DETALHE,
    });
    if (!lote) throw new NotFoundException('Fechamento não encontrado.');
    return this.mapearDetalhe(this.prisma, lote);
  }

  /** Painel da quinzena: lote ativo, pendências e versões estornadas */
  async consultarQuinzena(periodo: PeriodoQuinzenal): Promise<QuinzenaResposta> {
    const [lotes, pendencias] = await Promise.all([
      this.prisma.fechamentoFinanceiro.findMany({
        where: { ano: periodo.ano, mes: periodo.mes, quinzena: periodo.quinzena },
        include: INCLUDE_DETALHE,
        orderBy: { versao: 'desc' },
      }),
      this.contarPendencias(this.prisma, periodo),
    ]);
    const ativo = lotes.find((l) => l.status !== StatusFechamento.ESTORNADO);
    return {
      periodo,
      rotulo: rotuloPeriodo(periodo),
      encerrada: quinzenaEncerrada(periodo),
      pendencias,
      ativo: ativo ? await this.mapearDetalhe(this.prisma, ativo) : null,
      historico: lotes.filter((l) => l.status === StatusFechamento.ESTORNADO).map(mapearResumo),
    };
  }

  /**
   * RF05 — gera (ou atualiza) a prévia da quinzena só com RVTs homologados
   * (RN05) cujas diárias foram aprovadas, comissões do contrato (RN31) e
   * reembolsos aprovados com comprovante (RN08).
   */
  async gerarPrevia(usuarioId: string, periodo: PeriodoQuinzenal): Promise<FechamentoDetalhe> {
    const id = await emTransacaoSerializavel(this.prisma, async (tx) => {
      const ativo = await tx.fechamentoFinanceiro.findFirst({
        where: {
          ano: periodo.ano,
          mes: periodo.mes,
          quinzena: periodo.quinzena,
          status: { in: [StatusFechamento.PREVIA, StatusFechamento.HOMOLOGADO] },
        },
        select: { id: true, codigo: true, status: true, hashItens: true, totalGeralCentavos: true },
      });
      if (ativo?.status === StatusFechamento.HOMOLOGADO) {
        throw new ConflictException(
          `A quinzena já foi homologada no fechamento ${ativo.codigo}. Estorne-o para gerar nova prévia (RF21).`,
        );
      }

      const consolidacao = await this.consolidar(tx, periodo);
      const itens = consolidacao.itens.map((i) => ({
        tipo: i.tipo,
        beneficiario: i.beneficiario,
        contratoId: i.contratoId,
        contratoCodigo: i.contratoCodigo,
        rvtId: i.rvtId,
        reembolsoId: i.reembolsoId,
        referencia: i.referencia ? dataUtc(i.referencia) : null,
        descricao: i.descricao.slice(0, 255),
        memoria: i.memoria,
        valorCentavos: i.valorCentavos,
      }));
      const totais = {
        totalDiariasCentavos: consolidacao.totais.diariasCentavos,
        totalComissoesCentavos: consolidacao.totais.comissoesCentavos,
        totalReembolsosCentavos: consolidacao.totais.reembolsosCentavos,
        totalGeralCentavos: consolidacao.totais.geralCentavos,
        hashItens: consolidacao.hashItens,
      };

      if (ativo) {
        await tx.fechamentoItem.deleteMany({ where: { fechamentoId: ativo.id } });
        await tx.fechamentoFinanceiro.update({
          where: { id: ativo.id },
          data: {
            ...totais,
            geradoPorId: usuarioId,
            geradoEm: new Date(),
            itens: { createMany: { data: itens } },
          },
        });
        await this.registrarEvento(tx, ativo.id, usuarioId, ACAO.PREVIA_ATUALIZADA, null, {
          hashAnterior: ativo.hashItens,
          totalAnteriorCentavos: ativo.totalGeralCentavos,
          hashItens: consolidacao.hashItens,
          totalGeralCentavos: consolidacao.totais.geralCentavos,
          itens: itens.length,
        });
        return ativo.id;
      }

      const ultima = await tx.fechamentoFinanceiro.aggregate({
        where: { ano: periodo.ano, mes: periodo.mes, quinzena: periodo.quinzena },
        _max: { versao: true },
      });
      const versao = (ultima._max.versao ?? 0) + 1;
      const criado = await tx.fechamentoFinanceiro.create({
        data: {
          codigo: codigoFechamento(periodo, versao),
          ano: periodo.ano,
          mes: periodo.mes,
          quinzena: periodo.quinzena,
          versao,
          periodoInicio: dataUtc(periodo.inicio),
          periodoFim: dataUtc(periodo.fim),
          status: StatusFechamento.PREVIA,
          ...totais,
          geradoPorId: usuarioId,
          itens: { createMany: { data: itens } },
        },
        select: { id: true },
      });
      await this.registrarEvento(tx, criado.id, usuarioId, ACAO.PREVIA_GERADA, null, {
        versao,
        hashItens: consolidacao.hashItens,
        totalGeralCentavos: consolidacao.totais.geralCentavos,
        itens: itens.length,
      });
      return criado.id;
    }, 'Outra prévia desta quinzena foi gerada ao mesmo tempo. Atualize a página.');
    return this.detalhar(id);
  }

  /**
   * RF06 — homologa exatamente a prévia conferida: recalcula o lote na
   * mesma transação e recusa se algo mudou desde a prévia. Depois disso, o
   * período fica travado para RVTs, diárias e reembolsos.
   */
  async homologar(
    usuarioId: string,
    id: string,
    dto: HomologarFechamentoDto,
    agora = new Date(),
  ): Promise<FechamentoDetalhe> {
    await emTransacaoSerializavel(this.prisma, async (tx) => {
      const lote = await tx.fechamentoFinanceiro.findUnique({
        where: { id },
        select: { status: true, hashItens: true, ano: true, mes: true, quinzena: true },
      });
      if (!lote) throw new NotFoundException('Fechamento não encontrado.');
      if (lote.status !== StatusFechamento.PREVIA) {
        throw new ConflictException('Somente prévias podem ser homologadas.');
      }
      const periodo = periodoDoLote(lote);
      if (!quinzenaEncerrada(periodo, agora)) {
        throw new UnprocessableEntityException(
          `A ${rotuloPeriodo(periodo)} ainda não terminou; homologue após o último dia.`,
        );
      }

      const pendencias = await this.contarPendencias(tx, periodo);
      if (pendencias.total > 0) {
        throw new UnprocessableEntityException(
          'Há pendências na quinzena: ' +
            [
              pendencias.rvtsAguardandoGestor && `${pendencias.rvtsAguardandoGestor} RVT(s) aguardando o gestor`,
              pendencias.diariasSemDecisao && `${pendencias.diariasSemDecisao} diária(s) sem aprovação`,
              pendencias.reembolsosPendentes && `${pendencias.reembolsosPendentes} reembolso(s) sem deliberação`,
            ]
              .filter(Boolean)
              .join(', ') +
            '. Resolva-as e gere a prévia novamente.',
        );
      }

      const consolidacao = await this.consolidar(tx, periodo);
      if (dto.hashItens !== lote.hashItens || consolidacao.hashItens !== lote.hashItens) {
        throw new ConflictException(
          'A prévia está desatualizada: os dados da quinzena mudaram desde a conferência. Gere a prévia novamente.',
        );
      }

      const { count } = await tx.fechamentoFinanceiro.updateMany({
        where: { id, status: StatusFechamento.PREVIA },
        data: { status: StatusFechamento.HOMOLOGADO, homologadoPorId: usuarioId, homologadoEm: agora },
      });
      if (count !== 1) throw new ConflictException('O fechamento já foi homologado por outra operação.');

      await this.registrarEvento(tx, id, usuarioId, ACAO.HOMOLOGADO, null, {
        hashItens: lote.hashItens,
        totais: { ...consolidacao.totais },
      });
    });
    return this.detalhar(id);
  }

  /**
   * RF21 — estorna um lote homologado com justificativa. O lote original
   * permanece preservado (status ESTORNADO, itens intactos) e a quinzena
   * volta a aceitar ajustes e nova prévia/homologação.
   */
  async estornar(
    usuarioId: string,
    id: string,
    dto: EstornarFechamentoDto,
  ): Promise<FechamentoDetalhe> {
    await emTransacaoSerializavel(this.prisma, async (tx) => {
      const { count } = await tx.fechamentoFinanceiro.updateMany({
        where: { id, status: StatusFechamento.HOMOLOGADO },
        data: {
          status: StatusFechamento.ESTORNADO,
          estornadoPorId: usuarioId,
          estornadoEm: new Date(),
          justificativaEstorno: dto.justificativa,
        },
      });
      if (count !== 1) {
        const existe = await tx.fechamentoFinanceiro.findUnique({ where: { id }, select: { id: true } });
        if (!existe) throw new NotFoundException('Fechamento não encontrado.');
        throw new ConflictException('Somente fechamentos homologados podem ser estornados.');
      }
      await this.registrarEvento(tx, id, usuarioId, ACAO.ESTORNADO, dto.justificativa, null);
    });
    return this.detalhar(id);
  }

  // -------------------------------------------------------------------------

  private async contarPendencias(cliente: Cliente, periodo: PeriodoQuinzenal): Promise<Pendencias> {
    const intervalo = { gte: dataUtc(periodo.inicio), lte: dataUtc(periodo.fim) };
    const [rvtsAguardandoGestor, diariasSemDecisao, reembolsosPendentes] = await Promise.all([
      cliente.rvt.count({ where: { status: StatusRvt.PENDENTE, dataJornada: intervalo } }),
      cliente.rvt.count({
        where: { status: StatusRvt.HOMOLOGADO, dataJornada: intervalo, diaria: { is: null } },
      }),
      cliente.solicitacaoReembolso.count({
        where: { status: StatusReembolso.PENDENTE, dataDespesa: intervalo },
      }),
    ]);
    return {
      rvtsAguardandoGestor,
      diariasSemDecisao,
      reembolsosPendentes,
      total: rvtsAguardandoGestor + diariasSemDecisao + reembolsosPendentes,
    };
  }

  private async consolidar(tx: Tx, periodo: PeriodoQuinzenal): Promise<Consolidacao> {
    const intervalo = { gte: dataUtc(periodo.inicio), lte: dataUtc(periodo.fim) };
    const [diarias, reembolsos] = await Promise.all([
      tx.diariaTecnica.findMany({
        where: {
          status: StatusDiaria.APROVADA,
          dataJornada: intervalo,
          rvt: { status: StatusRvt.HOMOLOGADO },
        },
        include: {
          contrato: { select: { codigo: true, percentualComissao: true } },
          tabela: { select: { categoria: true } },
        },
      }),
      tx.solicitacaoReembolso.findMany({
        where: { status: StatusReembolso.APROVADO, dataDespesa: intervalo },
        include: {
          contrato: { select: { codigo: true } },
          solicitante: { select: { email: true } },
        },
      }),
    ]);

    const consolidacao = consolidarFechamento(
      diarias.map((d) => {
        if (d.horasReferencia === null || d.valorDiariaCentavos === null || !d.tabela) {
          throw new UnprocessableEntityException(`Diária aprovada do RVT ${d.rvtId} sem memória de cálculo.`);
        }
        return {
          diariaId: d.id,
          rvtId: d.rvtId,
          colaboradorId: d.colaboradorId,
          contratoId: d.contratoId,
          contratoCodigo: d.contrato.codigo,
          percentualComissao: d.contrato.percentualComissao,
          dataJornada: dataIso(d.dataJornada),
          categoria: d.tabela.categoria,
          horasHomologadas: d.horasHomologadas,
          horasReferencia: d.horasReferencia,
          valorDiariaCentavos: d.valorDiariaCentavos,
          valorCentavos: d.valorCentavos,
        };
      }),
      reembolsos.map((r) => ({
        reembolsoId: r.id,
        codigo: r.codigo,
        solicitante: r.solicitante.email,
        contratoId: r.contratoId,
        contratoCodigo: r.contrato.codigo,
        dataDespesa: dataIso(r.dataDespesa),
        categoria: r.categoria,
        valorAprovadoCentavos: r.valorAprovadoCentavos,
        comprovanteHashSha256: r.comprovanteHashSha256,
      })),
    );

    // RNF06 — verificação aritmética: o valor gravado na aprovação deve
    // bater com o recálculo; divergência bloqueia prévia e homologação.
    if (consolidacao.divergencias.length > 0) {
      throw new UnprocessableEntityException([
        'Divergência aritmética encontrada; reaprove as diárias indicadas.',
        ...consolidacao.divergencias,
      ]);
    }
    return consolidacao;
  }

  private async registrarEvento(
    tx: Tx,
    fechamentoId: string,
    usuarioId: string,
    acao: string,
    justificativa: string | null,
    dados: Prisma.InputJsonValue | null,
  ): Promise<void> {
    await tx.eventoFinanceiro.create({
      data: {
        entidade: ENTIDADE.FECHAMENTO,
        entidadeId: fechamentoId,
        acao,
        autorUsuarioId: usuarioId,
        justificativa,
        ...(dados === null ? {} : { dados }),
      },
    });
  }

  private async mapearDetalhe(cliente: Cliente, lote: FechamentoCompleto): Promise<FechamentoDetalhe> {
    const eventos = await cliente.eventoFinanceiro.findMany({
      where: { entidade: ENTIDADE.FECHAMENTO, entidadeId: lote.id },
      include: { autor: { select: { email: true } } },
      orderBy: { ocorridoEm: 'asc' },
    });
    const itens: ItemFechamentoResposta[] = lote.itens
      .map((i) => ({
        id: i.id,
        tipo: i.tipo,
        beneficiario: i.beneficiario,
        contratoId: i.contratoId,
        contratoCodigo: i.contratoCodigo,
        rvtId: i.rvtId,
        reembolsoId: i.reembolsoId,
        referencia: i.referencia ? dataIso(i.referencia) : null,
        descricao: i.descricao,
        memoria: i.memoria,
        valorCentavos: i.valorCentavos,
      }))
      .sort(
        (a, b) =>
          ORDEM_TIPO[a.tipo] - ORDEM_TIPO[b.tipo] ||
          a.beneficiario.localeCompare(b.beneficiario) ||
          (a.referencia ?? '').localeCompare(b.referencia ?? '') ||
          a.contratoCodigo.localeCompare(b.contratoCodigo),
      );
    return {
      ...mapearResumo(lote),
      itens,
      resumoPorBeneficiario: resumirPorBeneficiario(itens),
      eventos: eventos.map((e) => ({
        acao: e.acao,
        autor: e.autor.email,
        justificativa: e.justificativa,
        dados: e.dados,
        ocorridoEm: e.ocorridoEm.toISOString(),
      })),
    };
  }
}
