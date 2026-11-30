/**
 * CAR-03 · Motor de cálculo do fechamento quinzenal.
 *
 * Regras da cliente (27/11/2026):
 * - Diarista e PJ: valor_diaria × presença na quinzena.
 * - CLT: valor_dia_mes × dias úteis − valor_dia_mes × ausências, com dias
 *   úteis = segunda a sexta da quinzena e ausências = dias úteis − presença.
 * - Comissão: valor livre decidido pelo chefe, só somado ao lote.
 *
 * Tudo em centavos inteiros: só há multiplicação de inteiros e soma, então
 * nenhuma conta gera fração de centavo e não existe arredondamento (a cliente
 * não usa arredondamento bancário). BigInt evita estouro silencioso.
 */
import { createHash } from 'node:crypto';

export type TipoContratoCalculo = 'CLT' | 'DIARISTA' | 'PJ';

function paraNumeroSeguro(valor: bigint, rotulo: string): number {
  if (valor > BigInt(Number.MAX_SAFE_INTEGER) || valor < BigInt(Number.MIN_SAFE_INTEGER)) {
    throw new RangeError(`${rotulo} fora do intervalo suportado.`);
  }
  return Number(valor);
}

function exigirInteiroNaoNegativo(valor: number, rotulo: string): bigint {
  if (!Number.isSafeInteger(valor) || valor < 0) {
    throw new RangeError(`${rotulo} deve ser um inteiro não negativo.`);
  }
  return BigInt(valor);
}

/** Soma de centavos sem perder exatidão */
export function somarCentavos(valores: readonly number[]): number {
  const total = valores.reduce((soma, v) => soma + BigInt(v), 0n);
  return paraNumeroSeguro(total, 'Total');
}

