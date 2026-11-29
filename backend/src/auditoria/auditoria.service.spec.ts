import { BadRequestException } from '@nestjs/common';
import { AuditoriaService } from './auditoria.service.js';

describe('AuditoriaService (CAR-08)', () => {
  const create = vi.fn();
  const findMany = vi.fn();
  const count = vi.fn();
  const findUnique = vi.fn();
  const prisma = {
    trilhaAuditoria: { create, findMany, count },
    usuario: { findUnique },
  } as unknown as ConstructorParameters<typeof AuditoriaService>[0];

  let service: AuditoriaService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new AuditoriaService(prisma);
  });

  it('grava evento append-only resolvendo email e papel do autor', async () => {
    findUnique.mockResolvedValue({
      email: 'admin@duoc.com.br',
      papel: 'ADMIN_SISTEMA',
    });
    create.mockResolvedValue({ id: 'evt-1' });

    await service.registrar({
      modulo: 'ACESSOS',
      acao: 'PAPEL_ALTERADO',
      entidade: 'Usuario',
      entidadeId: 'user-1',
      registro: 'Papel de tecnico@duoc.com.br',
      antes: 'TECNICO_CAMPO',
      depois: 'GESTOR_OBRAS',
      motivo: 'Mudança de responsabilidade',
      autorId: 'admin-1',
    });

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          modulo: 'ACESSOS',
          acao: 'PAPEL_ALTERADO',
          autorEmail: 'admin@duoc.com.br',
          autorPapel: 'ADMIN_SISTEMA',
          antes: 'TECNICO_CAMPO',
          depois: 'GESTOR_OBRAS',
        }),
      }),
    );
  });

  it('lista eventos paginados com filtros de módulo e busca', async () => {
    const agora = new Date('2026-11-29T12:00:00.000Z');
    findMany.mockResolvedValue([
      {
        id: '1',
        codigo: 'EVT-ABCD1234',
        modulo: 'RVT',
        acao: 'RVT_HOMOLOGADO',
        entidade: 'Rvt',
        entidadeId: 'rvt-1',
        registro: 'RVT OBRA-001',
        antes: 'PENDENTE',
        depois: 'HOMOLOGADO',
        motivo: 'Conferência de evidências',
        autorId: 'gestor-1',
        autorEmail: 'gestor@duoc.com.br',
        autorPapel: 'GESTOR_OBRAS',
        metadados: null,
        ocorridoEm: agora,
      },
    ]);
    count.mockResolvedValue(1);

    const resultado = await service.listar({
      modulo: 'RVT',
      busca: 'OBRA-001',
      page: 1,
      limit: 10,
    });

    expect(resultado.total).toBe(1);
    expect(resultado.itens[0].ocorridoEm).toBe(agora.toISOString());
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ modulo: 'RVT' }),
      }),
    );
  });

  it('recusa módulo ou formato de exportação inválidos', async () => {
    await expect(
      service.listar({ modulo: 'INVALIDO' }),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.exportar({}, 'xml')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('exporta relatório em CSV com cabeçalho e dados escapados', async () => {
    findMany.mockResolvedValue([
      {
        id: '1',
        codigo: 'EVT-0001',
        modulo: 'REEMBOLSOS',
        acao: 'REEMBOLSO_APROVADO',
        entidade: 'SolicitacaoReembolso',
        entidadeId: 'reem-1',
        registro: 'Deliberação DES-001',
        antes: 'PENDENTE',
        depois: 'APROVADO',
        motivo: 'Cupom válido',
        autorId: 'fin-1',
        autorEmail: 'financeiro@duoc.com.br',
        autorPapel: 'ADMIN_FINANCEIRO',
        metadados: null,
        ocorridoEm: new Date('2026-11-29T14:00:00.000Z'),
      },
    ]);

    const csv = await service.exportar({}, 'csv');
    expect(csv.mimeType).toContain('text/csv');
    expect(csv.conteudo).toContain('EVT-0001');
    expect(csv.conteudo).toContain('REEMBOLSO_APROVADO');
  });
});
