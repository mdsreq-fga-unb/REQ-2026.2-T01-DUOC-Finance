import { useEffect } from 'react'
import { BrowserRouter, useNavigate } from 'react-router-dom'
import AppRoutes from './routes'
import { ToastProvider } from './components/ui/Toast'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { useToast } from './components/ui/useToast'

const CONTAS_DEV: Record<string, { email: string; senha: string; rotulo: string }> = {
  '1': { email: 'contateste01@duoc.com.br', senha: 'contateste27', rotulo: 'Admin do Sistema' },
  '2': { email: 'financeiro.teste@duoc.com.br', senha: 'financeiro2027', rotulo: 'Admin Financeiro' },
  '3': { email: 'gestor.teste@duoc.com.br', senha: 'gestorobras27', rotulo: 'Gestor de Obras' },
  '4': { email: 'tecnico.rbac.teste@duoc.com.br', senha: 'testetecnico27', rotulo: 'Técnico de Campo' },
}

function DevAuthShortcuts() {
  const { autenticado, login, logout } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  useEffect(() => {
    if (!import.meta.env.DEV) return

    async function onKeyDown(e: KeyboardEvent) {
      const tecla = e.key.toLowerCase()

      // Ctrl + Shift + L: alterna entre sair da conta ou entrar como Admin do Sistema
      if (e.ctrlKey && e.shiftKey && !e.altKey && tecla === 'l') {
        e.preventDefault()
        if (autenticado) {
          await logout()
          navigate('/login', { replace: true })
          toast.info('Sessão encerrada (atalho DEV).')
        } else {
          const conta = CONTAS_DEV['1']
          await login(conta.email, conta.senha)
          navigate('/', { replace: true })
          toast.success(`Autenticado como ${conta.rotulo} (DEV).`)
        }
        return
      }

      // Alt + Shift + 1..4 (troca/entra no perfil) ou 0 (sair da conta)
      if (e.altKey && e.shiftKey && !e.ctrlKey) {
        if (tecla === '0' || e.code === 'Digit0') {
          e.preventDefault()
          await logout()
          navigate('/login', { replace: true })
          toast.info('Sessão encerrada (atalho DEV).')
          return
        }

        const digito = e.code.startsWith('Digit') ? e.code.slice(5) : tecla
        const conta = CONTAS_DEV[digito]
        if (!conta) return

        e.preventDefault()
        if (autenticado) {
          await logout()
        }
        await login(conta.email, conta.senha)
        navigate('/', { replace: true })
        toast.success(`Perfil DEV: ${conta.rotulo}`)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [autenticado, login, logout, navigate, toast])

  return null
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <DevAuthShortcuts />
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  )
}