export function formatarCentavos(centavos: number): string {
  const negativo = centavos < 0;
  const texto = String(Math.abs(centavos)).padStart(3, '0');
  const inteiro = texto.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${negativo ? '-' : ''}R$ ${inteiro},${texto.slice(-2)}`;
}

/** Segunda a sexta entre as datas (YYYY-MM-DD, inclusive), sem feriados */
export function contarDiasUteis(inicio: string, fim: string): number {
  const atual = new Date(`${inicio}T00:00:00.000Z`);
  const limite = new Date(`${fim}T00:00:00.000Z`);
  let dias = 0;
  while (atual <= limite) {
    const diaSemana = atual.getUTCDay();
    if (diaSemana !== 0 && diaSemana !== 6) dias += 1;
    atual.setUTCDate(atual.getUTCDate() + 1);
  }
  return dias;
}

/** Segunda a sexta (YYYY-MM-DD) */
export function ehDiaUtil(data: string): boolean {
  const diaSemana = new Date(`${data}T00:00:00.000Z`).getUTCDay();
  return diaSemana !== 0 && diaSemana !== 6;
}

export interface EntradaDiariaColaborador {
  tipoContrato: TipoContratoCalculo;
  /** Cargo.valor_diaria (diarista e PJ), em centavos */
  valorDiariaCentavos: number;
  /** Cargo.valor_dia_mes (CLT), em centavos */
  valorDiaMesCentavos: number;
  /** Presença confirmada na quinzena, em dias */
  presenca: number;
  /** Dias úteis (seg–sex) da quinzena */
  diasUteis: number;
}

export interface ResultadoDiaria {
  valorCentavos: number;
  /** Memória de cálculo gravada no item do lote (valores congelados) */
  memoria: Record<string, string | number>;
}

export function calcularDiariaColaborador(entrada: EntradaDiariaColaborador): ResultadoDiaria {
  const presenca = exigirInteiroNaoNegativo(entrada.presenca, 'A presença');
  const diasUteis = exigirInteiroNaoNegativo(entrada.diasUteis, 'Os dias úteis');

  if (entrada.tipoContrato === 'CLT') {
    const valorDia = exigirInteiroNaoNegativo(entrada.valorDiaMesCentavos, 'O valor_dia_mes');
    const ausencias = diasUteis > presenca ? diasUteis - presenca : 0n;
    const valor = valorDia * diasUteis - valorDia * ausencias;
    return {
      valorCentavos: paraNumeroSeguro(valor, 'Valor da quinzena'),
      memoria: {
        tipoContrato: 'CLT',
        valorDiaMesCentavos: entrada.valorDiaMesCentavos,
        diasUteis: entrada.diasUteis,
        presenca: entrada.presenca,
        ausencias: Number(ausencias),
        formula: 'valor_dia_mes × dias_úteis − valor_dia_mes × ausências',
      },
    };
  }

  if (entrada.tipoContrato === 'DIARISTA' || entrada.tipoContrato === 'PJ') {
    const valorDiaria = exigirInteiroNaoNegativo(entrada.valorDiariaCentavos, 'O valor_diaria');
    return {
      valorCentavos: paraNumeroSeguro(valorDiaria * presenca, 'Valor da quinzena'),
      memoria: {
        tipoContrato: entrada.tipoContrato,
        valorDiariaCentavos: entrada.valorDiariaCentavos,
        presenca: entrada.presenca,
        formula: 'valor_diaria × presença',
      },
    };
  }

  throw new RangeError(`Tipo de contrato não suportado: ${String(entrada.tipoContrato)}.`);
}

/** Valor do cargo que a fórmula do tipo de contrato usa */
export function valorUnitarioDoCargo(
  tipoContrato: TipoContratoCalculo,
  cargo: { valorDiariaCentavos: number; valorDiaMesCentavos: number },
): number {
  return tipoContrato === 'CLT' ? cargo.valorDiaMesCentavos : cargo.valorDiariaCentavos;
}

// ---------------------------------------------------------------------------
// Consolidação do lote (RF05)
// ---------------------------------------------------------------------------

export interface ColaboradorParaConsolidar {
  colaboradorId: string;
  nome: string;
  cargo: string;
  tipoContrato: TipoContratoCalculo;
  valorDiariaCentavos: number;
  valorDiaMesCentavos: number;
  /** Presença usada no cálculo (confirmada ou, na prévia, a sugerida) */
  presenca: number;
  presencaConfirmada: boolean;
}

export interface ComissaoParaConsolidar {
  colaboradorId: string;
  nome: string;
  valorCentavos: number;
}

export interface ReembolsoParaConsolidar {
  reembolsoId: string;
  codigo: string;
  solicitante: string;
  contratoId: string;
  contratoCodigo: string;
  dataDespesa: string;
  categoria: string;
  valorAprovadoCentavos: number | null;
  comprovanteHashSha256: string | null;
  adiantamento?: { id: string; codigo: string; abatimentoCentavos: number };
}

export type TipoItem = 'DIARIA' | 'COMISSAO' | 'REEMBOLSO';

export interface ItemConsolidado {
  tipo: TipoItem;
  beneficiario: string;
  colaboradorId: string | null;
  contratoId: string | null;
  contratoCodigo: string | null;
  reembolsoId: string | null;
  referencia: string | null;
  descricao: string;
  memoria: Record<string, string | number | boolean>;
  valorCentavos: number;
}

export interface TotaisFechamento {
  diariasCentavos: number;
  comissoesCentavos: number;
  reembolsosCentavos: number;
  geralCentavos: number;
}

export interface Consolidacao {
  itens: ItemConsolidado[];
  totais: TotaisFechamento;
  hashItens: string;
}

const ORDEM_TIPO: Record<TipoItem, number> = { DIARIA: 0, COMISSAO: 1, REEMBOLSO: 2 };

function compararItens(a: ItemConsolidado, b: ItemConsolidado): number {
  return (
    ORDEM_TIPO[a.tipo] - ORDEM_TIPO[b.tipo] ||
    a.beneficiario.localeCompare(b.beneficiario) ||
    (a.referencia ?? '').localeCompare(b.referencia ?? '') ||
    (a.colaboradorId ?? a.reembolsoId ?? '').localeCompare(b.colaboradorId ?? b.reembolsoId ?? '')
  );
}

/** Impressão digital determinística dos itens (homologação recusa prévia desatualizada) */
export function calcularHashItens(itens: readonly ItemConsolidado[]): string {
  const canonico = itens.map((i) => [
    i.tipo,
    i.beneficiario,
    i.colaboradorId,
    i.contratoId,
    i.reembolsoId,
    i.referencia,
    i.valorCentavos,
    Object.keys(i.memoria)
      .sort()
      .map((k) => [k, i.memoria[k]]),
  ]);
  return createHash('sha256').update(JSON.stringify(canonico)).digest('hex');
}

/**
 * RF05 — monta o lote: uma diária por colaborador com presença na quinzena
 * (com os valores do cargo congelados na memória), uma comissão por
 * colaborador com valor lançado e uma linha por reembolso aprovado com
 * comprovante fiscal (RN08).
 */
export function consolidarFechamento(
  colaboradores: readonly ColaboradorParaConsolidar[],
  comissoes: readonly ComissaoParaConsolidar[],
  reembolsos: readonly ReembolsoParaConsolidar[],
  diasUteis: number,
): Consolidacao {
  const itens: ItemConsolidado[] = [];

  for (const c of colaboradores) {
    if (c.presenca === 0) continue;
    const calculo = calcularDiariaColaborador({ ...c, diasUteis });
    itens.push({
      tipo: 'DIARIA',
      beneficiario: c.nome,
      colaboradorId: c.colaboradorId,
      contratoId: null,
      contratoCodigo: null,
      reembolsoId: null,
      referencia: null,
      descricao: `Diárias ${c.tipoContrato} · ${c.cargo} · ${c.presenca} dia(s)`,
      memoria: { ...calculo.memoria, cargo: c.cargo, presencaConfirmada: c.presencaConfirmada },
      valorCentavos: calculo.valorCentavos,
    });
  }

  for (const c of comissoes) {
    if (c.valorCentavos === 0) continue;
    exigirInteiroNaoNegativo(c.valorCentavos, 'A comissão');
    itens.push({
      tipo: 'COMISSAO',
      beneficiario: c.nome,
      colaboradorId: c.colaboradorId,
      contratoId: null,
      contratoCodigo: null,
      reembolsoId: null,
      referencia: null,
      descricao: 'Comissão da quinzena',
      memoria: { origem: 'valor lançado pelo Administrador Financeiro' },
      valorCentavos: c.valorCentavos,
    });
  }

  const reembolsosIncluidos = new Set<string>();
  for (const r of reembolsos) {
    // RN08 — só entra despesa aprovada com comprovante fiscal registrado
    if (r.valorAprovadoCentavos === null || !r.comprovanteHashSha256) continue;
    if (reembolsosIncluidos.has(r.reembolsoId)) throw new RangeError('Reembolso duplicado no lote.');
    reembolsosIncluidos.add(r.reembolsoId);
    const bruto = exigirInteiroNaoNegativo(r.valorAprovadoCentavos, 'Reembolso aprovado');
    const abatimento = exigirInteiroNaoNegativo(r.adiantamento?.abatimentoCentavos ?? 0, 'Abatimento');
    if (abatimento > bruto || (r.adiantamento && abatimento === 0n)) throw new RangeError('Abatimento incompatível com a despesa.');
    const liquido = paraNumeroSeguro(bruto - abatimento, 'Reembolso líquido');
    itens.push({
      tipo: 'REEMBOLSO',
      beneficiario: r.solicitante,
      colaboradorId: null,
      contratoId: r.contratoId,
      contratoCodigo: r.contratoCodigo,
      reembolsoId: r.reembolsoId,
      referencia: r.dataDespesa,
      descricao: `Reembolso ${r.codigo} · ${r.categoria}`,
      memoria: {
        codigo: r.codigo,
        categoria: r.categoria,
        comprovanteSha256: r.comprovanteHashSha256,
        // O valor bruto é custo da despesa; o líquido é o saldo a pagar, fora da base de diárias/comissões.
        ...(r.adiantamento ? { adiantamentoId: r.adiantamento.id, adiantamentoCodigo: r.adiantamento.codigo,
          valorBrutoCentavos: r.valorAprovadoCentavos, abatimentoCentavos: Number(abatimento),
          valorLiquidoCentavos: liquido } : {}),
      },
      valorCentavos: liquido,
    });
  }

  itens.sort(compararItens);
  const total = (tipo: TipoItem) =>
    somarCentavos(itens.filter((i) => i.tipo === tipo).map((i) => i.valorCentavos));
  const diariasCentavos = total('DIARIA');
  const comissoesCentavos = total('COMISSAO');
  const reembolsosCentavos = total('REEMBOLSO');

  return {
    itens,
    totais: {
      diariasCentavos,
      comissoesCentavos,
      reembolsosCentavos,
      geralCentavos: somarCentavos([diariasCentavos, comissoesCentavos, reembolsosCentavos]),
    },
    hashItens: calcularHashItens(itens),
  };
}
