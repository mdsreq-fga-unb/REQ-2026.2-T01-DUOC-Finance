import { describe, expect, it, vi } from 'vitest';
import { ROLES_KEY } from '../auth/roles.decorator.js';
import { Role } from '../auth/role.enum.js';
import { ColaboradoresController } from './colaboradores.controller.js';
import type { ColaboradoresService } from './colaboradores.service.js';

describe('ColaboradoresController | RBAC e delegação', () => {
  const service = {
    listar: vi.fn(),
    obter: vi.fn(),
    criar: vi.fn(),
    atualizar: vi.fn(),
    afastar: vi.fn(),
  } as unknown as ColaboradoresService;

  const controller = new ColaboradoresController(service);

  it('restringe o controller a ADMIN_SISTEMA e ADMIN_FINANCEIRO', () => {
    const roles = Reflect.getMetadata(ROLES_KEY, ColaboradoresController);
    expect(roles).toEqual([Role.ADMIN_SISTEMA, Role.ADMIN_FINANCEIRO]);
  });

  it('delega listagem e criação ao serviço', async () => {
    await controller.listar('Maria', 'Ativo', 'CLT', '1', '8');
    expect(service.listar).toHaveBeenCalledWith({
      search: 'Maria',
      status: 'Ativo',
      regime: 'CLT',
      page: 1,
      limit: 8,
    });

    await controller.criar(
      { usuarioId: 'u-1', colaboradorId: '', papel: Role.ADMIN_FINANCEIRO },
      { nome: 'Maria', cpf: '12345678909' },
    );
    expect(service.criar).toHaveBeenCalledWith(
      { nome: 'Maria', cpf: '12345678909' },
      'u-1',
    );
  });
});
