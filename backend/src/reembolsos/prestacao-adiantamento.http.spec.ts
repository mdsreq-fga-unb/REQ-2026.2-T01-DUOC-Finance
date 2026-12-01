import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { assinarJwtHs256 } from '../auth/jwt.util.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { PrestacaoAdiantamentoController } from './prestacao-adiantamento.controller.js';
import { PrestacaoAdiantamentoService } from './prestacao-adiantamento.service.js';
const ID = 'af8c5627-65bd-4bcd-87d4-2f4d4a49c003';
const segredo = 'segredo-seguro-para-testes-de-autenticacao-123';
const dto = { adiantamentoId: ID, abatimentoCentavos: 100, justificativa: 'Despesa custeada pelo adiantamento.' };
let app: INestApplication;
let papel = 'ADMIN_FINANCEIRO';
const consultar = vi.fn(), vincular = vi.fn(), sessao = vi.fn();
const token = () => `Bearer ${assinarJwtHs256({ sub: 'autor', sid: 'sessao-1', exp: Math.floor(Date.now()/1000)+300 }, segredo)}`;
beforeAll(async () => {
  vi.stubEnv('JWT_SECRET', segredo);
  const modulo = await Test.createTestingModule({ controllers: [PrestacaoAdiantamentoController], providers: [
    { provide: PrestacaoAdiantamentoService, useValue: { consultar, vincular } },
    { provide: PrismaService, useValue: { sessao: { findUnique: sessao } } }, JwtAuthGuard, RolesGuard,
  ] }).compile();
  app = modulo.createNestApplication(); app.setGlobalPrefix('api'); await app.init();
});
afterAll(async () => { await app.close(); vi.unstubAllEnvs(); });
beforeEach(() => {
  vi.resetAllMocks(); papel = 'ADMIN_FINANCEIRO';
  sessao.mockImplementation(async () => ({ id: 'sessao-1', usuarioId: 'autor', criadaEm: new Date(Date.now()-60000),
    expiraEm: new Date(Date.now()+60000), revogadaEm: null, usuario: { id: 'autor', ativo: true, papel, senhaAtualizadaEm: new Date(Date.now()-86400000) } }));
  consultar.mockResolvedValue({ opcoes: [] }); vincular.mockResolvedValue({ vinculo: {} });
});
const url = `/api/prestacao-adiantamentos/${ID}`;
it('exige autenticação nos dois endpoints', async () => {
  await request(app.getHttpServer()).get(url).expect(401);
  await request(app.getHttpServer()).post(url).send(dto).expect(401);
});
it.each(['TECNICO_CAMPO', 'ADMIN_SISTEMA', 'GESTOR_OBRAS'])('recusa perfil %s', async p => {
  papel = p;
  await request(app.getHttpServer()).get(url).set('Authorization', token()).expect(403);
  await request(app.getHttpServer()).post(url).set('Authorization', token()).send(dto).expect(403);
  expect(vincular).not.toHaveBeenCalled();
});
it('permite somente financeiro e usa autor da sessão', async () => {
  await request(app.getHttpServer()).get(url).set('Authorization', token()).expect(200);
  await request(app.getHttpServer()).post(url).set('Authorization', token()).send({ ...dto, usuarioId: 'outro' }).expect(201);
  expect(vincular).toHaveBeenCalledExactlyOnceWith('autor', ID, dto);
  await request(app.getHttpServer()).post(url).set('Authorization', token()).send({ ...dto, abatimentoCentavos: -1 }).expect(400);
});
