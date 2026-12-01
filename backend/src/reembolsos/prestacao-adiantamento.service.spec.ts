import type { PrismaService } from '../prisma/prisma.service.js';
import { PrestacaoAdiantamentoService } from './prestacao-adiantamento.service.js';
import { validarVinculo } from './dto/vincular-adiantamento.dto.js';

const ID = 'af8c5627-65bd-4bcd-87d4-2f4d4a49c003';
const dto = { adiantamentoId: ID, abatimentoCentavos: 25050, justificativa: 'Despesa custeada com os recursos liberados.' };
const despesa = { id: 'rb', codigo: 'DES-1', solicitanteId: 'tecnico', contratoId: 'obra', status: 'APROVADO',
  valorAprovadoCentavos: 35075, comprovanteHashSha256: 'a'.repeat(64), dataDespesa: new Date('2026-11-30T00:00:00Z'), adiantamentoId: null, abatimentoCentavos: 0, adiantamento: null };
const adiantamento = { id: ID, codigo: 'ADI-1', solicitanteId: 'tecnico', contratoId: 'obra', status: 'APROVADO',
  liberadoEm: new Date('2026-11-30T16:00:00Z'), valorCentavos: 25050 };
const tx = { usuario: { findUnique: vi.fn() }, solicitacaoReembolso: { findUnique: vi.fn(), aggregate: vi.fn(), updateMany: vi.fn() },
  solicitacaoAdiantamento: { findUnique: vi.fn(), findMany: vi.fn() }, fechamentoFinanceiro: { findFirst: vi.fn() }, trilhaAuditoria: { create: vi.fn() } };
const service = new PrestacaoAdiantamentoService({ ...tx, $transaction: async (fn: (t: typeof tx) => unknown) => fn(tx) } as unknown as PrismaService);
beforeEach(() => {
  vi.resetAllMocks();
  tx.usuario.findUnique.mockResolvedValue({ ativo: true, email: 'admin@example.invalid', papel: 'ADMIN_FINANCEIRO' });
  tx.solicitacaoReembolso.findUnique.mockResolvedValue(despesa);
  tx.solicitacaoReembolso.aggregate.mockResolvedValue({ _sum: { abatimentoCentavos: null } });
  tx.solicitacaoAdiantamento.findUnique.mockResolvedValue(adiantamento);
  tx.fechamentoFinanceiro.findFirst.mockResolvedValue(null);
  tx.solicitacaoReembolso.updateMany.mockResolvedValue({ count: 1 });
});

