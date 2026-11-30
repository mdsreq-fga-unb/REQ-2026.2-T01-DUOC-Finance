import { BadRequestException } from '@nestjs/common';
import { validarCriarAdiantamento } from './criar-adiantamento.dto.js';
import { validarDeliberarAdiantamento } from './deliberar-adiantamento.dto.js';
const dados = { contratoId: 'af8c5627-65bd-4bcd-87d4-2f4d4a49c003', justificativa: 'Compra emergencial de material.', valorCentavos: 12345 };
describe('RF28/RF29 — validação', () => {
  it('preserva centavos e ignora titular fornecido pelo cliente', () => {
    expect(validarCriarAdiantamento({ ...dados, solicitanteId: 'outra-conta' })).toEqual(dados);
  });
  it.each([0, -1, 1.5, '100', 2147483648, NaN])('rejeita valor inválido: %s', valorCentavos => {
    expect(() => validarCriarAdiantamento({ ...dados, valorCentavos })).toThrow(BadRequestException);
  });
  it('rejeita contrato inválido e justificativa vazia', () => {
    expect(() => validarCriarAdiantamento({ ...dados, contratoId: 'x' })).toThrow(BadRequestException);
    expect(() => validarCriarAdiantamento({ ...dados, justificativa: '' })).toThrow(BadRequestException);
  });
  it('exige 20 caracteres para recusa', () => {
    expect(() => validarDeliberarAdiantamento({ decisao: 'REJEITAR', parecer: 'Muito curto.' })).toThrow(BadRequestException);
    expect(validarDeliberarAdiantamento({ decisao: 'REJEITAR', parecer: 'Justificativa operacional insuficiente.' }).decisao).toBe('REJEITAR');
  });
});
