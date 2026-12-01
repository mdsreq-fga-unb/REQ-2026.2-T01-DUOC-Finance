import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Clock3, Download, Eye, FileText, ReceiptText, Search, Wallet } from 'lucide-react'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import ReembolsoDeliberacaoPage from './ReembolsoDeliberacaoPage'
import PainelAdiantamentos from '../components/adiantamentos/PainelAdiantamentos'
import PrestacaoAdiantamento from '../components/adiantamentos/PrestacaoAdiantamento'
import type { TotalAdiantamentos } from '../services/adiantamentos.service'
import { ReembolsosApi } from '../services/reembolsos.service'
import type { ReembolsoApi, StatusReembolso } from '../types/reembolso-api'

type Filtro = StatusReembolso|'TODOS'
const abas: {id:Filtro;nome:string}[]=[{id:'PENDENTE',nome:'Pendente'},{id:'APROVADO',nome:'Aprovado'},{id:'REJEITADO',nome:'Rejeitado'},{id:'TODOS',nome:'Todos'}]
const nomes:Record<StatusReembolso,string>={PENDENTE:'Pendente',APROVADO:'Aprovado',REJEITADO:'Rejeitado'}
const classesStatus:Record<StatusReembolso,string>={
  PENDENTE:'border-amber-200 bg-amber-50 text-amber-700',
  APROVADO:'border-emerald-200 bg-emerald-50 text-emerald-700',
  REJEITADO:'border-red-200 bg-red-50 text-red-700',
}
function dinheiro(n:number){return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n/100)}
function buscaNormalizada(n:string){return n.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
function Cartao({titulo,valor,Icone}:{titulo:string;valor:string;Icone:typeof Clock3}){return <div className="rounded-xl border border-border bg-surface p-4 shadow-2xs"><div className="flex items-center justify-between text-xs text-muted">{titulo}<Icone className="h-4 w-4 text-primary"/></div><strong className="mt-4 block text-2xl text-dark">{valor}</strong></div>}

export default function ReembolsosAdminPage(){
  const [registros,setRegistros]=useState<ReembolsoApi[]>([])
  const [totaisAdiantamentos,setTotaisAdiantamentos]=useState<TotalAdiantamentos[]|null>(null)
  const [carregando,setCarregando]=useState(true)
  const [erro,setErro]=useState('')
  const [tentativa,setTentativa]=useState(0)
  const [status,setStatus]=useState<Filtro>('PENDENTE')
  const [busca,setBusca]=useState('')
  const [detalheId,setDetalheId]=useState<string|null>(null)
  const [deliberarId,setDeliberarId]=useState<string|null>(null)
  const [baixando,setBaixando]=useState('')
  useEffect(()=>{
    let ativo=true
    void ReembolsosApi.administrativos().then(r=>{if(ativo)setRegistros(r)}).catch(e=>{if(ativo)setErro(e instanceof Error?e.message:'Falha na consulta.')}).finally(()=>{if(ativo)setCarregando(false)})
    return ()=>{ativo=false}
  },[tentativa])
  const pendentes=registros.filter(r=>r.status==='PENDENTE')
  const aprovados=registros.filter(r=>r.status==='APROVADO')
  const filtrados=useMemo(()=>registros.filter(r=>(status==='TODOS'||r.status===status)&&buscaNormalizada([r.codigo,r.solicitante.email,r.contrato.nome,r.categoria].join(' ')).includes(buscaNormalizada(busca.trim()))),[registros,status,busca])
  const detalhe=filtrados.find(r=>r.id===detalheId)
  async function baixarComprovante(item:ReembolsoApi){
    setErro('');setBaixando(item.id)
    try{
      const blob=await ReembolsosApi.baixarComprovante(item.id)
      const url=URL.createObjectURL(blob)
      const a=document.createElement('a');a.href=url;a.download=item.comprovante.nomeOriginal
      document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
    }catch(e){setErro(e instanceof Error?e.message:'Falha no comprovante.')}
    finally{setBaixando('')}
  }
  return <div className="space-y-6 pb-12">
    <header className="border-b border-border pb-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-xl sm:text-2xl font-bold text-dark">Reembolsos e adiantamentos</h1>
        <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary-light text-primary border border-primary/20">
          Deliberação Financeira
        </span>
      </div>
      <p className="text-xs text-muted mt-1 leading-relaxed">Organize solicitações e acompanhe análises financeiras.</p>
    </header>
    {erro&&<div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{erro}<button className="ml-3 underline" onClick={()=>{setCarregando(true);setErro('');setTentativa(x=>x+1)}}>Tentar novamente</button></div>}
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Cartao titulo="Aguardando aprovação" valor={dinheiro(pendentes.reduce((s,r)=>s+r.valorCentavos,0))} Icone={Clock3}/>
      <Cartao titulo="Total aprovado" valor={dinheiro(aprovados.reduce((s,r)=>s+(r.valorAprovadoCentavos??r.valorCentavos),0))} Icone={CheckCircle2}/>
      <Cartao titulo="Reembolsos" valor={String(registros.length).padStart(2,'0')} Icone={ReceiptText}/>
      <Cartao titulo="Adiantamentos aprovados" valor={totaisAdiantamentos===null?"Sem dados":dinheiro(totaisAdiantamentos.find(t=>t.status==='APROVADO')?.valorCentavos??0)} Icone={Wallet}/>
    </section>
    <section className="rounded-xl border border-border bg-surface shadow-xs overflow-hidden">
      <div className="flex gap-4 border-b border-border px-4" role="tablist" aria-label="Filtrar por situação">
        {abas.map(a=><button key={a.id} type="button" role="tab" aria-selected={status===a.id} className={'py-4 px-2 text-sm border-b-2 '+(status===a.id?'border-primary text-primary font-semibold':'border-transparent text-muted')} onClick={()=>{setStatus(a.id);setDetalheId(null)}}>{a.nome}</button>)}
      </div>
      <div className="relative max-w-sm m-4"><Search className="absolute left-3 top-3 h-4 w-4 text-muted"/><input aria-label="Buscar reembolso" type="search" placeholder="Buscar código, colaborador ou contrato..." value={busca} onChange={e=>{setBusca(e.target.value);setDetalheId(null)}} className="h-10 w-full border border-border bg-surface text-dark rounded-lg pl-9 pr-3 text-sm focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20"/></div>
      {carregando?<p className="p-8 text-sm">Carregando reembolsos...</p>:filtrados.length===0?<div className="p-10 text-center space-y-3"><FileText className="h-8 w-8 mx-auto text-muted"/><p>Nenhum reembolso encontrado</p><Button variant="secondary" onClick={()=>{setBusca('');setStatus('PENDENTE')}}>Limpar filtros</Button></div>:
      <div className="overflow-x-auto"><table className="w-full min-w-[800px] text-left text-sm"><thead className="bg-surface-subtle text-xs font-semibold uppercase tracking-wider text-muted"><tr><th className="px-5 py-3">Solicitação</th><th className="px-5 py-3">Colaborador (conta)</th><th className="px-5 py-3">Contrato / obra</th><th className="px-5 py-3">Valor</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Ações</th></tr></thead><tbody className="divide-y divide-border">{filtrados.map(r=><tr className="hover:bg-surface-subtle/50 transition-colors" key={r.id}><td className="px-5 py-3.5 font-semibold text-primary">{r.codigo}</td><td className="px-5 py-3.5 text-dark">{r.solicitante.email}</td><td className="px-5 py-3.5 text-dark">{r.contrato.nome}</td><td className="px-5 py-3.5 font-medium text-dark">{dinheiro(r.valorCentavos)}</td><td className="px-5 py-3.5"><span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${classesStatus[r.status]}`}>{nomes[r.status]}</span></td><td className="px-5 py-3.5 whitespace-nowrap"><button type="button" onClick={()=>setDetalheId(r.id)} className="text-primary font-semibold hover:underline inline-flex gap-1 items-center cursor-pointer"><Eye className="h-4 w-4"/> Detalhes</button>{r.status==='PENDENTE'&&<button type="button" className="ml-4 font-semibold text-primary hover:underline cursor-pointer" onClick={()=>setDeliberarId(r.id)}>Deliberar</button>}</td></tr>)}</tbody></table></div>}
      {!carregando&&<p className="px-4 py-3 border-t border-border text-xs text-muted">{filtrados.length} solicitação(ões) exibidas (até 100 registros recentes)</p>}
    </section>
    <PainelAdiantamentos administrativo onTotais={setTotaisAdiantamentos}/>

    <Modal
      aberto={!!detalhe}
      titulo={detalhe ? `Conferência · ${detalhe.codigo}` : 'Detalhes do reembolso'}
      subtitulo={detalhe ? `${detalhe.categoria} · ${dinheiro(detalhe.valorCentavos)}` : undefined}
      onFechar={() => setDetalheId(null)}
      larguraMax="max-w-2xl"
    >
      {detalhe && (
        <div className="space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-border bg-surface-subtle/50 p-4">
            <div><span className="text-xs text-muted block">Solicitante</span><strong className="text-dark">{detalhe.solicitante.email}</strong></div>
            <div><span className="text-xs text-muted block">Status</span><span className={`inline-block mt-0.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${classesStatus[detalhe.status]}`}>{nomes[detalhe.status]}</span></div>
            <div><span className="text-xs text-muted block">Contrato / Obra</span><strong className="text-dark">{detalhe.contrato.codigo} · {detalhe.contrato.nome}</strong></div>
            <div><span className="text-xs text-muted block">Data da despesa</span><strong className="text-dark">{detalhe.dataDespesa.split('-').reverse().join('/')}</strong></div>
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted block mb-1">Descrição</span>
            <p className="text-dark leading-relaxed">{detalhe.descricao}</p>
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted block mb-1">Parecer financeiro</span>
            <p className="text-dark leading-relaxed">{detalhe.parecer || 'Aguardando análise.'}</p>
          </div>
          {detalhe.status === 'APROVADO' && <PrestacaoAdiantamento key={detalhe.id} reembolsoId={detalhe.id} />}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={baixando === detalhe.id}
              onClick={() => void baixarComprovante(detalhe)}
            >
              <Download className="h-4 w-4" />
              {baixando === detalhe.id ? 'Baixando...' : `Baixar comprovante (${detalhe.comprovante.nomeOriginal})`}
            </Button>
            {detalhe.status === 'PENDENTE' && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  const id = detalhe.id
                  setDetalheId(null)
                  setDeliberarId(id)
                }}
              >
                Abrir deliberação
              </Button>
            )}
          </div>
        </div>
      )}
    </Modal>

    <Modal
      aberto={!!deliberarId}
      titulo="Deliberar reembolso"
      subtitulo="Confira o comprovante fiscal e registre a decisão financeira."
      onFechar={() => setDeliberarId(null)}
      larguraMax="max-w-4xl"
    >
      {deliberarId && (
        <ReembolsoDeliberacaoPage
          key={deliberarId}
          emModal
          reembolsoId={deliberarId}
          onConcluir={() => {
            setDeliberarId(null)
            setTentativa((n) => n + 1)
          }}
        />
      )}
    </Modal>
  </div>
}
