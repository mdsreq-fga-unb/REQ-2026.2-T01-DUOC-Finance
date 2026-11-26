import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import {
  decimalParaInteiro,
  inteiroParaDecimal,
  validarPercentual,
} from '../calculo-financeiro.util.js';
import {
  CATEGORIA_MAX_CARACTERES,
  JUSTIFICATIVA_MAX_CARACTERES,
  JUSTIFICATIVA_MIN_CARACTERES,
  MAX_RVTS_POR_DECISAO,
  VALOR_DIARIA_MAX_CENTAVOS,
} from '../fechamento.constants.js';
import { validarPeriodo, type PeriodoQuinzenal } from '../periodo-quinzenal.util.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATA = /^\d{4}-\d{2}-\d{2}$/;

function objeto(corpo: unknown): Record<string, unknown> {
  return (typeof corpo === 'object' && corpo !== null ? corpo : {}) as Record<string, unknown>;
}

function dataValida(valor: unknown): valor is string {
  if (typeof valor !== 'string' || !DATA.test(valor)) return false;
  const data = new Date(`${valor}T00:00:00.000Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(valor);
}

function falhar(erros: string[]): void {
  if (erros.length > 0) throw new BadRequestException(erros);
}

function textoJustificativa(valor: unknown, erros: string[], contexto: string): string {
  if (valor !== undefined && typeof valor !== 'string') {
    erros.push('justificativa deve ser um texto.');
    return '';
  }
  const texto = typeof valor === 'string' ? valor.trim() : '';
  if (texto.length < JUSTIFICATIVA_MIN_CARACTERES) {
    erros.push(`${contexto} exige justificativa com ao menos ${JUSTIFICATIVA_MIN_CARACTERES} caracteres.`);
  }
  if (texto.length > JUSTIFICATIVA_MAX_CARACTERES) {
    erros.push(`justificativa deve ter no máximo ${JUSTIFICATIVA_MAX_CARACTERES} caracteres.`);
  }
  return texto;
}

// ---------------------------------------------------------------------------
// RF27 — nova vigência da tabela de diárias
// ---------------------------------------------------------------------------

export interface CriarVigenciaDiariaDto {
  categoria: string;
  valorCentavos: number;
  /** Decimal com 2 casas, ex.: "8.00" */
  horasReferencia: string;
  vigenciaInicio: string;
  vigenciaFim?: string;
}

export function validarCriarVigencia(corpo: unknown): CriarVigenciaDiariaDto {
  const dados = objeto(corpo);
  const erros: string[] = [];

  const categoria = typeof dados.categoria === 'string' ? dados.categoria.trim().replace(/\s+/g, ' ') : '';
  if (categoria.length < 2 || categoria.length > CATEGORIA_MAX_CARACTERES) {
    erros.push(`categoria deve ter entre 2 e ${CATEGORIA_MAX_CARACTERES} caracteres.`);
  }

  const valor = dados.valorCentavos;
  if (typeof valor !== 'number' || !Number.isInteger(valor) || valor <= 0 || valor > VALOR_DIARIA_MAX_CENTAVOS) {
    erros.push('valorCentavos deve ser um inteiro positivo de centavos (RNF06).');
  }

  let horasReferencia = '8.00';
  if (dados.horasReferencia !== undefined) {
    try {
      const centi = decimalParaInteiro(dados.horasReferencia as string, 2);
      if (centi <= 0n || centi > 2400n) throw new RangeError();
      horasReferencia = inteiroParaDecimal(centi, 2);
    } catch {
      erros.push('horasReferencia deve estar entre 0,01 e 24 horas, com até 2 casas.');
    }
  }

  if (!dataValida(dados.vigenciaInicio)) {
    erros.push('vigenciaInicio deve ser uma data válida (AAAA-MM-DD).');
  }
  const fim = dados.vigenciaFim;
  if (fim !== undefined && fim !== null && fim !== '') {
    if (!dataValida(fim)) {
      erros.push('vigenciaFim deve ser uma data válida (AAAA-MM-DD).');
    } else if (dataValida(dados.vigenciaInicio) && fim < dados.vigenciaInicio) {
      erros.push('vigenciaFim não pode ser anterior a vigenciaInicio.');
    }
  }

  falhar(erros);
  return {
    categoria,
    valorCentavos: valor as number,
    horasReferencia,
    vigenciaInicio: dados.vigenciaInicio as string,
    ...(typeof fim === 'string' && fim ? { vigenciaFim: fim } : {}),
  };
}

// ---------------------------------------------------------------------------
// Aprovação / glosa de diárias
// ---------------------------------------------------------------------------

export interface DecidirDiariasDto {
  rvtIds: string[];
  decisao: 'APROVAR' | 'GLOSAR';
  categoria?: string;
  justificativa?: string;
}

export function validarDecidirDiarias(corpo: unknown): DecidirDiariasDto {
  const dados = objeto(corpo);
  const erros: string[] = [];

  const ids = Array.isArray(dados.rvtIds) ? dados.rvtIds : null;
  if (!ids || ids.length === 0 || ids.length > MAX_RVTS_POR_DECISAO) {
    erros.push(`rvtIds deve listar de 1 a ${MAX_RVTS_POR_DECISAO} apontamentos.`);
  } else if (!ids.every((id) => typeof id === 'string' && UUID.test(id))) {
    erros.push('rvtIds deve conter apenas UUIDs.');
  }

  const decisao = dados.decisao;
  if (decisao !== 'APROVAR' && decisao !== 'GLOSAR') {
    erros.push('decisao deve ser APROVAR ou GLOSAR.');
  }

  let categoria: string | undefined;
  let justificativa: string | undefined;
  if (decisao === 'APROVAR') {
    categoria = typeof dados.categoria === 'string' ? dados.categoria.trim() : '';
    if (!categoria) erros.push('Informe a categoria de diária a aplicar (RF27).');
  } else if (decisao === 'GLOSAR') {
    justificativa = textoJustificativa(dados.justificativa, erros, 'A glosa da diária');
  }

  falhar(erros);
  return {
    rvtIds: [...new Set(ids as string[])],
    decisao: decisao as DecidirDiariasDto['decisao'],
    ...(categoria ? { categoria } : {}),
    ...(justificativa ? { justificativa } : {}),
  };
}

// ---------------------------------------------------------------------------
// Percentual de comissão do contrato (RN31)
// ---------------------------------------------------------------------------

export interface AtualizarComissaoDto {
  percentual: string;
}

export function validarAtualizarComissao(corpo: unknown): AtualizarComissaoDto {
  const dados = objeto(corpo);
  try {
    if (typeof dados.percentual !== 'string' && typeof dados.percentual !== 'number') {
      throw new RangeError();
    }
    return { percentual: validarPercentual(dados.percentual) };
  } catch {
    throw new BadRequestException(['percentual deve estar entre 0 e 100, com até 4 casas decimais.']);
  }
}

// ---------------------------------------------------------------------------
// Fechamento (RF05 / RF06 / RF21)
// ---------------------------------------------------------------------------

export function validarPeriodoDto(corpo: unknown): PeriodoQuinzenal {
  const dados = objeto(corpo);
  try {
    return validarPeriodo(dados.ano, dados.mes, dados.quinzena);
  } catch (erro) {
    throw new BadRequestException([(erro as Error).message]);
  }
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

export const CriarVigenciaPipe = pipe(validarCriarVigencia);
export const DecidirDiariasPipe = pipe(validarDecidirDiarias);
export const AtualizarComissaoPipe = pipe(validarAtualizarComissao);
export const PeriodoPipe = pipe(validarPeriodoDto);
export const HomologarPipe = pipe(validarHomologar);
export const EstornarPipe = pipe(validarEstornar);
