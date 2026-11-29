import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { assinarJwtHs256 } from '../auth/jwt.util.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { DiariasController } from './diarias.controller.js';
import { DiariasService } from './diarias.service.js';
import { FechamentoController } from './fechamento.controller.js';
import { FechamentoService } from './fechamento.service.js';

const SEGREDO = 'segredo-seguro-para-testes-de-autenticacao-123';
const SESSAO_ID = 'sessao-de-teste';
const ID = '6f1c1c1e-3f8a-4c4b-9d55-6a2f3b2f9b10';
const HASH = 'a'.repeat(64);
const OUTROS_PAPEIS = ['ADMIN_SISTEMA', 'GESTOR_OBRAS', 'TECNICO_CAMPO'];

/** Todas as rotas do módulo: [método, caminho, corpo] */
const PERIODO = { ano: 2026, mes: 11, quinzena: 1 };
const ROTAS: [string, string, object?][] = [
  ['get', '/api/diarias/cargos'],
  ['patch', `/api/diarias/cargos/${ID}`, { valorDiariaCentavos: 15000 }],
  ['get', '/api/diarias/aprovacao?ano=2026&mes=11&quinzena=1'],
  ['post', '/api/diarias/presencas', { ...PERIODO, itens: [{ colaboradorId: ID, dias: 4 }] }],
  ['put', '/api/fechamentos/comissoes', { ...PERIODO, colaboradorId: ID, valorCentavos: 50000 }],
  ['get', '/api/fechamentos'],
  ['get', '/api/fechamentos/quinzena?ano=2026&mes=11&quinzena=1'],
  ['get', `/api/fechamentos/${ID}`],
  ['post', '/api/fechamentos/previa', { ano: 2026, mes: 11, quinzena: 1 }],
  ['post', `/api/fechamentos/${ID}/homologacao`, { hashItens: HASH }],
  ['post', `/api/fechamentos/${ID}/estorno`, { justificativa: 'Diária lançada no contrato errado.' }],
];

