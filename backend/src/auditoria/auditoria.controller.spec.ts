import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { assinarJwtHs256 } from '../auth/jwt.util.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuditoriaController } from './auditoria.controller.js';
import { AuditoriaService } from './auditoria.service.js';

const SEGREDO = 'segredo-seguro-para-testes-de-autenticacao-123';

describe('AuditoriaController (HTTP / RBAC)', () => {
  let app: INestApplication;
  let papel = 'ADMIN_SISTEMA';
  const findSessao = vi.fn();
  const listar = vi.fn();
  const exportar = vi.fn();

  function token() {
    return assinarJwtHs256(
      { sub: 'user-1', sid: 'sessao-1', exp: Math.floor(Date.now() / 1000) + 300 },
      SEGREDO,
    );
  }

  beforeAll(async () => {
    process.env.JWT_SECRET = SEGREDO;
    const modulo = await Test.createTestingModule({
      controllers: [AuditoriaController],
      providers: [
        { provide: AuditoriaService, useValue: { listar, exportar } },
        { provide: PrismaService, useValue: { sessao: { findUnique: findSessao } } },
        JwtAuthGuard,
        RolesGuard,
      ],
    }).compile();
    app = modulo.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    papel = 'ADMIN_SISTEMA';
    findSessao.mockImplementation(async () => ({
      id: 'sessao-1',
      usuarioId: 'user-1',
      criadaEm: new Date(Date.now() - 60_000),
      expiraEm: new Date(Date.now() + 60_000),
      revogadaEm: null,
      usuario: {
        id: 'user-1',
        ativo: true,
        papel,
        senhaAtualizadaEm: new Date(Date.now() - 86_400_000),
      },
    }));
    listar.mockResolvedValue({ itens: [], total: 0, page: 1, limit: 20, totalPages: 1 });
    exportar.mockResolvedValue({
      conteudo: 'Codigo\n',
      mimeType: 'text/csv; charset=utf-8',
      nomeArquivo: 'trilha.csv',
    });
  });

  it('exige autenticação JWT', async () => {
    await request(app.getHttpServer()).get('/api/auditoria').expect(401);
  });

  it.each(['TECNICO_CAMPO', 'GESTOR_OBRAS'])(
    'retorna 403 para perfil sem permissão (%s)',
    async (perfilNegado) => {
      papel = perfilNegado;
      await request(app.getHttpServer())
        .get('/api/auditoria')
        .set('Authorization', `Bearer ${token()}`)
        .expect(403);
      expect(listar).not.toHaveBeenCalled();
    },
  );

  it.each(['ADMIN_SISTEMA', 'ADMIN_FINANCEIRO'])(
    'permite consulta e exportação para %s',
    async (perfilPermitido) => {
      papel = perfilPermitido;
      await request(app.getHttpServer())
        .get('/api/auditoria?modulo=ACESSOS')
        .set('Authorization', `Bearer ${token()}`)
        .expect(200);
      expect(listar).toHaveBeenCalledWith(expect.objectContaining({ modulo: 'ACESSOS' }));

      await request(app.getHttpServer())
        .get('/api/auditoria/exportar?formato=csv')
        .set('Authorization', `Bearer ${token()}`)
        .expect(200);
      expect(exportar).toHaveBeenCalled();
    },
  );
});