describe('CAR-04 — prestação de contas com adiantamento', () => {
  it('vincula e registra o saldo líquido em auditoria na transação', async () => {
    await expect(service.vincular('admin', 'rb', dto)).resolves.toMatchObject({ brutoCentavos: 35075, vinculo: { codigo: 'ADI-1', abatimentoCentavos: 25050 } });
    expect(tx.solicitacaoReembolso.updateMany).toHaveBeenCalledWith({ where: { id: 'rb', status: 'APROVADO', adiantamentoId: null }, data: { adiantamentoId: ID, abatimentoCentavos: 25050 } });
    expect(tx.trilhaAuditoria.create).toHaveBeenCalledWith({ data: expect.objectContaining({ acao: 'ADIANTAMENTO_VINCULADO_REEMBOLSO', metadados: expect.objectContaining({ liquidoCentavos: 10025, saldoAdiantamentoCentavos: 0 }) }) });
  });
  it.each([{ solicitanteId: 'outro' }, { contratoId: 'outro' }, { liberadoEm: null }, { status: 'REJEITADO' }, { liberadoEm: new Date('2026-12-01T16:00:00Z') }])('recusa adiantamento incompatível: %j', async alteracao => {
    tx.solicitacaoAdiantamento.findUnique.mockResolvedValue({ ...adiantamento, ...alteracao });
    await expect(service.vincular('admin', 'rb', dto)).rejects.toMatchObject({ status: 422 });
    expect(tx.solicitacaoReembolso.updateMany).not.toHaveBeenCalled();
  });
  it('recusa saldo já consumido por outra despesa', async () => {
    tx.solicitacaoReembolso.aggregate.mockResolvedValue({ _sum: { abatimentoCentavos: 1 } });
    await expect(service.vincular('admin', 'rb', dto)).rejects.toMatchObject({ status: 422 });
  });
  it('recusa abatimento maior que o valor aprovado', async () => {
    tx.solicitacaoReembolso.findUnique.mockResolvedValue({ ...despesa, valorAprovadoCentavos: 1 });
    await expect(service.vincular('admin', 'rb', dto)).rejects.toMatchObject({ status: 422 });
  });
  it('recusa despesa previamente vinculada', async () => {
    tx.solicitacaoReembolso.findUnique.mockResolvedValue({ ...despesa, adiantamentoId: ID });
    await expect(service.vincular('admin', 'rb', dto)).rejects.toMatchObject({ status: 409 });
  });
  it.each([{ status: 'PENDENTE' }, { status: 'REJEITADO' }, { comprovanteHashSha256: '' }])('recusa despesa inelegível: %j', async alteracao => {
    tx.solicitacaoReembolso.findUnique.mockResolvedValue({ ...despesa, ...alteracao });
    await expect(service.vincular('admin', 'rb', dto)).rejects.toMatchObject({ status: 422 });
  });
  it('recusa período homologado', async () => {
    tx.fechamentoFinanceiro.findFirst.mockResolvedValue({ codigo: 'FEC-1' });
    await expect(service.vincular('admin', 'rb', dto)).rejects.toMatchObject({ status: 422 });
  });
  it('nega acesso de outro perfil e vínculo próprio', async () => {
    tx.usuario.findUnique.mockResolvedValueOnce({ ativo: true, papel: 'TECNICO_CAMPO' });
    await expect(service.vincular('admin', 'rb', dto)).rejects.toMatchObject({ status: 403 });
    await expect(service.vincular('tecnico', 'rb', dto)).rejects.toMatchObject({ status: 403 });
  });
  it('impede duplicidade concorrente sem registrar evento', async () => {
    tx.solicitacaoReembolso.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.vincular('admin', 'rb', dto)).rejects.toMatchObject({ status: 409 });
    expect(tx.trilhaAuditoria.create).not.toHaveBeenCalled();
  });
  it('propaga erro da auditoria para abortar transação', async () => {
    tx.trilhaAuditoria.create.mockRejectedValue(new Error('auditoria indisponível'));
    await expect(service.vincular('admin', 'rb', dto)).rejects.toThrow('auditoria indisponível');
  });
  it('lista apenas saldo disponível de adiantamentos liberados até a despesa', async () => {
    tx.solicitacaoAdiantamento.findMany.mockResolvedValue([
      { ...adiantamento, reembolsos: [{ abatimentoCentavos: 50 }] },
      { ...adiantamento, id: 'outro', liberadoEm: new Date('2026-12-01T16:00:00Z'), reembolsos: [] },
    ]);
    await expect(service.consultar('rb')).resolves.toEqual({ brutoCentavos: 35075, vinculo: null, opcoes: [{ id: ID, codigo: 'ADI-1', saldoCentavos: 25000 }] });
  });
  it('valida DTO sem aceitar dados de titular ou valor bruto enviados pelo cliente', () => {
    expect(validarVinculo({ ...dto, solicitanteId: 'outro' })).toEqual(dto);
    expect(() => validarVinculo({ ...dto, abatimentoCentavos: 1.1 })).toThrow();
    expect(() => validarVinculo({ ...dto, abatimentoCentavos: 0 })).toThrow();
    expect(() => validarVinculo({ ...dto, adiantamentoId: 'x' })).toThrow();
  });
});
