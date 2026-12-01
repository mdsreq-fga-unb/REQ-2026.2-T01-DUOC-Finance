import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import {
  validarAfastamento,
  validarColaborador,
  validarCpf,
} from './colaborador.dto.js';

describe('colaborador.dto | RN01 / RF01 / RF03', () => {
  it('valida CPF oficial e rejeita sequências repetidas ou inválidas', () => {
    expect(validarCpf('12345678909')).toBe(true);
    expect(validarCpf('123.456.789-09')).toBe(true);
    expect(validarCpf('111.111.111-11')).toBe(false);
    expect(validarCpf('123.456.789-00')).toBe(false);
  });

  it('valida criação de colaborador com normalização de CPF e e-mail', () => {
    const dto = validarColaborador({
      nome: '  Maria Silva  ',
      cpf: '123.456.789-09',
      email: 'Maria@DUOC.com.br ',
      cargo: 'Técnico de Campo',
      regime: 'CLT',
      dataAdmissao: '2026-11-01',
      dadosBancarios: {
        banco: '001 - Banco do Brasil',
        agencia: '1234-5',
        conta: '98765-4',
        chavePix: 'maria@duoc.com.br',
      },
    });
    expect(dto.cpf).toBe('12345678909');
    expect(dto.email).toBe('maria@duoc.com.br');
    expect(dto.nome).toBe('Maria Silva');
  });

  it('rejeita payload inválido de criação e afastamento sem motivo', () => {
    expect(() =>
      validarColaborador({ nome: 'A', cpf: '111', email: 'invalido' }),
    ).toThrow(BadRequestException);

    expect(() =>
      validarAfastamento({ status: 'Afastado', motivo: '' }),
    ).toThrow(BadRequestException);
  });
});
