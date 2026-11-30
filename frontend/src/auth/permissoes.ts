/**
 * CAR-07 / RN15 — matriz canônica de autorização da interface.
 * O backend deve validar papéis novamente:
 * esconder links e proteger rotas React não substitui autorização REST (403).
 */
export const PAPEIS = [
  'ADMIN_SISTEMA',
  'ADMIN_FINANCEIRO',
  'GESTOR_OBRAS',
  'TECNICO_CAMPO',
] as const

export type Papel = (typeof PAPEIS)[number]

export function papelValido(valor: unknown): valor is Papel {
  return typeof valor === 'string' && PAPEIS.some((papel) => papel === valor)
}

export const PERMISSOES = {
  dashboard: PAPEIS,
  colaboradores: ['ADMIN_SISTEMA', 'ADMIN_FINANCEIRO'],
  novoRvt: ['ADMIN_SISTEMA', 'TECNICO_CAMPO'],
  historicoRvt: ['ADMIN_SISTEMA', 'TECNICO_CAMPO'],
  aprovacaoRvt: ['ADMIN_SISTEMA', 'ADMIN_FINANCEIRO'],
  /** RF35 — o backend ainda confere autoria, status e prazo (RN02) */
  retificarRvt: ['ADMIN_SISTEMA', 'TECNICO_CAMPO'],
  /** RF32 / RN16 — só o gestor de obras (e admin do sistema) delibera apontamentos */
  homologacaoRvt: ['ADMIN_SISTEMA', 'GESTOR_OBRAS'],
  aprovacaoDiarias: ['ADMIN_SISTEMA', 'ADMIN_FINANCEIRO'],
  reembolsos: PAPEIS,
  /** RF07 — solicitação e consulta de reembolsos */
  solicitarReembolso: PAPEIS,
  /** RF08 — análise e decisão financeira */
  administrarReembolsos: ['ADMIN_SISTEMA', 'ADMIN_FINANCEIRO'],
  fechamento: ['ADMIN_SISTEMA', 'ADMIN_FINANCEIRO'],
  configuracoes: PAPEIS,
  gestaoAcessos: ['ADMIN_SISTEMA'],
  auditoria: ['ADMIN_SISTEMA', 'ADMIN_FINANCEIRO'],
  contratos: ['ADMIN_SISTEMA', 'ADMIN_FINANCEIRO', 'GESTOR_OBRAS'],
} as const satisfies Record<string, readonly Papel[]>

export function possuiPapel(
  papel: Papel | null | undefined,
  permitidos: readonly Papel[],
): boolean {
  return papel !== undefined && papel !== null && permitidos.includes(papel)
}
