import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { assinarJwtHs256 } from '../auth/jwt.util.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { NotificacoesFinanceirasController } from './notificacoes-financeiras.controller.js';
import { NotificacoesFinanceirasService } from './notificacoes-financeiras.service.js';
const ID = 'af8c5627-65bd-4bcd-87d4-2f4d4a49c003';
const segredo = 'segredo-seguro-para-testes-de-autenticacao-123';
let app: INestApplication;
let papel = 'TECNICO_CAMPO';
const findSessao = vi.fn(), listarNaoLidas = vi.fn(), marcarLida = vi.fn();
const token = () => `Bearer ${assinarJwtHs256({ sub: 'autor', sid: 'sessao-1', exp: Math.floor(Date.now()/1000)+300 }, segredo)}`;
beforeAll(async () => {
  process.env.JWT_SECRET = segredo;
  const modulo = await Test.createTestingModule({ controllers: [NotificacoesFinanceirasController], providers: [
    { provide: NotificacoesFinanceirasService, useValue: { listarNaoLidas, marcarLida } },
    { provide: PrismaService, useValue: { sessao: { findUnique: findSessao } } }, JwtAuthGuard, RolesGuard,
  ] }).compile();
  app = modulo.createNestApplication(); app.setGlobalPrefix('api'); await app.init();
});
afterAll(async () => { await app.close(); });
beforeEach(() => {
  vi.resetAllMocks(); papel = 'TECNICO_CAMPO';
  findSessao.mockImplementation(async () => ({ id: 'sessao-1', usuarioId: 'autor', criadaEm: new Date(Date.now()-60000),
    expiraEm: new Date(Date.now()+60000), revogadaEm: null, usuario: { id: 'autor', ativo: true, papel, senhaAtualizadaEm: new Date(Date.now()-86400000) } }));
  listarNaoLidas.mockResolvedValue([]); marcarLida.mockResolvedValue({ lida: true });
});
describe('RN27 HTTP — notificações privadas', () => {
  it('exige JWT', async () => { await request(app.getHttpServer()).get('/api/notificacoes-financeiras').expect(401); });
  it('nega o administrador de sistema', async () => {
    papel = 'ADMIN_SISTEMA';
    await request(app.getHttpServer()).get('/api/notificacoes-financeiras').set('Authorization', token()).expect(403);
    expect(listarNaoLidas).not.toHaveBeenCalled();
  });
  it('usa somente a identidade autenticada', async () => {
    await request(app.getHttpServer()).get('/api/notificacoes-financeiras?usuarioId=outro').set('Authorization', token()).expect(200);
    expect(listarNaoLidas).toHaveBeenCalledWith('autor');
    await request(app.getHttpServer()).post(`/api/notificacoes-financeiras/adiantamento/${ID}/lida`).set('Authorization', token()).send({ usuarioId: 'outro' }).expect(201);
    expect(marcarLida).toHaveBeenCalledWith('autor', 'adiantamento', ID);
  });
  it('recusa tipos e identificadores inválidos', async () => {
    await request(app.getHttpServer()).post(`/api/notificacoes-financeiras/invalido/${ID}/lida`).set('Authorization', token()).expect(400);
    await request(app.getHttpServer()).post('/api/notificacoes-financeiras/reembolso/invalido/lida').set('Authorization', token()).expect(400);
    expect(marcarLida).not.toHaveBeenCalled();
  });
});
