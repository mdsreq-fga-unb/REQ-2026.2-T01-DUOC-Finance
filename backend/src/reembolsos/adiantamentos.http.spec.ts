import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { assinarJwtHs256 } from '../auth/jwt.util.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AdiantamentosController } from './adiantamentos.controller.js';
import { AdiantamentosService } from './adiantamentos.service.js';
const ID = 'af8c5627-65bd-4bcd-87d4-2f4d4a49c003';
const segredo = 'segredo-seguro-para-testes-de-autenticacao-123';
const dto = { contratoId: ID, valorCentavos: 12345, justificativa: 'Compra emergencial de material.' };
let app: INestApplication;
let papel = 'TECNICO_CAMPO';
const findSessao = vi.fn(), criar = vi.fn(), listarMeus = vi.fn(), listarContratosElegiveis = vi.fn(), listarAdministrativo = vi.fn(), deliberar = vi.fn(), liberar = vi.fn();
const token = () => `Bearer ${assinarJwtHs256({ sub: 'autor', sid: 'sessao-1', exp: Math.floor(Date.now()/1000)+300 }, segredo)}`;
beforeAll(async () => {
  process.env.JWT_SECRET = segredo;
  const modulo = await Test.createTestingModule({ controllers: [AdiantamentosController], providers: [
    { provide: AdiantamentosService, useValue: { criar, listarMeus, listarContratosElegiveis, listarAdministrativo, deliberar, liberar } },
    { provide: PrismaService, useValue: { sessao: { findUnique: findSessao } } }, JwtAuthGuard, RolesGuard,
  ] }).compile();
  app = modulo.createNestApplication(); app.setGlobalPrefix('api'); await app.init();
});
afterAll(async () => { await app.close(); });
beforeEach(() => {
  vi.resetAllMocks(); papel = 'TECNICO_CAMPO';
  findSessao.mockImplementation(async () => ({ id: 'sessao-1', usuarioId: 'autor', criadaEm: new Date(Date.now()-60000),
    expiraEm: new Date(Date.now()+60000), revogadaEm: null, usuario: { id: 'autor', ativo: true, papel, senhaAtualizadaEm: new Date(Date.now()-86400000) } }));
  criar.mockResolvedValue({ id: ID }); listarMeus.mockResolvedValue([]); listarContratosElegiveis.mockResolvedValue([]); listarAdministrativo.mockResolvedValue({ registros: [], totais: [] }); deliberar.mockResolvedValue({ id: ID }); liberar.mockResolvedValue({ id: ID });
});
describe('RF28/RF29 HTTP — RBAC', () => {
  it('exige JWT', async () => { await request(app.getHttpServer()).get('/api/adiantamentos/meus').expect(401); });
  it('usa titular da sessão e valida DTO', async () => {
    await request(app.getHttpServer()).post('/api/adiantamentos').set('Authorization', token()).send({ ...dto, solicitanteId: 'outro' }).expect(201);
    expect(criar).toHaveBeenCalledWith('autor', dto);
    await request(app.getHttpServer()).post('/api/adiantamentos').set('Authorization', token()).send({ ...dto, valorCentavos: 1.5 }).expect(400);
  });
  it('protege a lista de contratos elegíveis e utiliza a identidade da sessão', async () => {
    await request(app.getHttpServer()).get('/api/adiantamentos/contratos-elegiveis').expect(401);
    await request(app.getHttpServer()).get('/api/adiantamentos/contratos-elegiveis?usuarioId=outro')
      .set('Authorization', token()).expect(200);
    expect(listarContratosElegiveis).toHaveBeenCalledWith('autor');
    papel = 'ADMIN_FINANCEIRO';
    await request(app.getHttpServer()).get('/api/adiantamentos/contratos-elegiveis')
      .set('Authorization', token()).expect(403);
    expect(listarContratosElegiveis).toHaveBeenCalledTimes(1);
  });
  it('lista somente solicitações do titular', async () => {
    await request(app.getHttpServer()).get('/api/adiantamentos/meus').set('Authorization', token()).expect(200);
    expect(listarMeus).toHaveBeenCalledWith('autor');
  });
  it('nega listagem global e deliberação ao técnico', async () => {
    await request(app.getHttpServer()).get('/api/adiantamentos').set('Authorization', token()).expect(403);
    await request(app.getHttpServer()).post(`/api/adiantamentos/${ID}/deliberacao`).set('Authorization', token()).send({ decisao: 'APROVAR', parecer: 'Pedido pertinente.' }).expect(403);
    expect(deliberar).not.toHaveBeenCalled();
  });
  it('restringe liberação ao financeiro e valida a referência', async () => {
    const url = `/api/adiantamentos/${ID}/liberacao`;
    const referencia = 'TRANSFERENCIA-TESTE-210';
    await request(app.getHttpServer()).post(url).send({ referencia }).expect(401);
    await request(app.getHttpServer()).post(url).set('Authorization', token()).send({ referencia }).expect(403);
    papel = 'ADMIN_SISTEMA';
    await request(app.getHttpServer()).post(url).set('Authorization', token()).send({ referencia }).expect(403);
    papel = 'ADMIN_FINANCEIRO';
    await request(app.getHttpServer()).post(url).set('Authorization', token()).send({ referencia: 'curta' }).expect(400);
    await request(app.getHttpServer()).post(url).set('Authorization', token()).send({ referencia, usuarioId: 'outro' }).expect(201);
    expect(liberar).toHaveBeenCalledExactlyOnceWith('autor', ID, { referencia });
  });
  it('autoriza financeiro e impede criação pelo financeiro', async () => {
    papel = 'ADMIN_FINANCEIRO';
    await request(app.getHttpServer()).get('/api/adiantamentos').set('Authorization', token()).expect(200);
    await request(app.getHttpServer()).post(`/api/adiantamentos/${ID}/deliberacao`).set('Authorization', token()).send({ decisao: 'APROVAR', parecer: 'Pedido pertinente.' }).expect(201);
    expect(deliberar).toHaveBeenCalledWith('autor', ID, { decisao: 'APROVAR', parecer: 'Pedido pertinente.' });
    await request(app.getHttpServer()).post('/api/adiantamentos').set('Authorization', token()).send(dto).expect(403);
  });
});
