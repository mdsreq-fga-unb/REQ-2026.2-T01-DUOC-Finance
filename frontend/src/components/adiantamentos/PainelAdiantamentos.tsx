import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import Button from '../ui/Button'
import { useAuth } from '../../auth/AuthContext'
import { AdiantamentosApi } from '../../services/adiantamentos.service'
import type { Adiantamento, TotalAdiantamentos } from '../../services/adiantamentos.service'
import type { ContratoReembolso } from '../../types/reembolso-api'
import { valorEmCentavos } from '../../utils/adiantamentos'

const campo = 'w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-dark'
const nomes = { PENDENTE: 'Pendente', APROVADO: 'Aprovado', REJEITADO: 'Rejeitado' }
const moeda = (centavos: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(centavos / 100)

export default function PainelAdiantamentos({ administrativo = false, onTotais }: {
  administrativo?: boolean
  onTotais?: (totais: TotalAdiantamentos[] | null) => void
}) {
  const { usuario } = useAuth()
  const [liberacaoId, setLiberacaoId] = useState<string | null>(null)
  const [referencia, setReferencia] = useState('')
  const [registros, setRegistros] = useState<Adiantamento[]>([])
  const [contratos, setContratos] = useState<ContratoReembolso[]>([])
  const [contratoId, setContratoId] = useState('')
  const [valor, setValor] = useState('')
  const [justificativa, setJustificativa] = useState('')
  const [parecer, setParecer] = useState('')
  const [selecionado, setSelecionado] = useState<string | null>(null)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [ocupado, setOcupado] = useState(false)
  const [versao, setVersao] = useState(0)
  useEffect(() => {
    let ativo = true
    const consulta = administrativo
      ? AdiantamentosApi.administrativos().then(d => { if (ativo) { setRegistros(d.registros); onTotais?.(d.totais) } })
      : Promise.all([AdiantamentosApi.meus(), AdiantamentosApi.contratosElegiveis()]).then(([itens, obras]) => { if (ativo) { setRegistros(itens); setContratos(obras) } })
    void consulta.catch(e => { if (ativo) { setErro(e instanceof Error ? e.message : 'Falha ao consultar adiantamentos.'); onTotais?.(null) } })
      .finally(() => { if (ativo) setCarregando(false) })
    return () => { ativo = false }
  }, [administrativo, onTotais, versao])

  function atualizar() { setCarregando(true); onTotais?.(null); setVersao(n => n + 1) }
  async function solicitar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const valorCentavos = valorEmCentavos(valor)
    setErro(''); setMensagem('')
    if (valorCentavos === null) { setErro('Informe um valor positivo, com até duas casas decimais.'); return }
    setOcupado(true)
    try {
      await AdiantamentosApi.criar({ contratoId, justificativa, valorCentavos })
      setContratoId(''); setValor(''); setJustificativa(''); setMensagem('Adiantamento solicitado.'); atualizar()
    } catch (e) { setErro(e instanceof Error ? e.message : 'Falha na solicitação.') }
    finally { setOcupado(false) }
  }
  async function deliberar(decisao: 'APROVAR' | 'REJEITAR') {
    if (!selecionado) return
    setErro(''); setMensagem('')
    if (parecer.trim().length < (decisao === 'REJEITAR' ? 20 : 10)) { setErro('Informe um parecer válido (10 caracteres para aprovação, 20 para recusa).'); return }
    setOcupado(true)
    try {
      await AdiantamentosApi.deliberar(selecionado, decisao, parecer)
      setSelecionado(null); setParecer(''); setMensagem('Deliberação registrada.'); atualizar()
    } catch (e) { setErro(e instanceof Error ? e.message : 'Falha na deliberação.') }
    finally { setOcupado(false) }
  }
  async function liberar() {
    if (!liberacaoId) return
    setErro(''); setMensagem('')
    if (referencia.trim().length < 10 || referencia.trim().length > 255) { setErro('Informe uma referência válida (10 a 255 caracteres).'); return }
    setOcupado(true)
    try {
      await AdiantamentosApi.liberar(liberacaoId, referencia)
      setLiberacaoId(null); setReferencia(''); setMensagem('Liberação registrada.'); atualizar()
    } catch (e) { setErro(e instanceof Error ? e.message : 'Falha ao registrar liberação.') }
    finally { setOcupado(false) }
  }
  return <section className="rounded-xl border border-border bg-surface p-5 space-y-4">
    <h2 className="text-lg font-semibold text-dark">{administrativo ? 'Gestão de adiantamentos' : 'Meus adiantamentos operacionais'}</h2>
    <p className="text-xs text-muted">RF28 · RF29 · CAR-04. Aprovação autoriza a liberação; não comprova pagamento ou prestação de contas.</p>
    {erro && <div role="alert" className="text-sm text-red-700">{erro} <button type="button" className="underline" onClick={() => { setErro(''); atualizar() }}>Atualizar</button></div>}
    {mensagem && <output className="block text-sm text-primary">{mensagem}</output>}
    {!administrativo && <form onSubmit={e => void solicitar(e)} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Contrato de obra<select required className={campo} value={contratoId} onChange={e => setContratoId(e.target.value)}><option value="">Selecione</option>{contratos.map(c => <option key={c.id} value={c.id}>{c.codigo} — {c.nome}</option>)}</select></label>
        <label className="text-sm">Valor (R$)<input className={campo} required inputMode="decimal" placeholder="0,00" value={valor} onChange={e => setValor(e.target.value)} /></label>
      </div>
      <label className="block text-sm">Justificativa<textarea className={campo} rows={3} required minLength={10} maxLength={2000} value={justificativa} onChange={e => setJustificativa(e.target.value)} /></label>
      {!carregando && !erro && contratos.length === 0 && <p className="text-sm text-muted">Nenhum contrato ativo com alocação para sua conta. Solicite a regularização do vínculo à administração.</p>}
      <Button type="submit" disabled={ocupado || carregando || !contratoId || !contratos.some(c => c.id === contratoId)}>Solicitar adiantamento</Button>
    </form>}
    {carregando ? <p className="text-sm text-muted">Carregando adiantamentos...</p> : registros.length === 0 ? <p className="text-sm text-muted">Nenhum adiantamento registrado.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-surface-subtle"><tr><th className="p-3">Código / contrato</th>{administrativo && <th className="p-3">Solicitante</th>}<th className="p-3">Valor</th><th className="p-3">Status / parecer</th>{administrativo && <th className="p-3">Ações</th>}</tr></thead><tbody>{registros.map(item => <tr className="border-t border-border" key={item.id}>
      <td className="p-3"><strong>{item.codigo}</strong><p>{item.contrato.nome}</p><p className="text-xs text-muted whitespace-pre-wrap break-words">{item.justificativa}</p></td>
      {administrativo && <td className="p-3">{item.solicitante.email}</td>}
      <td className="p-3">{moeda(item.valorCentavos)}</td><td className="p-3">{nomes[item.status]}{item.status === 'APROVADO' && <p className="text-xs font-semibold text-dark">{item.liberadoEm ? `Liberação registrada em ${new Date(item.liberadoEm).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}` : 'Aguardando liberação'}</p>}{administrativo && item.referenciaLiberacao && <p className="text-xs text-muted break-words">Ref.: {item.referenciaLiberacao}</p>}{item.parecer && <p className="text-xs text-muted whitespace-pre-wrap break-words">{item.parecer}</p>}</td>
      {administrativo && <td className="p-3">{item.status === 'PENDENTE' && <button type="button" className="text-primary font-semibold underline" disabled={ocupado} onClick={() => { setLiberacaoId(null); setSelecionado(item.id); setParecer('') }}>Deliberar</button>}{usuario?.papel === 'ADMIN_FINANCEIRO' && item.status === 'APROVADO' && !item.liberadoEm && <button type="button" className="text-primary font-semibold underline" disabled={ocupado} onClick={() => { setSelecionado(null); setLiberacaoId(item.id); setReferencia('') }}>Registrar liberação</button>}</td>}
    </tr>)}</tbody></table></div>}
    {administrativo && selecionado && <div className="space-y-3 border border-border rounded-lg p-4">
      <h3 className="font-semibold">Deliberar {registros.find(r => r.id === selecionado)?.codigo}</h3>
      <label className="block text-sm">Parecer<textarea className={campo} rows={3} maxLength={1500} value={parecer} onChange={e => setParecer(e.target.value)} /></label>
      <div className="flex flex-wrap gap-2"><Button disabled={ocupado} onClick={() => void deliberar('APROVAR')}>Aprovar</Button><Button variant="secondary" disabled={ocupado} onClick={() => void deliberar('REJEITAR')}>Rejeitar</Button><Button variant="secondary" disabled={ocupado} onClick={() => setSelecionado(null)}>Cancelar</Button></div>
    </div>}
    {administrativo && usuario?.papel === 'ADMIN_FINANCEIRO' && liberacaoId && <div className="space-y-3 border border-border rounded-lg p-4">
      <h3 className="font-semibold">Registrar liberação — {registros.find(r => r.id === liberacaoId)?.codigo}</h3>
      <p className="text-sm text-muted">Valor integral aprovado: {moeda(registros.find(r => r.id === liberacaoId)?.valorCentavos ?? 0)}. Confirme somente após a entrega efetiva dos recursos. O sistema não realiza transferências.</p>
      <label className="block text-sm">Referência da operação (sem dados bancários ou pessoais)<input className={campo} required minLength={10} maxLength={255} value={referencia} onChange={e => setReferencia(e.target.value)} /></label>
      <div className="flex flex-wrap gap-2"><Button disabled={ocupado || referencia.trim().length < 10} onClick={() => void liberar()}>Confirmar liberação integral</Button><Button variant="secondary" disabled={ocupado} onClick={() => setLiberacaoId(null)}>Cancelar</Button></div>
    </div>}
    <p className="text-xs text-muted">Até 100 solicitações recentes.</p>
  </section>
}
