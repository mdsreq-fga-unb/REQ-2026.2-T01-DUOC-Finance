import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

export interface LiberarAdiantamentoDto { referencia: string }

export function validarLiberarAdiantamento(corpo: unknown): LiberarAdiantamentoDto {
  const dados = (corpo && typeof corpo === 'object' ? corpo : {}) as Record<string, unknown>;
  const referencia = typeof dados.referencia === 'string' ? dados.referencia.trim() : '';
  if (referencia.length < 10 || referencia.length > 255) {
    throw new BadRequestException('Informe uma referência de liberação entre 10 e 255 caracteres.');
  }
  return { referencia };
}

@Injectable()
export class LiberarAdiantamentoValidationPipe implements PipeTransform<unknown, LiberarAdiantamentoDto> {
  transform(valor: unknown) { return validarLiberarAdiantamento(valor); }
}
