/**
 * CAR-03 · Quinzenas de apuração dos diaristas (Ata 01): 1ª quinzena do dia
 * 1 ao 15 e 2ª quinzena do dia 16 ao último dia do mês. Datas em UTC à
 * meia-noite, mesmo formato das colunas DATE do Prisma.
 */
import { FUSO_OPERACIONAL } from '../rvt/rvt.constants.js';

export type Quinzena = 1 | 2;

export interface PeriodoQuinzenal {
  ano: number;
  mes: number;
  quinzena: Quinzena;
  /** YYYY-MM-DD */
  inicio: string;
  /** YYYY-MM-DD */
  fim: string;
}

function doisDigitos(n: number): string {
  return String(n).padStart(2, '0');
}

export function ultimoDiaDoMes(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}

export function validarPeriodo(ano: unknown, mes: unknown, quinzena: unknown): PeriodoQuinzenal {
  const a = Number(ano);
  const m = Number(mes);
  const q = Number(quinzena);
  if (!Number.isInteger(a) || a < 2000 || a > 2100) {
    throw new RangeError('ano deve ser um inteiro entre 2000 e 2100.');
  }
  if (!Number.isInteger(m) || m < 1 || m > 12) {
    throw new RangeError('mes deve ser um inteiro entre 1 e 12.');
  }
  if (q !== 1 && q !== 2) {
    throw new RangeError('quinzena deve ser 1 ou 2.');
  }
  return periodoQuinzenal(a, m, q);
}

export function periodoQuinzenal(ano: number, mes: number, quinzena: Quinzena): PeriodoQuinzenal {
  const prefixo = `${ano}-${doisDigitos(mes)}`;
  return {
    ano,
    mes,
    quinzena,
    inicio: `${prefixo}-${quinzena === 1 ? '01' : '16'}`,
    fim: `${prefixo}-${quinzena === 1 ? '15' : doisDigitos(ultimoDiaDoMes(ano, mes))}`,
  };
}

/** Quinzena que contém a data (YYYY-MM-DD) */
export function quinzenaDaData(data: string): PeriodoQuinzenal {
  const [ano, mes, dia] = data.split('-').map(Number);
  return periodoQuinzenal(ano, mes, dia <= 15 ? 1 : 2);
}

export function dataUtc(data: string): Date {
  return new Date(`${data}T00:00:00.000Z`);
}

export function dataIso(data: Date): string {
  return data.toISOString().slice(0, 10);
}

/** Data de hoje no fuso operacional (YYYY-MM-DD) */
export function hojeOperacional(agora = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO_OPERACIONAL,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(agora);
}

/** A quinzena só pode ser homologada depois do seu último dia */
export function quinzenaEncerrada(periodo: PeriodoQuinzenal, agora = new Date()): boolean {
  return hojeOperacional(agora) > periodo.fim;
}

export function codigoFechamento(periodo: PeriodoQuinzenal, versao: number): string {
  return `FEC-${periodo.ano}-${doisDigitos(periodo.mes)}-Q${periodo.quinzena}-V${versao}`;
}

export function rotuloPeriodo(periodo: PeriodoQuinzenal): string {
  const br = (d: string) => d.split('-').reverse().join('/');
  return `${periodo.quinzena}ª quinzena (${br(periodo.inicio)} a ${br(periodo.fim)})`;
}