describe('Fechamento e diárias (HTTP · RBAC)', () => {
  let app: INestApplication;
  let papelAtual = 'ADMIN_FINANCEIRO';
  const findSessao = vi.fn();
  const diarias = {
    listarCargos: vi.fn(),
    atualizarValoresCargo: vi.fn(),
    listarPresencas: vi.fn(),
    confirmarPresencas: vi.fn(),
  };
  const fechamento = {
    lancarComissao: vi.fn(),
    listar: vi.fn(),
    consultarQuinzena: vi.fn(),
    detalhar: vi.fn(),
    gerarPrevia: vi.fn(),
    homologar: vi.fn(),
    estornar: vi.fn(),
  };
  const servicos = [...Object.values(diarias), ...Object.values(fechamento)];

  function token(): string {
    return assinarJwtHs256(
      { sub: 'admin-1', sid: SESSAO_ID, exp: Math.floor(Date.now() / 1000) + 300 },
      SEGREDO,
    );
  }

  function chamar(metodo: string, caminho: string, corpo?: object) {
    const req = (request(app.getHttpServer()) as unknown as Record<string, (url: string) => request.Test>)[
      metodo
    ](caminho).set('Authorization', `Bearer ${token()}`);
    return corpo ? req.send(corpo) : req;
  }

  beforeAll(async () => {
    process.env.JWT_SECRET = SEGREDO;
    const modulo = await Test.createTestingModule({
      controllers: [DiariasController, FechamentoController],
      providers: [
        { provide: DiariasService, useValue: diarias },
        { provide: FechamentoService, useValue: fechamento },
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
    servicos.forEach((fn) => fn.mockReset().mockResolvedValue({}));
    papelAtual = 'ADMIN_FINANCEIRO';
    findSessao.mockReset().mockImplementation(async () => ({
      id: SESSAO_ID,
      usuarioId: 'admin-1',
      criadaEm: new Date(Date.now() - 60_000),
      expiraEm: new Date(Date.now() + 60_000),
      revogadaEm: null,
      usuario: {
        id: 'admin-1',
        ativo: true,
        papel: papelAtual,
        senhaAtualizadaEm: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
    }));
  });

  it('exige token de acesso', async () => {
    await request(app.getHttpServer()).get('/api/fechamentos').expect(401);
  });

  describe.each(OUTROS_PAPEIS)('perfil %s', (papel) => {
    it.each(ROTAS)('recebe 403 em %s %s', async (metodo, caminho, corpo) => {
      papelAtual = papel;
      await chamar(metodo, caminho, corpo).expect(403);
      servicos.forEach((fn) => expect(fn).not.toHaveBeenCalled());
    });
  });

  it.each(ROTAS)('ADMIN_FINANCEIRO acessa %s %s', async (metodo, caminho, corpo) => {
    const resposta = await chamar(metodo, caminho, corpo);
    expect(resposta.status).toBeLessThan(300);
  });

  it('passa a conta da sessão como autora da homologação', async () => {
    await chamar('post', `/api/fechamentos/${ID}/homologacao`, { hashItens: HASH }).expect(201);
    expect(fechamento.homologar).toHaveBeenCalledWith('admin-1', ID, { hashItens: HASH });
  });

  it('exige justificativa de 15 caracteres no estorno (RF21)', async () => {
    const resposta = await chamar('post', `/api/fechamentos/${ID}/estorno`, { justificativa: 'erro' }).expect(400);
    expect(JSON.stringify(resposta.body)).toContain('15 caracteres');
    expect(fechamento.estornar).not.toHaveBeenCalled();
  });

  it('exige o hash da prévia conferida na homologação', async () => {
    await chamar('post', `/api/fechamentos/${ID}/homologacao`, {}).expect(400);
    expect(fechamento.homologar).not.toHaveBeenCalled();
  });

  it('valida a quinzena informada', async () => {
    await chamar('post', '/api/fechamentos/previa', { ano: 2026, mes: 11, quinzena: 3 }).expect(400);
    await chamar('get', '/api/diarias/aprovacao?ano=2026&mes=13&quinzena=1').expect(400);
    expect(fechamento.gerarPrevia).not.toHaveBeenCalled();
  });

  it('recusa valor do cargo fracionado ou negativo (centavos inteiros)', async () => {
    await chamar('patch', `/api/diarias/cargos/${ID}`, { valorDiariaCentavos: 150.5 }).expect(400);
    await chamar('patch', `/api/diarias/cargos/${ID}`, { valorDiaMesCentavos: -1 }).expect(400);
    await chamar('patch', `/api/diarias/cargos/${ID}`, {}).expect(400);
    expect(diarias.atualizarValoresCargo).not.toHaveBeenCalled();
  });

  it('recusa presença fora de 0 a 16 dias', async () => {
    await chamar('post', '/api/diarias/presencas', { ...PERIODO, itens: [{ colaboradorId: ID, dias: 17 }] }).expect(400);
    await chamar('post', '/api/diarias/presencas', { ...PERIODO, itens: [{ colaboradorId: ID, dias: 2.5 }] }).expect(400);
    await chamar('post', '/api/diarias/presencas', { ...PERIODO, itens: [] }).expect(400);
    expect(diarias.confirmarPresencas).not.toHaveBeenCalled();
  });

  it('recusa comissão fracionada ou negativa', async () => {
    await chamar('put', '/api/fechamentos/comissoes', { ...PERIODO, colaboradorId: ID, valorCentavos: 10.5 }).expect(400);
    await chamar('put', '/api/fechamentos/comissoes', { ...PERIODO, colaboradorId: ID, valorCentavos: -1 }).expect(400);
    expect(fechamento.lancarComissao).not.toHaveBeenCalled();
  });

  it('passa a conta da sessão e o período ao lançar comissão', async () => {
    await chamar('put', '/api/fechamentos/comissoes', { ...PERIODO, colaboradorId: ID, valorCentavos: 50000 }).expect(200);
    expect(fechamento.lancarComissao).toHaveBeenCalledWith(
      { usuarioId: 'admin-1', colaboradorId: undefined },
      expect.objectContaining({ colaboradorId: ID, valorCentavos: 50000, periodo: expect.objectContaining(PERIODO) }),
    );
  });
});
