import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { AuthApi, ErroAuth } from '../services/auth.service'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Loader2,
  KeyRound,
  CheckCircle2,
} from 'lucide-react'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { useToast } from '../components/ui/useToast'
import { validateEmail, validateCPF } from '../utils/validators'
import { maskCPF } from '../utils/masks'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const toast = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showDevShortcuts, setShowDevShortcuts] = useState(false)

  useEffect(() => {
    if (!import.meta.env.DEV) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault()
        setShowDevShortcuts((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Erros de validação cliente (RNF03)
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')

  // Fluxo de Primeiro Acesso / Recuperação de Credenciais
  const [modoAuth, setModoAuth] = useState<'login' | 'solicitar' | 'redefinir'>(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('token') ? 'redefinir' : 'login'
  })
  const [recoveryIdentifier, setRecoveryIdentifier] = useState('')
  const [recoveryError, setRecoveryError] = useState('')
  const [recoverySuccess, setRecoverySuccess] = useState(false)
  const [recoveryMensagem, setRecoveryMensagem] = useState('')
  const [linkDemonstracao, setLinkDemonstracao] = useState('')
  const [isRecovering, setIsRecovering] = useState(false)

  const [resetToken, setResetToken] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('token') ?? ''
  })
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('')
  const [resetError, setResetError] = useState('')
  const [isResetting, setIsResetting] = useState(false)

  const handleEmailChange = (val: string) => {
    setEmail(val)
    if (emailError) setEmailError('')
  }

  const handlePasswordChange = (val: string) => {
    setPassword(val)
    if (passwordError) setPasswordError('')
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    let hasError = false

    if (!email.trim()) {
      setEmailError('O e-mail é obrigatório.')
      hasError = true
    } else if (!validateEmail(email)) {
      setEmailError('Informe um e-mail válido (ex: seu.nome@duoc.com.br).')
      hasError = true
    }

    if (!password.trim()) {
      setPasswordError('A senha é obrigatória.')
      hasError = true
    } else if (password.length < 6) {
      setPasswordError('A senha deve ter no mínimo 6 caracteres.')
      hasError = true
    }

    if (hasError) return

    setIsLoading(true)

    try {
      await login(email.trim().toLowerCase(), password)
      toast.success('Autenticado com sucesso!')
      const origem = (location.state as { from?: { pathname?: unknown } } | null)?.from?.pathname
      const destino = typeof origem === 'string' && origem.startsWith('/') && !origem.startsWith('//')
        ? origem : '/'
      navigate(destino, { replace: true })
    } catch (erro) {
      if (erro instanceof ErroAuth && erro.status === 403 && /senha expirada/i.test(erro.message)) {
        navigate('/trocar-senha', { replace: true, state: { email: email.trim().toLowerCase() } })
        return
      }
      const mensagem = erro instanceof ErroAuth ? erro.message : 'Não foi possível acessar o servidor.'
      setPasswordError(mensagem)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRecoverySubmit = async (e: FormEvent) => {
    e.preventDefault()
    setRecoveryError('')

    const isEmailValid = validateEmail(recoveryIdentifier)
    const isCPFValid = validateCPF(recoveryIdentifier)

    if (!isEmailValid && !isCPFValid) {
      setRecoveryError(
        'Por favor, informe um CPF válido (11 dígitos) ou e-mail cadastrado.',
      )
      return
    }

    setIsRecovering(true)
    try {
      const resp = await AuthApi.solicitarRecuperacao(recoveryIdentifier)
      setRecoveryMensagem(resp.mensagem)
      setLinkDemonstracao(resp.linkDemonstracao || resp.tokenDemonstracao || '')
      setRecoverySuccess(true)
    } catch (erro) {
      setRecoveryError(
        erro instanceof ErroAuth ? erro.message : 'Não foi possível enviar a solicitação.',
      )
    } finally {
      setIsRecovering(false)
    }
  }

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setResetError('')

    if (!resetToken.trim()) {
      setResetError('Cole o link ou código de recuperação recebido.')
      return
    }
    if (novaSenha.length < 12) {
      setResetError('A nova senha deve ter no mínimo 12 caracteres.')
      return
    }
    if (novaSenha !== confirmarNovaSenha) {
      setResetError('A confirmação não confere com a nova senha.')
      return
    }

    setIsResetting(true)
    try {
      await AuthApi.redefinirSenha(resetToken, novaSenha)
      toast.success('Senha redefinida com sucesso! Entre com sua nova senha.')
      setResetToken('')
      setNovaSenha('')
      setConfirmarNovaSenha('')
      setPassword('')
      setModoAuth('login')
    } catch (erro) {
      setResetError(
        erro instanceof ErroAuth ? erro.message : 'Não foi possível redefinir a senha.',
      )
    } finally {
      setIsResetting(false)
    }
  }

  return (
    <div className="min-h-screen w-screen grid grid-cols-1 lg:grid-cols-2 bg-surface">
      {/* 1. Coluna Esquerda: Hero Banner Institucional (apenas em telas grandes) */}
      <div className="hidden lg:flex relative flex-col justify-between p-12 overflow-hidden bg-dark">
        <div
          className="absolute inset-0 bg-cover transition-transform duration-700"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1686150360446-ee7eae8026cf?auto=format&fit=crop&w=1600&q=80')",
            backgroundPosition: 'center 85%',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark/95 via-dark/40 to-transparent" />

        {/* Topo do Banner */}
        <div className="relative z-10">
          <p className="text-[11px] font-semibold tracking-[0.25em] uppercase text-white/70">
            Arquitetura · Engenharia · Gestão
          </p>
        </div>

        {/* Rodapé do Banner */}
        <div className="relative z-10 max-w-lg space-y-4">
          <div className="w-12 h-1 bg-gold rounded-full" />
          <h2 className="text-3xl xl:text-4xl font-bold text-white leading-tight tracking-tight">
            Solidez em cada projeto.
            <br />
            Clareza em cada decisão.
          </h2>
          <p className="text-sm text-white/80 leading-relaxed font-light">
            O cuidado que transforma espaços também está presente na gestão do
            nosso negócio.
          </p>
        </div>
      </div>

      {/* 2. Coluna Direita: Formulário de Autenticação */}
      <div className="flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-surface overflow-y-auto">
        <div className="w-full max-w-md space-y-8 py-6">
          {/* Cabeçalho do Formulário / Logotipo */}
          <div className="space-y-4">
            <div>
              <img
                src="/duoc-finance-logo.svg"
                alt="DUOC Finance"
                className="h-11 w-auto"
              />
            </div>

            <div className="pt-2">
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                {modoAuth === 'login'
                  ? 'Bem-vindo à DUOC Finance'
                  : modoAuth === 'solicitar'
                    ? 'Recuperação & Primeiro Acesso'
                    : 'Definir Nova Senha'}
              </span>
              <h1 className="text-2xl font-bold text-dark mt-1">
                {modoAuth === 'login'
                  ? 'Uma gestão que conecta.'
                  : modoAuth === 'solicitar'
                    ? 'Receber link de acesso'
                    : 'Cadastre sua nova senha'}
              </h1>
              <p className="text-sm text-muted mt-1 leading-relaxed">
                {modoAuth === 'login'
                  ? 'Acesse seu espaço de trabalho e acompanhe o que faz nossos projetos acontecerem.'
                  : modoAuth === 'solicitar'
                    ? 'Informe seu e-mail corporativo ou CPF para receber um link de uso único válido por 30 minutos.'
                    : 'Cole o link ou código recebido e defina uma nova senha de acesso (mínimo 12 caracteres).'}
              </p>
            </div>
          </div>

          {modoAuth === 'login' && (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                label="E-mail"
                type="email"
                placeholder="seu.nome@duoc.com.br"
                leftIcon={Mail}
                value={email}
                error={emailError}
                onChange={(e) => handleEmailChange(e.target.value)}
                disabled={isLoading}
                required
              />

              <Input
                label="Senha"
                type={showPassword ? 'text' : 'password'}
                placeholder="Digite sua senha"
                leftIcon={Lock}
                value={password}
                error={passwordError}
                onChange={(e) => handlePasswordChange(e.target.value)}
                disabled={isLoading}
                required
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-muted hover:text-dark transition-colors cursor-pointer p-1"
                    aria-label={showPassword ? 'Ocultar senha' : 'Ver senha'}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                }
              />

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setModoAuth('redefinir')
                    setResetError('')
                  }}
                  className="text-muted hover:text-dark font-medium transition-colors cursor-pointer"
                >
                  Já tenho um código/link
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModoAuth('solicitar')
                    setRecoverySuccess(false)
                    setRecoveryIdentifier('')
                    setRecoveryError('')
                    setLinkDemonstracao('')
                  }}
                  className="text-primary hover:text-primary-dark font-medium transition-colors cursor-pointer"
                >
                  Primeiro acesso / Esqueci minha senha
                </button>
              </div>

              <Button
                type="submit"
                variant="primary"
                disabled={isLoading}
                className="w-full h-11 text-sm font-semibold flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Validando credenciais...</span>
                  </>
                ) : (
                  <>
                    <span>Entrar</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          )}

          {modoAuth === 'solicitar' && (
            <div className="space-y-4">
              {recoverySuccess ? (
                <div className="space-y-4 rounded-xl border border-border bg-surface-subtle/50 p-5">
                  <div className="flex items-center gap-2.5 text-emerald-700">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <h2 className="text-sm font-bold">Solicitação registrada</h2>
                  </div>
                  <p className="text-xs text-muted leading-relaxed">
                    {recoveryMensagem ||
                      'Se o dado informado constar na base da DUOC Finance, um link seguro válido por 30 minutos foi emitido.'}
                  </p>
                  {linkDemonstracao && (
                    <div className="rounded-lg border border-primary/20 bg-primary-light/60 p-3 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                        Link gerado para ambiente de demonstração
                      </p>
                      <p className="text-[11px] font-mono break-all text-dark select-all">
                        {linkDemonstracao}
                      </p>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        className="w-full"
                        onClick={() => {
                          setResetToken(linkDemonstracao)
                          setResetError('')
                          setModoAuth('redefinir')
                        }}
                      >
                        Usar este link e definir nova senha
                      </Button>
                    </div>
                  )}
                  <div className="flex gap-2 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => setModoAuth('login')}
                    >
                      Voltar ao login
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      className="flex-1"
                      onClick={() => {
                        setResetError('')
                        setModoAuth('redefinir')
                      }}
                    >
                      Digitar código/link
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRecoverySubmit} className="space-y-4" noValidate>
                  <Input
                    label="CPF ou E-mail Corporativo"
                    placeholder="000.000.000-00 ou nome@duoc.com.br"
                    leftIcon={Mail}
                    value={recoveryIdentifier}
                    error={recoveryError}
                    onChange={(e) => {
                      const val = e.target.value
                      if (/^\d+$/.test(val.replace(/\D/g, '')) && !val.includes('@')) {
                        setRecoveryIdentifier(maskCPF(val))
                      } else {
                        setRecoveryIdentifier(val)
                      }
                    }}
                    disabled={isRecovering}
                    required
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    disabled={isRecovering}
                    className="w-full h-11 text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    {isRecovering ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Gerando link...</span>
                      </>
                    ) : (
                      <>
                        <span>Enviar link de acesso</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      onClick={() => setModoAuth('login')}
                      className="inline-flex items-center gap-1 text-muted hover:text-dark font-medium cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Voltar ao login
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResetError('')
                        setModoAuth('redefinir')
                      }}
                      className="text-primary hover:text-primary-dark font-medium cursor-pointer"
                    >
                      Já tenho o link/código
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {modoAuth === 'redefinir' && (
            <form onSubmit={handleResetSubmit} className="space-y-4" noValidate>
              <Input
                label="Link ou código de recuperação"
                placeholder="Cole o link (/login?token=...) ou o código"
                leftIcon={KeyRound}
                value={resetToken}
                onChange={(e) => {
                  setResetToken(e.target.value)
                  if (resetError) setResetError('')
                }}
                disabled={isResetting}
                required
              />

              <Input
                label="Nova senha (mín. 12 caracteres)"
                type={showPassword ? 'text' : 'password'}
                placeholder="Digite a nova senha"
                leftIcon={Lock}
                value={novaSenha}
                onChange={(e) => {
                  setNovaSenha(e.target.value)
                  if (resetError) setResetError('')
                }}
                disabled={isResetting}
                required
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-muted hover:text-dark transition-colors cursor-pointer p-1"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />

              <Input
                label="Confirmar nova senha"
                type={showPassword ? 'text' : 'password'}
                placeholder="Repita a nova senha"
                leftIcon={Lock}
                value={confirmarNovaSenha}
                error={resetError}
                onChange={(e) => {
                  setConfirmarNovaSenha(e.target.value)
                  if (resetError) setResetError('')
                }}
                disabled={isResetting}
                required
              />

              <Button
                type="submit"
                variant="primary"
                disabled={isResetting}
                className="w-full h-11 text-sm font-semibold flex items-center justify-center gap-2"
              >
                {isResetting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Redefinindo senha...</span>
                  </>
                ) : (
                  <>
                    <span>Salvar nova senha</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setModoAuth('login')}
                  className="inline-flex items-center gap-1 text-muted hover:text-dark font-medium cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Voltar ao login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRecoverySuccess(false)
                    setRecoveryError('')
                    setModoAuth('solicitar')
                  }}
                  className="text-primary hover:text-primary-dark font-medium cursor-pointer"
                >
                  Solicitar novo link
                </button>
              </div>
            </form>
          )}

          {/* Acesso requer credenciais reais; atalhos apenas em DEV. */}
          <p className="text-center text-xs text-muted pt-2">
            Entre com suas credenciais corporativas autorizadas.
          </p>

          {import.meta.env.DEV && showDevShortcuts && (
            <div className="rounded-xl border border-border bg-surface-subtle/60 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-muted">
                <span>Atalhos DEV</span>
                <span>Ctrl+Shift+L ou Alt+Shift+1..4 / 0</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { rotulo: '1 · Admin Sistema', email: 'contateste01@duoc.com.br', senha: 'contateste27' },
                  { rotulo: '2 · Financeiro', email: 'financeiro.teste@duoc.com.br', senha: 'financeiro2027' },
                  { rotulo: '3 · Gestor Obras', email: 'gestor.teste@duoc.com.br', senha: 'gestorobras27' },
                  { rotulo: '4 · Técnico Campo', email: 'tecnico.rbac.teste@duoc.com.br', senha: 'testetecnico27' },
                ].map((perfil) => (
                  <button
                    key={perfil.email}
                    type="button"
                    disabled={isLoading}
                    onClick={async () => {
                      setIsLoading(true)
                      try {
                        await login(perfil.email, perfil.senha)
                        toast.success(`Entrou como ${perfil.rotulo}`)
                        navigate('/', { replace: true })
                      } catch (err) {
                        setPasswordError(err instanceof ErroAuth ? err.message : 'Falha no login DEV.')
                      } finally {
                        setIsLoading(false)
                      }
                    }}
                    className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-left text-xs font-medium text-dark hover:border-primary hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {perfil.rotulo}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
