/**
 * CAR-03 · Levantamento da quinzena, compartilhado pela tela de diárias,
 * pela prévia e pela homologação: as três enxergam exatamente os mesmos
 * números (presença sugerida/confirmada, valores do cargo, comissões,
 * reembolsos e pendências).
 */
import {
  Prisma,
  StatusColaborador,
  StatusReembolso,
  StatusRvt,
  type TipoContrato,
} from '../generated/prisma/client.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import {
  calcularDiariaColaborador,
  contarDiasUteis,
  ehDiaUtil,
  valorUnitarioDoCargo,
  type ColaboradorParaConsolidar,
  type ComissaoParaConsolidar,
  type ReembolsoParaConsolidar,
  type ResultadoDiaria,
} from './calculo-financeiro.util.js';
import { dataIso, dataUtc, type PeriodoQuinzenal } from './periodo-quinzenal.util.js';

export type ClienteApuracao = Prisma.TransactionClient | PrismaService;

export interface CargoApurado {
  id: string;
  funcao: string;
  setor: string;
  valorDiariaCentavos: number;
  valorDiaMesCentavos: number;
}

export interface PresencaRegistrada {
  dias: number;
  diasSugeridos: number;
  justificativa: string | null;
  confirmadoPor: string;
  confirmadoEm: string;
}

export interface ColaboradorApurado {
  colaboradorId: string;
  nome: string;
  tipoContrato: TipoContrato;
  cargo: CargoApurado;
  /** Dias distintos com RVT homologado na quinzena */
  datasRvt: string[];
  diasRvt: number;
  /** Dos dias com RVT, quantos são de segunda a sexta */
  diasRvtUteis: number;
  /** CLT: dias úteis com RVT; diarista/PJ: todos os dias com RVT */
  presencaSugerida: number;
  presenca: PresencaRegistrada | null;
  /** Os RVTs mudaram depois da confirmação: precisa confirmar de novo */
  presencaDesatualizada: boolean;
  /** Base do cálculo: a confirmada ou, sem confirmação, a sugerida */
  presencaUsada: number;
  /** Cargo sem o valor que a fórmula do tipo de contrato usa */
  semValorNoCargo: boolean;
  calculo: ResultadoDiaria;
}

export interface ComissaoApurada {
  colaboradorId: string;
  nome: string;
  cargo: string;
  valorCentavos: number;
  lancadoPor: string | null;
  lancadoEm: string | null;
}

export interface Pendencias {
  /** RVTs aguardando o Gestor de Obras (RF32) */
  rvtsAguardandoGestor: number;
  /** Colaboradores com presença sem confirmação (ou desatualizada) */
  presencasSemConfirmacao: number;
  /** RVTs homologados cujo autor não está no cadastro de colaboradores */
  rvtsSemColaborador: number;
  /** Colaboradores com presença cujo cargo não tem o valor da fórmula */
  cargosSemValor: number;
  /** Reembolsos aguardando deliberação (RF08) */
  reembolsosPendentes: number;
  total: number;
}

export interface ApuracaoQuinzena {
  periodo: PeriodoQuinzenal;
  diasUteis: number;
  colaboradores: ColaboradorApurado[];
  comissoes: ComissaoApurada[];
  reembolsos: ReembolsoParaConsolidar[];
  pendencias: Pendencias;
}

/** Presença que o sistema sugere a partir dos RVTs homologados */
export function presencaSugerida(
  tipoContrato: TipoContrato,
  diasRvt: number,
  diasRvtUteis: number,
): number {
  return tipoContrato === 'CLT' ? diasRvtUteis : diasRvt;
}

function filtroQuinzena(periodo: PeriodoQuinzenal) {
  return { ano: periodo.ano, mes: periodo.mes, quinzena: periodo.quinzena };
}

