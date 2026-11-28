import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { validarDeliberarReembolso, type DeliberarReembolsoDto } from './deliberar-reembolso.dto.js';

export function validarDeliberarAdiantamento(corpo: unknown): DeliberarReembolsoDto {
  const dto = validarDeliberarReembolso(corpo);
  if (dto.decisao === 'REJEITAR' && dto.parecer.length < 20) {
    throw new BadRequestException('A recusa exige parecer de pelo menos 20 caracteres (RN07).');
  }
  return dto;
}

@Injectable()
export class DeliberarAdiantamentoValidationPipe implements PipeTransform<unknown, DeliberarReembolsoDto> {
  transform(valor: unknown) { return validarDeliberarAdiantamento(valor); }
}
