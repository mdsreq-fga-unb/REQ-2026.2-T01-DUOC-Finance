/**
 * CAR-03 · Motor de cálculo do fechamento (RN25, RN31, RNF06).
 *
 * Toda a aritmética monetária é feita em inteiros (centavos, centésimos de
 * hora, décimos-milésimos de percentual) com BigInt; não há ponto flutuante
 * em nenhum passo. O arredondamento para centavos usa o padrão bancário
 * (half-even), exigido pelo RNF06, e acontece uma única vez por valor.
 */
import { createHash } from 'node:crypto';

/** Algo que se converte para texto decimal exato (string, number, Prisma.Decimal) */
export type ValorDecimal = string | number | { toString(): string };

const REGEX_DECIMAL = /^(-?)(\d+)(?:\.(\d+))?$/;

/**
 * Converte um decimal exato em inteiro escalado por 10^casas
 * ("7.5", 2 → 750n). Recusa valores com mais casas que o permitido para não
 * esconder um arredondamento.
 */
export function decimalParaInteiro(valor: ValorDecimal, casas: number): bigint {
  const texto = String(valor).trim();
  const partes = REGEX_DECIMAL.exec(texto);
  if (!partes) {
    throw new RangeError(`Valor decimal inválido: "${texto}".`);
  }
  const [, sinal, inteiro, fracaoBruta = ''] = partes;
  const fracao = fracaoBruta.replace(/0+$/, '');
  if (fracao.length > casas) {
    throw new RangeError(
      `"${texto}" tem mais de ${casas} casas decimais.`,
    );
  }
  const escalado = BigInt(inteiro + fracao.padEnd(casas, '0'));
  return sinal === '-' ? -escalado : escalado;
}

/** Formata um inteiro escalado de volta para texto ("750n", 2 → "7.50") */
export function inteiroParaDecimal(valor: bigint, casas: number): string {
  const negativo = valor < 0n;
  const absoluto = (negativo ? -valor : valor).toString().padStart(casas + 1, '0');
  const corte = absoluto.length - casas;
  const texto =
    casas === 0 ? absoluto : `${absoluto.slice(0, corte)}.${absoluto.slice(corte)}`;
  return negativo ? `-${texto}` : texto;
}

/**
 * Divisão inteira com arredondamento bancário (half-even): o empate exato
 * em ,5 vai para o inteiro par mais próximo (RNF06).
 */
export function dividirArredondandoBancario(
  numerador: bigint,
  denominador: bigint,
): bigint {
  if (denominador === 0n) {
    throw new RangeError('Divisão por zero no cálculo financeiro.');
  }
  if (denominador < 0n) {
    return dividirArredondandoBancario(-numerador, -denominador);
  }
  if (numerador < 0n) {
    return -dividirArredondandoBancario(-numerador, denominador);
  }
  const quociente = numerador / denominador;
  const dobroResto = (numerador % denominador) * 2n;
  if (dobroResto > denominador) return quociente + 1n;
  if (dobroResto < denominador) return quociente;
  return quociente % 2n === 0n ? quociente : quociente + 1n;
}

function paraNumeroSeguro(valor: bigint, rotulo: string): number {
  if (valor > BigInt(Number.MAX_SAFE_INTEGER) || valor < BigInt(Number.MIN_SAFE_INTEGER)) {
    throw new RangeError(`${rotulo} fora do intervalo suportado.`);
  }
  return Number(valor);
}

export interface EntradaDiaria {
  /** Horas homologadas no RVT (Decimal(4,2)) */
  horasHomologadas: ValorDecimal;
  /** Jornada equivalente a uma diária integral na categoria (Decimal(4,2)) */
  horasReferencia: ValorDecimal;
  /** Valor nominal vigente da diária integral, em centavos (RN25) */
  valorDiariaCentavos: number;
}

export interface ResultadoDiaria {
  /** Fração de diária com 4 casas (memória de cálculo) */
  quantidadeDiarias: string;
  valorCentavos: number;
}

/**
 * RN31 — valor da diária proporcional às horas homologadas:
 * valor = valorDiária × horas ÷ horasReferência, arredondado uma única vez.
 * A quantidade exibida (4 casas) é só memória: o valor sai da razão exata.
 */
