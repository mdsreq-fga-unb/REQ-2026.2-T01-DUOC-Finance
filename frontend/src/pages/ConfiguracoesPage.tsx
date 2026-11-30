import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KeyRound, LogOut, Settings, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { PERMISSOES, possuiPapel, type Papel } from '../auth/permissoes'
import Button from '../components/ui/Button'
import GestaoAcessosPage from './GestaoAcessosPage'

const DESCRICAO_PAPEIS: Record<Papel, { titulo: string; resumo: string }> = {
  ADMIN_SISTEMA: {
    titulo: 'Administrador do Sistema',
    resumo: 'Acesso completo a todos os módulos, configurações, gestão de acessos e trilha de auditoria.',
  },
  ADMIN_FINANCEIRO: {
    titulo: 'Administrador Financeiro',
    resumo: 'Gestão de colaboradores, contratos, aprovação de RVT/diárias, reembolsos, fechamento e auditoria.',
  },
  GESTOR_OBRAS: {
    titulo: 'Gestor de Obras',
    resumo: 'Homologação de apontamentos (RVT) dos contratos sob sua responsabilidade, consulta de contratos e reembolsos.',
  },
  TECNICO_CAMPO: {
    titulo: 'Técnico de Campo',
    resumo: 'Registro e retificação de apontamentos (RVT) e solicitação/acompanhamento de reembolsos e adiantamentos.',
  },
}

type AbaConfig = 'perfil' | 'acessos'

export default function ConfiguracoesPage({ abaInicial = 'perfil' }: { abaInicial?: AbaConfig }) {
  const navigate = useNavigate()
  const { usuario, logout } = useAuth()
  const podeGerirAcessos = possuiPapel(usuario?.papel, PERMISSOES.gestaoAcessos)
  const [aba, setAba] = useState<AbaConfig>(
    abaInicial === 'acessos' && podeGerirAcessos ? 'acessos' : 'perfil',
  )

  const infoPapel = usuario?.papel ? DESCRICAO_PAPEIS[usuario.papel] : null

  async function sair() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="space-y-6 pb-12">
      <header className="border-b border-border pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-bold text-dark">Configurações e Perfil</h1>
          <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary-light text-primary border border-primary/20">
            Conta · CAR-07
          </span>
        </div>
        <p className="mt-1 text-xs text-muted leading-relaxed">
          Visualize seus dados de acesso, gerencie sua senha e, para administradores, configure perfis do sistema.
        </p>
      </header>

      <div className="flex gap-2 border-b border-border" role="tablist" aria-label="Seções de configurações">
        <button
          type="button"
          role="tab"
          aria-selected={aba === 'perfil'}
          onClick={() => setAba('perfil')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
            aba === 'perfil'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-muted hover:text-dark'
          }`}
        >
          <UserRound className="h-4 w-4" />
          Meu Perfil
        </button>

        {podeGerirAcessos && (
          <button
            type="button"
            role="tab"
            aria-selected={aba === 'acessos'}
            onClick={() => setAba('acessos')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
              aba === 'acessos'
                ? 'border-primary text-primary font-semibold'
                : 'border-transparent text-muted hover:text-dark'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            Gestão de Acessos (RF14)
          </button>
        )}
      </div>

      {aba === 'perfil' ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary-light border border-primary/20 flex items-center justify-center text-base font-bold text-primary">
                {usuario?.email?.slice(0, 2).toUpperCase() ?? 'DU'}
              </div>
              <div>
                <h2 className="text-base font-bold text-dark">{usuario?.email}</h2>
                <p className="text-xs font-semibold text-primary">
                  {infoPapel?.titulo ?? usuario?.papel}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-surface-subtle/60 p-4 space-y-2 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Escopo do seu perfil ({usuario?.papel})
              </p>
              <p className="text-dark leading-relaxed">
                {infoPapel?.resumo ?? 'Perfil autenticado no DUOC Finance.'}
              </p>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              <h2 className="text-base font-bold text-dark">Segurança da conta</h2>
            </div>
            <p className="text-sm text-muted">
              A renovação de senha encerra todas as sessões ativas para proteger sua conta corporativa (RF24).
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => navigate('/trocar-senha', { state: { email: usuario?.email } })}
              >
                <KeyRound className="h-4 w-4" />
                Alterar senha
              </Button>
              <Button variant="secondary" onClick={() => void sair()}>
                <LogOut className="h-4 w-4" />
                Sair do sistema
              </Button>
            </div>
          </section>
        </div>
      ) : (
        <GestaoAcessosPage />
      )}
    </div>
  )
}
