import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Prisma, StatusFechamento, TipoItemFechamento } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  apurarQuinzena,
  entradasDoLote,
  type ComissaoApurada,
  type Pendencias,
} from './apuracao-quinzena.js';
import { consolidarFechamento, somarCentavos, type Consolidacao } from './calculo-financeiro.util.js';
import type {
  EstornarFechamentoDto,
  HomologarFechamentoDto,
  LancarComissaoDto,
} from './dto/fechamento.dto.js';
import { ACAO, ENTIDADE } from './fechamento.constants.js';
import { garantirPeriodoAberto } from './periodo-fechado.util.js';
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

export type { Pendencias } from './apuracao-quinzena.js';

export interface ItemFechamentoResposta {
  id: string;
  tipo: TipoItemFechamento;
  beneficiario: string;
  colaboradorId: string | null;
  contratoId: string | null;
  contratoCodigo: string | null;
  reembolsoId: string | null;
  referencia: string | null;
  descricao: string;
  memoria: Prisma.JsonValue;
  valorCentavos: number;
}

export interface ResumoBeneficiario {
  beneficiario: string;
  /** Dias de presença usados nas diárias */
  presenca: number;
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
  /** Dias úteis (seg–sex) usados no cálculo do CLT */
  diasUteis: number;
  pendencias: Pendencias;
  /** Comissão lançada por colaborador (ativos e quem já tem lançamento) */
  comissoes: ComissaoApurada[];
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

/** Texto legível das pendências que bloqueiam a homologação */
export function descreverPendencias(p: Pendencias): string {
  return [
    p.rvtsAguardandoGestor && `${p.rvtsAguardandoGestor} RVT(s) aguardando o gestor`,
    p.presencasSemConfirmacao && `${p.presencasSemConfirmacao} presença(s) sem confirmação`,
    p.rvtsSemColaborador && `${p.rvtsSemColaborador} RVT(s) de conta sem colaborador cadastrado`,
    p.cargosSemValor && `${p.cargosSemValor} colaborador(es) com cargo sem valor de diária`,
    p.reembolsosPendentes && `${p.reembolsosPendentes} reembolso(s) sem deliberação`,
  ]
    .filter(Boolean)
    .join(', ');
}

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

/** Totais exatos por pessoa, com a presença usada nas diárias */
export function resumirPorBeneficiario(
  itens: readonly Pick<ItemFechamentoResposta, 'tipo' | 'beneficiario' | 'memoria' | 'valorCentavos'>[],
): ResumoBeneficiario[] {
  const grupos = new Map<string, { presenca: number; valores: Record<TipoItemFechamento, number[]> }>();
  for (const item of itens) {
    const g = grupos.get(item.beneficiario) ?? {
      presenca: 0,
      valores: { DIARIA: [], COMISSAO: [], REEMBOLSO: [] },
    };
    g.valores[item.tipo].push(item.valorCentavos);
    if (item.tipo === 'DIARIA') {
      const memoria = item.memoria as Record<string, unknown>;
      g.presenca += Number(memoria.presenca ?? 0);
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
        presenca: g.presenca,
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
    const [lotes, apuracao] = await Promise.all([
      this.prisma.fechamentoFinanceiro.findMany({
        where: { ano: periodo.ano, mes: periodo.mes, quinzena: periodo.quinzena },
        include: INCLUDE_DETALHE,
        orderBy: { versao: 'desc' },
      }),
      apurarQuinzena(this.prisma, periodo),
    ]);
    const ativo = lotes.find((l) => l.status !== StatusFechamento.ESTORNADO);
    return {
      periodo,
      rotulo: rotuloPeriodo(periodo),
      encerrada: quinzenaEncerrada(periodo),
      diasUteis: apuracao.diasUteis,
      pendencias: apuracao.pendencias,
      comissoes: apuracao.comissoes,
      ativo: ativo ? await this.mapearDetalhe(this.prisma, ativo) : null,
      historico: lotes.filter((l) => l.status === StatusFechamento.ESTORNADO).map(mapearResumo),
    };
  }

  /**
   * RF05 — gera (ou atualiza) a prévia da quinzena: diárias pela presença
   * (sugerida pelos RVTs homologados, RN05, ou confirmada) e valores do
   * cargo, comissões lançadas e reembolsos aprovados com comprovante (RN08).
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

      const { consolidacao } = await this.consolidar(tx, periodo);
      const itens = consolidacao.itens.map((i) => ({
        tipo: i.tipo,
        beneficiario: i.beneficiario.slice(0, 254),
        colaboradorId: i.colaboradorId,
        contratoId: i.contratoId,
        contratoCodigo: i.contratoCodigo,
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
   * período fica travado para RVTs, presenças, comissões e reembolsos.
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

      const { consolidacao, pendencias } = await this.consolidar(tx, periodo);
      if (pendencias.total > 0) {
        throw new UnprocessableEntityException(
          'Há pendências na quinzena: ' + descreverPendencias(pendencias) +
            '. Resolva-as e gere a prévia novamente.',
        );
      }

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

  /** Comissão livre por colaborador e quinzena (só armazenada, sem regra) */
  async lancarComissao(
    operador: { usuarioId: string; colaboradorId?: string },
    dto: LancarComissaoDto,
  ): Promise<ComissaoApurada> {
    const { periodo } = dto;
    await emTransacaoSerializavel(this.prisma, async (tx) => {
      await garantirPeriodoAberto(tx, dataUtc(periodo.inicio), 'A comissão');
      // RN16 — segregação de funções: ninguém lança a própria comissão
      if (operador.colaboradorId && operador.colaboradorId === dto.colaboradorId) {
        throw new ForbiddenException('Você não pode lançar a sua própria comissão (RN16).');
      }
      const colaborador = await tx.colaborador.findUnique({
        where: { id: dto.colaboradorId },
        select: { id: true },
      });
      if (!colaborador) throw new NotFoundException('Colaborador não encontrado.');

      const chave = {
        colaboradorId: dto.colaboradorId,
        ano: periodo.ano,
        mes: periodo.mes,
        quinzena: periodo.quinzena,
      };
      const anterior = await tx.comissaoQuinzenal.findUnique({
        where: { colaboradorId_ano_mes_quinzena: chave },
        select: { valorCentavos: true },
      });
      const dados = { valorCentavos: dto.valorCentavos, lancadoPorId: operador.usuarioId, lancadoEm: new Date() };
      await tx.comissaoQuinzenal.upsert({
        where: { colaboradorId_ano_mes_quinzena: chave },
        create: { ...chave, ...dados },
        update: dados,
      });
      await tx.eventoFinanceiro.create({
        data: {
          entidade: ENTIDADE.COMISSAO,
          entidadeId: dto.colaboradorId,
          acao: ACAO.COMISSAO_LANCADA,
          autorUsuarioId: operador.usuarioId,
          dados: {
            ano: periodo.ano,
            mes: periodo.mes,
            quinzena: periodo.quinzena,
            de: anterior?.valorCentavos ?? null,
            para: dto.valorCentavos,
          },
        },
      });
    });
    const apuracao = await apurarQuinzena(this.prisma, periodo);
    return apuracao.comissoes.find((c) => c.colaboradorId === dto.colaboradorId)!;
  }

  // -------------------------------------------------------------------------

  private async consolidar(
    tx: Tx,
    periodo: PeriodoQuinzenal,
  ): Promise<{ consolidacao: Consolidacao; pendencias: Pendencias }> {
    const apuracao = await apurarQuinzena(tx, periodo);
    const { colaboradores, comissoes } = entradasDoLote(apuracao);
    return {
      consolidacao: consolidarFechamento(colaboradores, comissoes, apuracao.reembolsos, apuracao.diasUteis),
      pendencias: apuracao.pendencias,
    };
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
        colaboradorId: i.colaboradorId,
        contratoId: i.contratoId,
        contratoCodigo: i.contratoCodigo,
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
          (a.contratoCodigo ?? '').localeCompare(b.contratoCodigo ?? ''),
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