export function calcularValorDiaria(entrada: EntradaDiaria): ResultadoDiaria {
  const centiHoras = decimalParaInteiro(entrada.horasHomologadas, 2);
  const centiReferencia = decimalParaInteiro(entrada.horasReferencia, 2);
  if (!Number.isSafeInteger(entrada.valorDiariaCentavos) || entrada.valorDiariaCentavos <= 0) {
    throw new RangeError('O valor da diária deve ser um inteiro positivo de centavos.');
  }
  if (centiHoras < 0n) {
    throw new RangeError('As horas homologadas não podem ser negativas.');
  }
  if (centiReferencia <= 0n) {
    throw new RangeError('A jornada de referência deve ser positiva.');
  }
  const valorDiaria = BigInt(entrada.valorDiariaCentavos);
  const valor = dividirArredondandoBancario(valorDiaria * centiHoras, centiReferencia);
  const quantidade = dividirArredondandoBancario(centiHoras * 10_000n, centiReferencia);
  return {
    quantidadeDiarias: inteiroParaDecimal(quantidade, 4),
    valorCentavos: paraNumeroSeguro(valor, 'Valor da diária'),
  };
}

/** Percentual com até 4 casas, entre 0 e 100 (Decimal(7,4)) */
export function validarPercentual(percentual: ValorDecimal): string {
  const escalado = decimalParaInteiro(percentual, 4);
  if (escalado < 0n || escalado > 1_000_000n) {
    throw new RangeError('O percentual deve estar entre 0 e 100.');
  }
  return inteiroParaDecimal(escalado, 4);
}

/**
 * RN31 — comissão contratual simplificada: percentual pactuado no contrato
 * aplicado sobre a base de diárias, arredondado uma única vez.
 */
export function calcularComissao(
  baseCentavos: number,
  percentual: ValorDecimal,
): number {
  if (!Number.isSafeInteger(baseCentavos) || baseCentavos < 0) {
    throw new RangeError('A base da comissão deve ser um inteiro não negativo de centavos.');
  }
  // percentual × 10^4 ÷ 100 ÷ 10^4 → divisor 10^6
  const escalado = decimalParaInteiro(validarPercentual(percentual), 4);
  const valor = dividirArredondandoBancario(BigInt(baseCentavos) * escalado, 1_000_000n);
  return paraNumeroSeguro(valor, 'Valor da comissão');
}

/** Soma de centavos sem perder exatidão */
export function somarCentavos(valores: readonly number[]): number {
  const total = valores.reduce((soma, v) => soma + BigInt(v), 0n);
  return paraNumeroSeguro(total, 'Total');
}

