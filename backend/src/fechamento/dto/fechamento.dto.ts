import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import {
  COMISSAO_MAX_CENTAVOS,
  JUSTIFICATIVA_MAX_CARACTERES,
  JUSTIFICATIVA_MIN_CARACTERES,
  MAX_DIAS_QUINZENA,
  MAX_PRESENCAS_POR_OPERACAO,
  VALOR_DIA_MAX_CENTAVOS,
} from '../fechamento.constants.js';
import { validarPeriodo, type PeriodoQuinzenal } from '../periodo-quinzenal.util.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function objeto(corpo: unknown): Record<string, unknown> {
  return (typeof corpo === 'object' && corpo !== null ? corpo : {}) as Record<string, unknown>;
}

function falhar(erros: string[]): void {
  if (erros.length > 0) throw new BadRequestException(erros);
}

function inteiroNaFaixa(valor: unknown, minimo: number, maximo: number): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor >= minimo && valor <= maximo;
}

function periodoDoCorpo(dados: Record<string, unknown>, erros: string[]): PeriodoQuinzenal | null {
  try {
    return validarPeriodo(dados.ano, dados.mes, dados.quinzena);
  } catch (erro) {
    erros.push((erro as Error).message);
    return null;
  }
}

/** Texto aparado; vazio vira undefined. Não exige tamanho mínimo. */
function textoOpcional(valor: unknown, erros: string[], campo: string): string | undefined {
  if (valor === undefined || valor === null) return undefined;
  if (typeof valor !== 'string') {
    erros.push(`${campo} deve ser um texto.`);
    return undefined;
  }
  const texto = valor.trim();
  if (texto.length > JUSTIFICATIVA_MAX_CARACTERES) {
    erros.push(`${campo} deve ter no máximo ${JUSTIFICATIVA_MAX_CARACTERES} caracteres.`);
  }
  return texto || undefined;
}

function textoJustificativa(valor: unknown, erros: string[], contexto: string): string {
  const texto = textoOpcional(valor, erros, 'justificativa') ?? '';
  if (texto.length < JUSTIFICATIVA_MIN_CARACTERES) {
    erros.push(`${contexto} exige justificativa com ao menos ${JUSTIFICATIVA_MIN_CARACTERES} caracteres.`);
  }
  return texto;
}

// ---------------------------------------------------------------------------
// Valores do cargo (feedback da cliente: Cargo → valor_diaria, valor_dia_mes)
// ---------------------------------------------------------------------------

export interface AtualizarValoresCargoDto {
  valorDiariaCentavos?: number;
  valorDiaMesCentavos?: number;
}

export function validarValoresCargo(corpo: unknown): AtualizarValoresCargoDto {
  const dados = objeto(corpo);
  const erros: string[] = [];
  const dto: AtualizarValoresCargoDto = {};
  for (const campo of ['valorDiariaCentavos', 'valorDiaMesCentavos'] as const) {
    if (dados[campo] === undefined) continue;
    if (!inteiroNaFaixa(dados[campo], 0, VALOR_DIA_MAX_CENTAVOS)) {
      erros.push(`${campo} deve ser um inteiro de centavos entre 0 e ${VALOR_DIA_MAX_CENTAVOS}.`);
    } else {
      dto[campo] = dados[campo];
    }
  }
  if (erros.length === 0 && Object.keys(dto).length === 0) {
    erros.push('Informe valorDiariaCentavos e/ou valorDiaMesCentavos.');
  }
  falhar(erros);
  return dto;
}

// ---------------------------------------------------------------------------
// Confirmação / correção de presença
// ---------------------------------------------------------------------------

export interface ItemPresencaDto {
  colaboradorId: string;
  dias: number;
  /** Obrigatória (≥ 15 caracteres) quando dias difere da sugestão */
  justificativa?: string;
}

export interface ConfirmarPresencasDto {
  periodo: PeriodoQuinzenal;
  itens: ItemPresencaDto[];
}

