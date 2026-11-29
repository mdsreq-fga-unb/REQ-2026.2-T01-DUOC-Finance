import { useEffect, useRef, useState } from 'react'
import Button from '../ui/Button'
import { AuthApi } from '../../services/auth.service'

interface Notificacao {
  id: string
  tipo: 'reembolso' | 'adiantamento'
  codigo: string
  status: 'APROVADO' | 'REJEITADO'
  parecer: string | null
  deliberadoEm: string
}
const base = '/api/notificacoes-financeiras'

/** RN27: consulta automática das decisões do próprio usuário enquanto a página está aberta. */
export default function NotificacoesFinanceiras() {
  const [itens, setItens] = useState<Notificacao[]>([])
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [ocupado, setOcupado] = useState('')
  const [versao, setVersao] = useState(0)
  const consultaEmCurso = useRef<symbol | null>(null)
  useEffect(() => {
    const controle = new AbortController()
    const ciclo = Symbol()
    async function consultar() {
      if (controle.signal.aborted || consultaEmCurso.current === ciclo) return
      consultaEmCurso.current = ciclo
      try {
        const resposta = await AuthApi.requisicaoAutenticada(base)
        if (!resposta.ok) throw new Error('Não foi possível consultar as notificações.')
        const dados = await resposta.json() as Notificacao[]
        if (!controle.signal.aborted) { setItens(dados); setErro('') }
      } catch { if (!controle.signal.aborted) setErro('Não foi possível consultar as notificações.') }
      finally {
        if (consultaEmCurso.current === ciclo) consultaEmCurso.current = null
        if (!controle.signal.aborted) setCarregando(false)
      }
    }
    void consultar()
    const timer = window.setInterval(() => void consultar(), 30000)
    return () => { controle.abort(); window.clearInterval(timer) }
  }, [versao])
  async function ler(item: Notificacao) {
    const chave = `${item.tipo}/${item.id}`
    setOcupado(chave)
    try {
      const resposta = await AuthApi.requisicaoAutenticada(`${base}/${chave}/lida`, { method: 'POST' })
      if (!resposta.ok) throw new Error('Falha ao registrar leitura.')
      setItens(atuais => atuais.filter(n => `${n.tipo}/${n.id}` !== chave))
      setVersao(v => v + 1)
    } catch { setErro('Não foi possível registrar a leitura.') }
    finally { setOcupado('') }
  }
  return <section className="rounded-xl border border-border bg-surface p-5 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-semibold text-dark">Notificações financeiras</h2>
      <Button variant="secondary" size="sm" onClick={() => setVersao(v => v + 1)}>Atualizar</Button>
    </div>
    {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
    <output className="block text-sm text-muted">{carregando ? 'Consultando decisões...' : itens.length ? `${itens.length} decisão(ões) não lida(s)` : 'Nenhuma nova decisão.'}</output>
    {itens.map(item => <article key={`${item.tipo}/${item.id}`} className="border-t border-border pt-3 space-y-1 text-sm">
      <p className="font-semibold">{item.tipo === 'reembolso' ? 'Reembolso' : 'Adiantamento'} {item.codigo} — {item.status === 'APROVADO' ? 'Aprovado' : 'Rejeitado'}</p>
      {item.parecer && <p className="whitespace-pre-wrap break-words">{item.parecer}</p>}
      <p className="text-xs text-muted">{new Date(item.deliberadoEm).toLocaleString('pt-BR')}</p>
      <Button size="sm" variant="secondary" disabled={Boolean(ocupado)} onClick={() => void ler(item)}>Marcar como lida</Button>
    </article>)}
  </section>
}