export function formatarCentavos(centavos: number): string {
  const negativo = centavos < 0;
  const [inteiro, fracao] = inteiroParaDecimal(BigInt(Math.abs(centavos)), 2).split('.');
  const milhar = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${negativo ? '-' : ''}R$ ${milhar},${fracao}`;
}

// ---------------------------------------------------------------------------
// Consolidação do lote (RF05)
// ---------------------------------------------------------------------------

export interface DiariaParaConsolidar {
  diariaId: string;
  rvtId: string;
  colaboradorId: string;
  contratoId: string;
  contratoCodigo: string;
  percentualComissao: ValorDecimal;
  dataJornada: string;
  categoria: string;
  horasHomologadas: ValorDecimal;
  horasReferencia: ValorDecimal;
  valorDiariaCentavos: number;
  /** Valor gravado na aprovação; conferido contra o recálculo */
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
}

export type TipoItem = 'DIARIA' | 'COMISSAO' | 'REEMBOLSO';

export interface ItemConsolidado {
  tipo: TipoItem;
  beneficiario: string;
  contratoId: string;
  contratoCodigo: string;
  rvtId: string | null;
  reembolsoId: string | null;
  referencia: string | null;
  descricao: string;
  memoria: Record<string, string | number>;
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
  /** Diárias cujo valor gravado não confere com o recálculo */
  divergencias: string[];
}

const ORDEM_TIPO: Record<TipoItem, number> = { DIARIA: 0, COMISSAO: 1, REEMBOLSO: 2 };

function compararItens(a: ItemConsolidado, b: ItemConsolidado): number {
  return (
    ORDEM_TIPO[a.tipo] - ORDEM_TIPO[b.tipo] ||
    a.beneficiario.localeCompare(b.beneficiario) ||
    a.contratoCodigo.localeCompare(b.contratoCodigo) ||
    (a.referencia ?? '').localeCompare(b.referencia ?? '') ||
    (a.rvtId ?? a.reembolsoId ?? '').localeCompare(b.rvtId ?? b.reembolsoId ?? '')
  );
}

/** Impressão digital determinística dos itens (homologação recusa prévia desatualizada) */
export function calcularHashItens(itens: readonly ItemConsolidado[]): string {
  const canonico = itens.map((i) => [
    i.tipo,
    i.beneficiario,
    i.contratoId,
    i.rvtId,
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
 * RF05 — monta o lote: uma linha por diária aprovada, uma comissão por
 * colaborador × contrato (arredondada sobre a base agregada, para não
 * acumular arredondamentos) e uma linha por reembolso aprovado com
 * comprovante fiscal (RN08).
 */
export function consolidarFechamento(
  diarias: readonly DiariaParaConsolidar[],
  reembolsos: readonly ReembolsoParaConsolidar[],
): Consolidacao {
  const itens: ItemConsolidado[] = [];
  const divergencias: string[] = [];
  const bases = new Map<
    string,
    { colaboradorId: string; contratoId: string; contratoCodigo: string; percentual: ValorDecimal; base: number[]; dias: number }
  >();

  for (const d of diarias) {
    const calculo = calcularValorDiaria(d);
    if (calculo.valorCentavos !== d.valorCentavos) {
      divergencias.push(
        `Diária do RVT ${d.rvtId} (${d.dataJornada}): gravado ${formatarCentavos(d.valorCentavos)}, ` +
          `recalculado ${formatarCentavos(calculo.valorCentavos)}.`,
      );
    }
    itens.push({
      tipo: 'DIARIA',
      beneficiario: d.colaboradorId,
      contratoId: d.contratoId,
      contratoCodigo: d.contratoCodigo,
      rvtId: d.rvtId,
      reembolsoId: null,
      referencia: d.dataJornada,
      descricao: `Diária ${d.categoria} · ${d.dataJornada}`,
      memoria: {
        categoria: d.categoria,
        horasHomologadas: inteiroParaDecimal(decimalParaInteiro(d.horasHomologadas, 2), 2),
        horasReferencia: inteiroParaDecimal(decimalParaInteiro(d.horasReferencia, 2), 2),
        valorDiariaCentavos: d.valorDiariaCentavos,
        quantidadeDiarias: calculo.quantidadeDiarias,
        formula: 'valorDiaria × horasHomologadas ÷ horasReferencia',
      },
      valorCentavos: calculo.valorCentavos,
    });

    const chave = `${d.colaboradorId}\u0000${d.contratoId}`;
    const grupo = bases.get(chave) ?? {
      colaboradorId: d.colaboradorId,
      contratoId: d.contratoId,
      contratoCodigo: d.contratoCodigo,
      percentual: d.percentualComissao,
      base: [],
      dias: 0,
    };
    grupo.base.push(calculo.valorCentavos);
    grupo.dias += 1;
    bases.set(chave, grupo);
  }

  for (const grupo of bases.values()) {
    const percentual = validarPercentual(grupo.percentual);
    if (decimalParaInteiro(percentual, 4) === 0n) continue;
    const base = somarCentavos(grupo.base);
    itens.push({
      tipo: 'COMISSAO',
      beneficiario: grupo.colaboradorId,
      contratoId: grupo.contratoId,
      contratoCodigo: grupo.contratoCodigo,
      rvtId: null,
      reembolsoId: null,
      referencia: null,
      descricao: `Comissão contratual ${percentual.replace('.', ',')}% · ${grupo.contratoCodigo}`,
      memoria: {
        baseDiariasCentavos: base,
        percentual,
        diariasNaBase: grupo.dias,
        formula: 'baseDiarias × percentual ÷ 100',
      },
      valorCentavos: calcularComissao(base, percentual),
    });
  }

  for (const r of reembolsos) {
    // RN08 — só entra despesa aprovada com comprovante fiscal registrado
    if (r.valorAprovadoCentavos === null || !r.comprovanteHashSha256) continue;
    itens.push({
      tipo: 'REEMBOLSO',
      beneficiario: r.solicitante,
      contratoId: r.contratoId,
      contratoCodigo: r.contratoCodigo,
      rvtId: null,
      reembolsoId: r.reembolsoId,
      referencia: r.dataDespesa,
      descricao: `Reembolso ${r.codigo} · ${r.categoria}`,
      memoria: {
        codigo: r.codigo,
        categoria: r.categoria,
        comprovanteSha256: r.comprovanteHashSha256,
      },
      valorCentavos: r.valorAprovadoCentavos,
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
    divergencias,
  };
}