export async function apurarQuinzena(
  cliente: ClienteApuracao,
  periodo: PeriodoQuinzenal,
): Promise<ApuracaoQuinzena> {
  const intervalo = { gte: dataUtc(periodo.inicio), lte: dataUtc(periodo.fim) };
  const [rvts, rvtsAguardandoGestor, presencas, comissoes, reembolsos, reembolsosPendentes] =
    await Promise.all([
      cliente.rvt.findMany({
        where: { status: StatusRvt.HOMOLOGADO, dataJornada: intervalo },
        select: { colaboradorId: true, dataJornada: true },
      }),
      cliente.rvt.count({ where: { status: StatusRvt.PENDENTE, dataJornada: intervalo } }),
      cliente.presencaQuinzenal.findMany({
        where: filtroQuinzena(periodo),
        include: { confirmadoPor: { select: { email: true } } },
      }),
      cliente.comissaoQuinzenal.findMany({
        where: filtroQuinzena(periodo),
        include: { lancadoPor: { select: { email: true } } },
      }),
      cliente.solicitacaoReembolso.findMany({
        where: { status: StatusReembolso.APROVADO, dataDespesa: intervalo },
        include: {
          contrato: { select: { codigo: true } },
          solicitante: { select: { email: true } },
          adiantamento: { select: { id: true, codigo: true } },
        },
      }),
      cliente.solicitacaoReembolso.count({
        where: { status: StatusReembolso.PENDENTE, dataDespesa: intervalo },
      }),
    ]);

  // Dias distintos com RVT homologado, por autor
  const datasPorAutor = new Map<string, Set<string>>();
  for (const rvt of rvts) {
    const datas = datasPorAutor.get(rvt.colaboradorId) ?? new Set<string>();
    datas.add(dataIso(rvt.dataJornada));
    datasPorAutor.set(rvt.colaboradorId, datas);
  }

  const idsComPresenca = new Set([...datasPorAutor.keys(), ...presencas.map((p) => p.colaboradorId)]);
  const [cadastrados, ativos] = await Promise.all([
    cliente.colaborador.findMany({
      where: { id: { in: [...idsComPresenca, ...comissoes.map((c) => c.colaboradorId)] } },
      include: { cargo: true },
    }),
    // Comissão pode ir para quem não apontou na quinzena (ex.: chefe de obra)
    cliente.colaborador.findMany({
      where: { status: StatusColaborador.ATIVO },
      include: { cargo: true },
      orderBy: { nome: 'asc' },
    }),
  ]);
  const porId = new Map([...ativos, ...cadastrados].map((c) => [c.id, c]));

  // RVT antigo pode ter o id da conta em vez do id do colaborador
  let rvtsSemColaborador = 0;
  for (const rvt of rvts) {
    if (!porId.has(rvt.colaboradorId)) rvtsSemColaborador += 1;
  }

  const presencaPorId = new Map(presencas.map((p) => [p.colaboradorId, p]));
  const diasUteis = contarDiasUteis(periodo.inicio, periodo.fim);

  const colaboradores: ColaboradorApurado[] = [...idsComPresenca]
    .filter((id) => porId.has(id))
    .map((id) => {
      const c = porId.get(id)!;
      const datasRvt = [...(datasPorAutor.get(id) ?? [])].sort();
      const diasRvtUteis = datasRvt.filter(ehDiaUtil).length;
      const sugerida = presencaSugerida(c.tipoContrato, datasRvt.length, diasRvtUteis);
      const registro = presencaPorId.get(id);
      const presencaUsada = registro?.dias ?? sugerida;
      const cargo: CargoApurado = {
        id: c.cargo.id,
        funcao: c.cargo.funcao,
        setor: c.cargo.setor,
        valorDiariaCentavos: c.cargo.valorDiariaCentavos,
        valorDiaMesCentavos: c.cargo.valorDiaMesCentavos,
      };
      return {
        colaboradorId: id,
        nome: c.nome,
        tipoContrato: c.tipoContrato,
        cargo,
        datasRvt,
        diasRvt: datasRvt.length,
        diasRvtUteis,
        presencaSugerida: sugerida,
        presenca: registro
          ? {
              dias: registro.dias,
              diasSugeridos: registro.diasSugeridos,
              justificativa: registro.justificativa,
              confirmadoPor: registro.confirmadoPor.email,
              confirmadoEm: registro.confirmadoEm.toISOString(),
            }
          : null,
        presencaDesatualizada: registro !== undefined && registro.diasSugeridos !== sugerida,
        presencaUsada,
        semValorNoCargo: presencaUsada > 0 && valorUnitarioDoCargo(c.tipoContrato, cargo) === 0,
        calculo: calcularDiariaColaborador({
          tipoContrato: c.tipoContrato,
          valorDiariaCentavos: cargo.valorDiariaCentavos,
          valorDiaMesCentavos: cargo.valorDiaMesCentavos,
          presenca: presencaUsada,
          diasUteis,
        }),
      };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome));

  const comissaoPorId = new Map(comissoes.map((c) => [c.colaboradorId, c]));
  const idsComissao = new Set([...ativos.map((a) => a.id), ...comissoes.map((c) => c.colaboradorId)]);
  const comissoesApuradas: ComissaoApurada[] = [...idsComissao]
    .filter((id) => porId.has(id))
    .map((id) => {
      const c = porId.get(id)!;
      const lancada = comissaoPorId.get(id);
      return {
        colaboradorId: id,
        nome: c.nome,
        cargo: c.cargo.funcao,
        valorCentavos: lancada?.valorCentavos ?? 0,
        lancadoPor: lancada?.lancadoPor.email ?? null,
        lancadoEm: lancada?.lancadoEm.toISOString() ?? null,
      };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome));

  const presencasSemConfirmacao = colaboradores.filter(
    (c) => c.presencaSugerida > 0 && (c.presenca === null || c.presencaDesatualizada),
  ).length;
  const cargosSemValor = colaboradores.filter((c) => c.semValorNoCargo).length;

  return {
    periodo,
    diasUteis,
    colaboradores,
    comissoes: comissoesApuradas,
    reembolsos: reembolsos.map((r) => ({
      reembolsoId: r.id,
      codigo: r.codigo,
      solicitante: r.solicitante.email,
      contratoId: r.contratoId,
      contratoCodigo: r.contrato.codigo,
      dataDespesa: dataIso(r.dataDespesa),
      categoria: r.categoria,
      valorAprovadoCentavos: r.valorAprovadoCentavos,
      comprovanteHashSha256: r.comprovanteHashSha256,
      adiantamento: r.adiantamento ? { ...r.adiantamento, abatimentoCentavos: r.abatimentoCentavos } : undefined,
    })),
    pendencias: {
      rvtsAguardandoGestor,
      presencasSemConfirmacao,
      rvtsSemColaborador,
      cargosSemValor,
      reembolsosPendentes,
      total:
        rvtsAguardandoGestor +
        presencasSemConfirmacao +
        rvtsSemColaborador +
        cargosSemValor +
        reembolsosPendentes,
    },
  };
}

/** Entradas do motor de cálculo a partir da apuração */
export function entradasDoLote(apuracao: ApuracaoQuinzena): {
  colaboradores: ColaboradorParaConsolidar[];
  comissoes: ComissaoParaConsolidar[];
} {
  return {
    colaboradores: apuracao.colaboradores.map((c) => ({
      colaboradorId: c.colaboradorId,
      nome: c.nome,
      cargo: `${c.cargo.funcao} (${c.cargo.setor})`,
      tipoContrato: c.tipoContrato,
      valorDiariaCentavos: c.cargo.valorDiariaCentavos,
      valorDiaMesCentavos: c.cargo.valorDiaMesCentavos,
      presenca: c.presencaUsada,
      presencaConfirmada: c.presenca !== null && !c.presencaDesatualizada,
    })),
    comissoes: apuracao.comissoes.map((c) => ({
      colaboradorId: c.colaboradorId,
      nome: c.nome,
      valorCentavos: c.valorCentavos,
    })),
  };
}
