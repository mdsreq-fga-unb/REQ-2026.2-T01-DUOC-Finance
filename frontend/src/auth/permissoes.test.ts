import { describe, expect, it } from 'vitest'
import { PAPEIS, PERMISSOES, papelValido, possuiPapel } from './permissoes'

describe('CAR-07 / RN15 — matriz de autorização no frontend', () => {
  it('contem exatamente os quatro papeis canonicos', () => {
    expect(PAPEIS).toEqual([
      'ADMIN_SISTEMA', 'ADMIN_FINANCEIRO', 'GESTOR_OBRAS', 'TECNICO_CAMPO',
    ])
  })
  it('rejeita papel desconhecido', () => {
    expect(papelValido('ADMIN')).toBe(false)
    expect(papelValido(undefined)).toBe(false)
  })
  it('ADMIN_SISTEMA tem acesso a todas as telas do sistema', () => {
    for (const permitidos of Object.values(PERMISSOES)) {
      expect(possuiPapel('ADMIN_SISTEMA', permitidos)).toBe(true)
    }
  })
  it('somente administradores acessam cadastro e fechamento financeiro', () => {
    expect(possuiPapel('ADMIN_FINANCEIRO', PERMISSOES.colaboradores)).toBe(true)
    expect(possuiPapel('GESTOR_OBRAS', PERMISSOES.colaboradores)).toBe(false)
    expect(possuiPapel('TECNICO_CAMPO', PERMISSOES.fechamento)).toBe(false)
  })
  it('tecnico de campo pode criar e consultar seu RVT, mas nao homologar', () => {
    expect(possuiPapel('TECNICO_CAMPO', PERMISSOES.novoRvt)).toBe(true)
    expect(possuiPapel('TECNICO_CAMPO', PERMISSOES.historicoRvt)).toBe(true)
    expect(possuiPapel('TECNICO_CAMPO', PERMISSOES.homologacaoRvt)).toBe(false)
    expect(possuiPapel('ADMIN_FINANCEIRO', PERMISSOES.novoRvt)).toBe(false)
    expect(possuiPapel('GESTOR_OBRAS', PERMISSOES.historicoRvt)).toBe(false)
  })
  it('reserva gestão de acessos ao administrador do sistema', () => {
    expect(possuiPapel('ADMIN_SISTEMA', PERMISSOES.gestaoAcessos)).toBe(true)
    expect(possuiPapel('ADMIN_FINANCEIRO', PERMISSOES.gestaoAcessos)).toBe(false)
  })
  it('gestor de obras homologa apontamentos, financeiro e tecnico nao (RF32 / RN16)', () => {
    expect(possuiPapel('GESTOR_OBRAS', PERMISSOES.homologacaoRvt)).toBe(true)
    expect(possuiPapel('TECNICO_CAMPO', PERMISSOES.homologacaoRvt)).toBe(false)
    expect(possuiPapel('ADMIN_FINANCEIRO', PERMISSOES.homologacaoRvt)).toBe(false)
  })
  it('retificacao segue quem pode criar RVT (RF35)', () => {
    expect(PERMISSOES.retificarRvt).toEqual(PERMISSOES.novoRvt)
  })
  it('sem usuario nao existe permissao', () => {
    expect(possuiPapel(null, PERMISSOES.dashboard)).toBe(false)
    expect(possuiPapel(undefined, PERMISSOES.colaboradores)).toBe(false)
  })
  it('RF07 permite solicitar reembolso aos papeis habilitados', () => {
    expect(PAPEIS.filter((papel) => possuiPapel(papel, PERMISSOES.solicitarReembolso)))
      .toEqual(['ADMIN_SISTEMA', 'ADMIN_FINANCEIRO', 'GESTOR_OBRAS', 'TECNICO_CAMPO'])
  })
  it('RF08 reserva deliberacao de reembolso ao financeiro e admin do sistema', () => {
    expect(PAPEIS.filter((papel) => possuiPapel(papel, PERMISSOES.administrarReembolsos)))
      .toEqual(['ADMIN_SISTEMA', 'ADMIN_FINANCEIRO'])
  })
  it('CAR-05 permite acesso a contratos para sistema, financeiro e gestor de obras', () => {
    expect(PAPEIS.filter((papel) => possuiPapel(papel, PERMISSOES.contratos)))
      .toEqual(['ADMIN_SISTEMA', 'ADMIN_FINANCEIRO', 'GESTOR_OBRAS'])
    expect(possuiPapel('TECNICO_CAMPO', PERMISSOES.contratos)).toBe(false)
  })
  it('CAR-08 reserva trilha de auditoria aos administradores', () => {
    expect(PAPEIS.filter((papel) => possuiPapel(papel, PERMISSOES.auditoria)))
      .toEqual(['ADMIN_SISTEMA', 'ADMIN_FINANCEIRO'])
    expect(possuiPapel('GESTOR_OBRAS', PERMISSOES.auditoria)).toBe(false)
    expect(possuiPapel('TECNICO_CAMPO', PERMISSOES.auditoria)).toBe(false)
  })
})
