import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

export interface CriarAdiantamentoDto {
  contratoId: string;
  justificativa: string;
  valorCentavos: number;
}

export function validarCriarAdiantamento(corpo: unknown): CriarAdiantamentoDto {
  const dados = (corpo && typeof corpo === 'object' ? corpo : {}) as Record<string, unknown>;
  const contratoId = typeof dados.contratoId === 'string' ? dados.contratoId.trim() : '';
  const justificativa = typeof dados.justificativa === 'string' ? dados.justificativa.trim() : '';
  const valorCentavos = dados.valorCentavos;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(contratoId)) {
    throw new BadRequestException('Selecione um contrato válido.');
  }
  if (justificativa.length < 10 || justificativa.length > 2000) {
    throw new BadRequestException('Justificativa deve conter entre 10 e 2000 caracteres.');
  }
  if (typeof valorCentavos !== 'number' || !Number.isSafeInteger(valorCentavos) || valorCentavos <= 0 || valorCentavos > 2147483647) {
    throw new BadRequestException('Informe um valor inteiro positivo em centavos.');
  }
  return { contratoId, justificativa, valorCentavos };
}

@Injectable()
export class CriarAdiantamentoValidationPipe implements PipeTransform<unknown, CriarAdiantamentoDto> {
  transform(valor: unknown) { return validarCriarAdiantamento(valor); }
}
