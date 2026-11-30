import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

export interface VincularAdiantamentoDto {
  adiantamentoId: string;
  abatimentoCentavos: number;
  justificativa: string;
}

export function validarVinculo(corpo: unknown): VincularAdiantamentoDto {
  const dados = (corpo && typeof corpo === 'object' ? corpo : {}) as Record<string, unknown>;
  const adiantamentoId = typeof dados.adiantamentoId === 'string' ? dados.adiantamentoId.trim() : '';
  const justificativa = typeof dados.justificativa === 'string' ? dados.justificativa.trim() : '';
  const abatimentoCentavos = dados.abatimentoCentavos;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(adiantamentoId)) {
    throw new BadRequestException('Selecione um adiantamento válido.');
  }
  if (typeof abatimentoCentavos !== 'number' || !Number.isSafeInteger(abatimentoCentavos) || abatimentoCentavos <= 0 || abatimentoCentavos > 2147483647) {
    throw new BadRequestException('O abatimento deve ser um inteiro positivo em centavos.');
  }
  if (justificativa.length < 15 || justificativa.length > 1500) {
    throw new BadRequestException('Justificativa entre 15 e 1500 caracteres obrigatória.');
  }
  return { adiantamentoId, abatimentoCentavos, justificativa };
}

@Injectable()
export class VincularAdiantamentoPipe implements PipeTransform<unknown, VincularAdiantamentoDto> {
  transform(valor: unknown) { return validarVinculo(valor); }
}
