import { ConflictException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../prisma/prisma.service.js';
import { ColaboradoresService } from './colaboradores.service.js';

const colaboradorFindUnique = vi.fn();
const colaboradorFindFirst = vi.fn();
const colaboradorFindMany = vi.fn();
const colaboradorCount = vi.fn();
const colaboradorCreate = vi.fn();
const colaboradorUpdate = vi.fn();
const cargoUpsert = vi.fn();
const enderecoFindFirst = vi.fn();
const enderecoCreate = vi.fn();
const dadosBancariosUpdateMany = vi.fn();
const dadosBancariosCreate = vi.fn();
const usuarioUpdate = vi.fn();
const usuarioUpdateMany = vi.fn();
const sessaoUpdateMany = vi.fn();
const transaction = vi.fn();

const prisma = {
  colaborador: {
    findUnique: colaboradorFindUnique,
    findFirst: colaboradorFindFirst,
    findMany: colaboradorFindMany,
    count: colaboradorCount,
    create: colaboradorCreate,
    update: colaboradorUpdate,
  },
  $transaction: transaction,
} as unknown as PrismaService;

const service = new ColaboradoresService(prisma);

function registroBase() {
  const agora = new Date('2026-11-30T10:00:00.000Z');
  return {
    id: 'colab-1',
    cpf: '12345678909',
    nome: 'João Técnico',
    email: 'joao@duoc.com.br',
    tipoContrato: 'CLT' as const,
    status: 'ATIVO' as const,
    contratacao: new Date('2026-01-15T00:00:00.000Z'),
    createdAt: agora,
    updatedAt: agora,
    cargo: { funcao: 'Técnico de Campo' },
    dadosBancarios: [
      {
        bancoCompe: '001',
        agencia: '1234',
        conta: '56789-0',
        chavePix: '12345678909',
      },
    ],
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  transaction.mockImplementation(async (fn: (tx: unknown) => Promise<unknown>) =>
    fn({
      cargo: { upsert: cargoUpsert },
      endereco: { findFirst: enderecoFindFirst, create: enderecoCreate },
      colaborador: { create: colaboradorCreate, update: colaboradorUpdate },
      dadosBancarios: {
        updateMany: dadosBancariosUpdateMany,
        create: dadosBancariosCreate,
      },
      usuario: { update: usuarioUpdate, updateMany: usuarioUpdateMany },
      sessao: { updateMany: sessaoUpdateMany },
    }),
  );
  cargoUpsert.mockResolvedValue({ id: 'cargo-1' });
  enderecoFindFirst.mockResolvedValue({ id: 'end-1' });
  colaboradorCreate.mockResolvedValue(registroBase());
  colaboradorUpdate.mockResolvedValue(registroBase());
});

describe('ColaboradoresService | RF01 / RF02 / RF03', () => {
  it('lista colaboradores paginados com filtros', async () => {
    colaboradorFindMany.mockResolvedValue([registroBase()]);
    colaboradorCount.mockResolvedValue(1);

    const res = await service.listar({ search: 'João', page: 1, limit: 8 });
    expect(res.total).toBe(1);
    expect(res.data[0].cpf).toBe('12345678909');
    expect(res.data[0].cargo).toBe('Técnico de Campo');
  });

  it('rejeita criação com CPF duplicado (RN22)', async () => {
    colaboradorFindUnique.mockResolvedValueOnce({ id: 'existente' });
    await expect(
      service.criar({
        nome: 'João Técnico',
        cpf: '12345678909',
        email: 'joao@duoc.com.br',
        cargo: 'Técnico de Campo',
        regime: 'CLT',
        dataAdmissao: '2026-01-15',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('cria colaborador e vincula usuário existente com mesmo e-mail', async () => {
    colaboradorFindUnique.mockResolvedValue(null);
    const criado = await service.criar({
      nome: 'João Técnico',
      cpf: '12345678909',
      email: 'joao@duoc.com.br',
      cargo: 'Técnico de Campo',
      regime: 'CLT',
      dataAdmissao: '2026-01-15',
      dadosBancarios: {
        banco: '001 - Banco do Brasil',
        agencia: '1234',
        conta: '56789-0',
      },
    });
    expect(criado.id).toBe('colab-1');
    expect(usuarioUpdateMany).toHaveBeenCalledWith({
      where: { email: 'joao@duoc.com.br', colaboradorId: null },
      data: { colaboradorId: 'colab-1' },
    });
  });

  it('afasta colaborador e revoga conta e sessões vinculadas (RN23)', async () => {
    colaboradorFindUnique.mockResolvedValue({
      ...registroBase(),
      usuario: { id: 'user-1' },
    });
    colaboradorUpdate.mockResolvedValue({
      ...registroBase(),
      status: 'AFASTADO',
    });

    const res = await service.afastar('colab-1', {
      status: 'Afastado',
      motivo: 'Licença médica',
    });
    expect(res.status).toBe('Afastado');
    expect(usuarioUpdate).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { ativo: false },
    });
    expect(sessaoUpdateMany).toHaveBeenCalled();
  });

  it('lança NotFoundException ao buscar colaborador inexistente', async () => {
    colaboradorFindUnique.mockResolvedValue(null);
    await expect(service.obter('inexistente')).rejects.toThrow(NotFoundException);
  });
});
