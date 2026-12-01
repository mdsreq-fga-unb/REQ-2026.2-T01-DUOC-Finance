import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../ui/Button'
import { AuthApi } from '../../services/auth.service'
import { useAuth } from '../../auth/AuthContext'
import { formatarCentavos, reaisParaCentavos } from '../../utils/fechamento'

type Dados = { brutoCentavos: number; vinculo: { id: string; codigo: string; abatimentoCentavos: number } | null;
  opcoes: { id: string; codigo: string; saldoCentavos: number }[] }
async function consultar(id: string, corpo?: object): Promise<Dados> {
  const resposta = await AuthApi.requisicaoAutenticada(`/api/prestacao-adiantamentos/${encodeURIComponent(id)}`, corpo ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo),
  } : undefined)
  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => null)
    throw new Error(Array.isArray(erro?.message) ? erro.message.join(' ') : erro?.message || 'Não foi possível consultar a prestação de contas.')
  }
  return resposta.json() as Promise<Dados>
}
const campo = 'block w-full rounded-lg border border-border bg-surface p-2 text-sm text-dark'
export default function PrestacaoAdiantamento({ reembolsoId }: { reembolsoId: string }) {
  const { usuario } = useAuth()
  const financeiro = usuario?.papel === 'ADMIN_FINANCEIRO'
  const [dados, setDados] = useState<Dados | null>(null)
  const [erro, setErro] = useState('')
  const [adiantamentoId, setAdiantamentoId] = useState('')
  const [valor, setValor] = useState('')
  const [justificativa, setJustificativa] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [versao, setVersao] = useState(0)
  useEffect(() => {
    if (!financeiro) return
    const controle = new AbortController()
    void consultar(reembolsoId).then(d => { if (!controle.signal.aborted) { setDados(d); setErro('') } })
      .catch(e => { if (!controle.signal.aborted) setErro(e instanceof Error ? e.message : 'Falha na consulta.') })
    return () => controle.abort()
  }, [reembolsoId, financeiro, versao])
  async function vincular(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!dados || ocupado) return
    const abatimentoCentavos = reaisParaCentavos(valor)
    const opcao = dados.opcoes.find(a => a.id === adiantamentoId)
    if (!opcao || abatimentoCentavos === null || abatimentoCentavos <= 0 || abatimentoCentavos > Math.min(opcao.saldoCentavos, dados.brutoCentavos) || justificativa.trim().length < 15) {
      setErro('Confira a referência, o limite do abatimento e a justificativa.'); return
    }
    setOcupado(true); setErro('')
    try { setDados(await consultar(reembolsoId, { adiantamentoId, abatimentoCentavos, justificativa })) }
    catch (e) { setErro(e instanceof Error ? e.message : 'Falha ao vincular.') }
    finally { setOcupado(false) }
  }
  if (!financeiro) return null
  return <section className="rounded-lg border border-border p-4 space-y-3">
    <h3 className="font-semibold text-dark">Prestação de contas · adiantamento</h3>
    {erro && <div role="alert" className="text-red-700 text-sm">{erro} <button type="button" className="underline" onClick={() => setVersao(v => v + 1)}>Atualizar</button></div>}
    {!dados && !erro && <p className="text-sm text-muted">Consultando adiantamentos elegíveis...</p>}
    {dados && <p>Despesa aprovada: <strong>{formatarCentavos(dados.brutoCentavos)}</strong></p>}
    {dados?.vinculo ? <div className="space-y-1 text-sm">
      <p>Adiantamento vinculado: <strong>{dados.vinculo.codigo}</strong></p>
      <p>Abatimento: {formatarCentavos(dados.vinculo.abatimentoCentavos)}</p>
      <p>Saldo de reembolso a pagar: <strong>{formatarCentavos(dados.brutoCentavos - dados.vinculo.abatimentoCentavos)}</strong></p>
      <p className="text-xs text-muted">O vínculo será considerado ao gerar a prévia do fechamento.</p>
    </div> : dados && (dados.opcoes.length === 0 ? <p className="text-sm text-muted">Nenhum adiantamento liberado com saldo para esta despesa, conta e contrato.</p> :
      <form onSubmit={e => void vincular(e)} className="space-y-3">
        <p className="text-xs text-muted">Vincule somente a parcela comprovadamente custeada pelo adiantamento. Não é possível editar o vínculo neste fluxo.</p>
        <label className="block">Adiantamento liberado<select className={campo} required value={adiantamentoId} onChange={e => setAdiantamentoId(e.target.value)}>
          <option value="">Selecione</option>{dados.opcoes.map(a => <option key={a.id} value={a.id}>{a.codigo} — saldo {formatarCentavos(a.saldoCentavos)}</option>)}
        </select></label>
        <label className="block">Valor a abater (R$)<input required inputMode="decimal" className={campo} value={valor} onChange={e => setValor(e.target.value)} placeholder="0,00" /></label>
        <label className="block">Justificativa<textarea required minLength={15} maxLength={1500} rows={3} className={campo} value={justificativa} onChange={e => setJustificativa(e.target.value)} /></label>
        <Button type="submit" disabled={ocupado}>Confirmar vínculo e abatimento</Button>
      </form>)}
  </section>
}