export function validarConfirmarPresencas(corpo: unknown): ConfirmarPresencasDto {
  const dados = objeto(corpo);
  const erros: string[] = [];
  const periodo = periodoDoCorpo(dados, erros);

  const brutos = Array.isArray(dados.itens) ? dados.itens : null;
  const itens: ItemPresencaDto[] = [];
  if (!brutos || brutos.length === 0 || brutos.length > MAX_PRESENCAS_POR_OPERACAO) {
    erros.push(`itens deve listar de 1 a ${MAX_PRESENCAS_POR_OPERACAO} colaboradores.`);
  } else {
    const vistos = new Set<string>();
    brutos.forEach((bruto, i) => {
      const item = objeto(bruto);
      const id = item.colaboradorId;
      if (typeof id !== 'string' || !UUID.test(id)) {
        erros.push(`itens[${i}].colaboradorId deve ser um UUID.`);
        return;
      }
      if (vistos.has(id)) {
        erros.push(`itens[${i}].colaboradorId repetido.`);
        return;
      }
      vistos.add(id);
      if (!inteiroNaFaixa(item.dias, 0, MAX_DIAS_QUINZENA)) {
        erros.push(`itens[${i}].dias deve ser um inteiro entre 0 e ${MAX_DIAS_QUINZENA}.`);
        return;
      }
      const justificativa = textoOpcional(item.justificativa, erros, `itens[${i}].justificativa`);
      itens.push({ colaboradorId: id, dias: item.dias, ...(justificativa ? { justificativa } : {}) });
    });
  }

  falhar(erros);
  return { periodo: periodo!, itens };
}

// ---------------------------------------------------------------------------
// Comissão livre por colaborador e quinzena
// ---------------------------------------------------------------------------

export interface LancarComissaoDto {
  periodo: PeriodoQuinzenal;
  colaboradorId: string;
  valorCentavos: number;
}

export function validarLancarComissao(corpo: unknown): LancarComissaoDto {
  const dados = objeto(corpo);
  const erros: string[] = [];
  const periodo = periodoDoCorpo(dados, erros);
  if (typeof dados.colaboradorId !== 'string' || !UUID.test(dados.colaboradorId)) {
    erros.push('colaboradorId deve ser um UUID.');
  }
  if (!inteiroNaFaixa(dados.valorCentavos, 0, COMISSAO_MAX_CENTAVOS)) {
    erros.push(`valorCentavos deve ser um inteiro de centavos entre 0 e ${COMISSAO_MAX_CENTAVOS}.`);
  }
  falhar(erros);
  return {
    periodo: periodo!,
    colaboradorId: dados.colaboradorId as string,
    valorCentavos: dados.valorCentavos as number,
  };
}

// ---------------------------------------------------------------------------
// Fechamento (RF05 / RF06 / RF21)
// ---------------------------------------------------------------------------

export function validarPeriodoDto(corpo: unknown): PeriodoQuinzenal {
  const erros: string[] = [];
  const periodo = periodoDoCorpo(objeto(corpo), erros);
  falhar(erros);
  return periodo!;
}

export interface HomologarFechamentoDto {
  /** Hash da prévia conferida na tela: garante que se homologa o que foi visto */
  hashItens: string;
}

export function validarHomologar(corpo: unknown): HomologarFechamentoDto {
  const hash = objeto(corpo).hashItens;
  if (typeof hash !== 'string' || !/^[0-9a-f]{64}$/.test(hash)) {
    throw new BadRequestException(['hashItens da prévia conferida é obrigatório.']);
  }
  return { hashItens: hash };
}

export interface EstornarFechamentoDto {
  justificativa: string;
}

export function validarEstornar(corpo: unknown): EstornarFechamentoDto {
  const erros: string[] = [];
  const justificativa = textoJustificativa(objeto(corpo).justificativa, erros, 'O estorno (RF21)');
  falhar(erros);
  return { justificativa };
}

function pipe<T>(validar: (corpo: unknown) => T) {
  @Injectable()
  class Pipe implements PipeTransform<unknown, T> {
    transform(valor: unknown): T {
      return validar(valor);
    }
  }
  return Pipe;
}

export const ValoresCargoPipe = pipe(validarValoresCargo);
export const ConfirmarPresencasPipe = pipe(validarConfirmarPresencas);
export const LancarComissaoPipe = pipe(validarLancarComissao);
export const PeriodoPipe = pipe(validarPeriodoDto);
export const HomologarPipe = pipe(validarHomologar);
export const EstornarPipe = pipe(validarEstornar);
