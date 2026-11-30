import { Link, NavLink, useNavigate } from 'react-router-dom'
import type { NavItem } from '../../types/navigation'
import Button from '../ui/Button'
import { useAuth } from '../../auth/AuthContext'
import { PERMISSOES, possuiPapel, type Papel } from '../../auth/permissoes'

import {
  LayoutDashboard,
  Users,
  CircleDollarSign,
  LogOut,
  History,
  ClipboardCheck,
  X,
  ReceiptText,
  BriefcaseBusiness,
  Settings,
} from 'lucide-react'

interface GrupoMenu {
  titulo: string
  itens: (NavItem & { papeis: readonly Papel[] })[]
}

const gruposMenu: GrupoMenu[] = [
  {
    titulo: 'Principal',
    itens: [
      {
        iconName: LayoutDashboard,
        title: 'Visão Geral',
        path: '/',
        papeis: PERMISSOES.dashboard,
      },
    ],
  },
  {
    titulo: 'Operacional & Campo',
    itens: [
      {
        iconName: Users,
        title: 'Colaboradores',
        path: '/colaboradores',
        papeis: PERMISSOES.colaboradores,
        badge: 'RF01',
      },
      {
        iconName: BriefcaseBusiness,
        title: 'Contratos',
        path: '/contratos',
        papeis: PERMISSOES.contratos,
        badge: 'RF33',
      },
      {
        iconName: History,
        title: 'Meus Apontamentos',
        path: '/rvt/historico',
        papeis: PERMISSOES.historicoRvt,
      },
      {
        iconName: ClipboardCheck,
        title: 'Homologar Apontamentos',
        path: '/rvt/homologacao',
        papeis: PERMISSOES.homologacaoRvt,
        badge: 'RF32',
      },
    ],
  },
  {
    titulo: 'Financeiro & Reembolsos',
    itens: [
      {
        iconName: ReceiptText,
        title: 'Meus reembolsos',
        path: '/reembolsos/meus',
        papeis: PERMISSOES.solicitarReembolso,
      },
      {
        iconName: ReceiptText,
        title: 'Administração de reembolsos',
        path: '/reembolsos/administracao',
        papeis: PERMISSOES.administrarReembolsos,
        badge: 'RF08',
      },
      {
        iconName: ClipboardCheck,
        title: 'Aprovação RVT',
        path: '/rvt/aprovacao',
        papeis: PERMISSOES.aprovacaoRvt,
        badge: 'CAR-03',
      },
      {
        iconName: ClipboardCheck,
        title: 'Aprovação de Diárias',
        path: '/diarias/aprovacao',
        papeis: PERMISSOES.aprovacaoDiarias,
        badge: 'RF27',
      },
      {
        iconName: CircleDollarSign,
        title: 'Fechamento',
        path: '/fechamento',
        papeis: PERMISSOES.fechamento,
        badge: 'RF05',
      },
    ],
  },
  {
    titulo: 'Governança & Conta',
    itens: [
      {
        iconName: History,
        title: 'Trilha de Auditoria',
        path: '/auditoria',
        papeis: PERMISSOES.auditoria,
        badge: 'CAR-08',
      },
      {
        iconName: Settings,
        title: 'Configurações',
        path: '/configuracoes',
        papeis: PERMISSOES.configuracoes,
      },
    ],
  },
]

interface SidebarProps {
  /** Estado da gaveta em telas menores que md */
  aberta: boolean
  onFechar: () => void
}

export default function Sidebar({ aberta, onFechar }: SidebarProps) {
  const navigate = useNavigate()
  const { usuario, logout } = useAuth()

  const gruposPermitidos = gruposMenu
    .map((grupo) => ({
      ...grupo,
      itens: grupo.itens.filter((item) => possuiPapel(usuario?.papel, item.papeis)),
    }))
    .filter((grupo) => grupo.itens.length > 0)

  const handleLogout = async () => {
    onFechar()
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      {/* Fundo escurecido da gaveta (somente mobile) */}
      <div
        className={`fixed inset-0 z-30 bg-dark/40 md:hidden transition-opacity ${
          aberta ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onFechar}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 h-dvh bg-surface border-r border-border flex flex-col shrink-0 shadow-2xs transition-transform duration-200 md:static md:translate-x-0 ${
          aberta ? 'translate-x-0 shadow-lg' : '-translate-x-full'
        }`}
      >
        {/* 1. Cabeçalho / Logotipo */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-border gap-3">
          <Link to="/" onClick={onFechar} className="flex items-center focus:outline-hidden">
            <img
              src="/duoc-finance-logo.svg"
              alt="DUOC Finance"
              className="h-9 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={onFechar}
            className="md:hidden ml-auto w-9 h-9 rounded-lg flex items-center justify-center text-muted hover:text-primary hover:bg-surface-subtle cursor-pointer"
            aria-label="Fechar menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 2. Menu de Navegação Agrupado por Tema */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {gruposPermitidos.map((grupo) => (
            <div key={grupo.titulo} className="space-y-1">
              <p className="px-3 text-[11px] font-semibold text-muted uppercase tracking-wider mb-1.5">
                {grupo.titulo}
              </p>

              {grupo.itens.map(({ title, path, badge, iconName: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  end={path === '/'}
                  onClick={onFechar}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-primary-light text-primary border border-primary/30 font-semibold shadow-2xs'
                        : 'text-dark/80 hover:text-primary hover:bg-primary-light/50'
                    }`
                  }
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {Icon && <Icon className="w-4 h-4 shrink-0" />}
                    <span className="truncate">{title}</span>
                  </div>

                  {badge && (
                    <span className="ml-2 shrink-0 text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-surface-subtle text-muted border border-border">
                      {badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* 3. Rodapé do Usuário (atalho para Meu Perfil / Configurações) */}
        <div className="p-3 border-t border-border flex items-center gap-2 bg-surface-subtle/50">
          <Link
            to="/configuracoes"
            onClick={onFechar}
            title="Ver perfil e configurações"
            className="flex-1 min-w-0 flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-surface transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-primary-light border border-primary/20 flex items-center justify-center text-sm font-bold text-primary shrink-0">
              {usuario?.email?.slice(0, 2).toUpperCase() ?? 'DU'}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-dark truncate">
                {usuario?.email}
              </p>
              <p className="text-xs text-muted truncate">
                {usuario?.papel.replaceAll('_', ' ')}
              </p>
            </div>
          </Link>

          <Button
            variant="ghost"
            size="sm"
            className="p-2 text-muted hover:text-primary hover:bg-primary-light/60 shrink-0"
            title="Sair do sistema"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </aside>
    </>
  )
}
