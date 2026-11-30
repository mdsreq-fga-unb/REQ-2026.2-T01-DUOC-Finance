import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  CircleDollarSign,
  Coins,
  FileClock,
  FileSearch,
  History,
  Loader2,
  Lock,
  ReceiptText,
  RotateCcw,
  Save,
  ShieldCheck,
  Undo2,
  Wallet,
  X,
} from 'lucide-react'
import Button from '../components/ui/Button'
import { useToast } from '../components/ui/useToast'
import SeletorQuinzena from '../components/fechamento/SeletorQuinzena'
import ModalJustificativa from '../components/fechamento/ModalJustificativa'
import { FechamentoApi } from '../services/fechamento.service'
import type {
  ComissaoQuinzena,
  FechamentoDetalhe,
  FechamentoResumo,
  ItemFechamento,
  PainelQuinzena,
  PeriodoQuinzenal,
  StatusFechamento,
  TipoItemFechamento,
} from '../types/fechamento'
import {
  NOME_ACAO,
  descreverMemoria,
  formatarCentavos,
  formatarDataHora,
  formatarDataIso,
  hashCurto,
  quinzenaParaConferencia,
  reaisParaCentavos,
} from '../utils/fechamento'

const STATUS: Record<StatusFechamento, { rotulo: string; classe: string }> = {
  PREVIA: { rotulo: 'Prévia em conferência', classe: 'bg-blue-50 text-blue-700 border-blue-200' },
  HOMOLOGADO: { rotulo: 'Homologado', classe: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ESTORNADO: { rotulo: 'Estornado', classe: 'bg-primary-light text-primary border-primary/20' },
}

const TIPO: Record<TipoItemFechamento, { rotulo: string; classe: string }> = {
  DIARIA: { rotulo: 'Diária', classe: 'bg-surface-subtle text-dark border-border' },
  COMISSAO: { rotulo: 'Comissão', classe: 'bg-gold-light text-dark border-gold/40' },
  REEMBOLSO: { rotulo: 'Reembolso', classe: 'bg-blue-50 text-blue-700 border-blue-200' },
}

function Total({ titulo, centavos, Icone, destaque }: { titulo: string; centavos: number; Icone: typeof Wallet; destaque?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 shadow-2xs ${destaque ? 'border-primary/30 bg-primary-light/40' : 'border-border bg-surface'}`}>
      <div className="flex items-center justify-between text-xs text-muted">
        {titulo}
        <Icone className="h-4 w-4 text-primary" />
      </div>
      <strong className={`mt-3 block text-xl sm:text-2xl ${destaque ? 'text-primary' : 'text-dark'}`}>{formatarCentavos(centavos)}</strong>
    </div>
  )
}


export default function FechamentoPage() {
  const toast = useToast()
  const [periodo, setPeriodo] = useState<PeriodoQuinzenal>(() => quinzenaParaConferencia())
  const [painel, setPainel] = useState<PainelQuinzena | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [recarga, setRecarga] = useState(0)
  const [gerando, setGerando] = useState(false)
  const [confirmandoHomologacao, setConfirmandoHomologacao] = useState(false)
  const [estornando, setEstornando] = useState(false)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      try {
        setCarregando(true)
        setErro('')
        const r = await FechamentoApi.quinzena(periodo.ano, periodo.mes, periodo.quinzena)
        if (ativo) setPainel(r)
      } catch (e) {
        if (ativo) setErro(e instanceof Error ? e.message : 'Falha ao carregar o fechamento.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    carregar()
    return () => {
      ativo = false
    }
  }, [periodo, recarga])

  const lote = painel?.ativo ?? null
  const recarregar = () => setRecarga((n) => n + 1)

  const gerarPrevia = async () => {
    try {
      setGerando(true)
      const r = await FechamentoApi.gerarPrevia(periodo.ano, periodo.mes, periodo.quinzena)
      toast.success(`Prévia ${r.codigo} gerada: ${formatarCentavos(r.totais.geralCentavos)}.`)
      recarregar()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Não foi possível gerar a prévia.')
    } finally {
      setGerando(false)
    }
  }

  const motivoBloqueioHomologacao = !painel
    ? ''
    : !painel.encerrada
      ? 'A quinzena ainda não terminou.'
      : painel.pendencias.total > 0
        ? 'Resolva as pendências e atualize a prévia.'
        : ''

  return (
    <div className="space-y-5 sm:space-y-6 pb-12">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-dark">Fechamento Financeiro</h1>
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary-light text-primary border border-primary/20">
              RF05 · RF06 · RF21 · CAR-03
            </span>
          </div>
          <p className="text-xs text-muted mt-1 leading-relaxed">
            Prévia, homologação e estorno do lote quinzenal de diárias, comissões e reembolsos, em centavos exatos.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SeletorQuinzena periodo={periodo} onChange={setPeriodo} disabled={carregando} />
          <Button variant="secondary" size="sm" onClick={recarregar} disabled={carregando} aria-label="Atualizar">
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {carregando && !painel ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-sm text-muted">Carregando a quinzena...</p>
        </div>
      ) : erro ? (
        <div className="bg-surface border border-border rounded-xl p-8 text-center space-y-3 shadow-xs">
          <AlertCircle className="w-8 h-8 text-primary mx-auto" />
          <p className="text-sm text-dark font-semibold">Não foi possível carregar o fechamento</p>
          <p className="text-xs text-muted">{erro}</p>
          <Button variant="secondary" size="sm" onClick={recarregar}>Tentar novamente</Button>
        </div>
      ) : painel ? (
        <>
          {/* Situação do lote + ações */}
          <section className="rounded-xl border border-border bg-surface p-5 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {lote ? (
                    <>
                      <h2 className="text-base font-bold text-dark">{lote.codigo}</h2>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${STATUS[lote.status].classe}`}>
                        {STATUS[lote.status].rotulo}
                      </span>
                    </>
                  ) : (
                    <h2 className="text-base font-bold text-dark">Nenhuma prévia gerada</h2>
                  )}
                </div>
                <p className="text-xs text-muted">{painel.rotulo}{painel.encerrada ? '' : ' · em andamento'}</p>
                {lote && (
                  <dl className="text-xs text-muted space-y-0.5">
                    <div>
                      <dt className="inline">Prévia: </dt>
                      <dd className="inline text-dark">{lote.geradoPor} em {formatarDataHora(lote.geradoEm)}</dd>
                    </div>
                    {lote.homologadoEm && (
                      <div>
                        <dt className="inline">Homologação: </dt>
                        <dd className="inline text-dark">{lote.homologadoPor} em {formatarDataHora(lote.homologadoEm)}</dd>
                      </div>
                    )}
                    <div title={lote.hashItens}>
                      <dt className="inline">Impressão digital: </dt>
                      <dd className="inline font-mono text-dark">{hashCurto(lote.hashItens)}</dd>
                    </div>
                  </dl>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                {(!lote || lote.status === 'PREVIA') && (
                  <Button variant={lote ? 'secondary' : 'primary'} onClick={gerarPrevia} disabled={gerando || carregando}>
                    {gerando ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSearch className="w-4 h-4" />}
                    {lote ? 'Atualizar prévia' : 'Gerar prévia'}
                  </Button>
                )}
                {lote?.status === 'PREVIA' && (
                  <Button
                    onClick={() => setConfirmandoHomologacao(true)}
                    disabled={Boolean(motivoBloqueioHomologacao) || gerando}
                    title={motivoBloqueioHomologacao || undefined}
                    className="!bg-emerald-600 hover:!bg-emerald-700"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Homologar fechamento
                  </Button>
                )}
                {lote?.status === 'HOMOLOGADO' && (
                  <Button variant="outline" onClick={() => setEstornando(true)}>
                    <Undo2 className="w-4 h-4" />
                    Estornar fechamento
                  </Button>
                )}
              </div>
            </div>

            {lote?.status === 'HOMOLOGADO' && (
              <div className="rounded-lg bg-surface-subtle border border-border p-3 flex items-start gap-2 text-xs text-dark">
                <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                Período travado: RVTs, presenças, comissões e reembolsos de {formatarDataIso(lote.periodoInicio)} a {formatarDataIso(lote.periodoFim)} não
                podem ser criados nem alterados. O estorno (RF21) reabre a quinzena e preserva este lote no histórico.
              </div>
            )}
            {lote?.status === 'PREVIA' && motivoBloqueioHomologacao && (
              <p className="text-xs text-amber-700 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> Homologação indisponível: {motivoBloqueioHomologacao}
              </p>
            )}
          </section>

          {/* Pendências */}
          {painel.pendencias.total > 0 && lote?.status !== 'HOMOLOGADO' && (
            <section className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2" aria-label="Pendências da quinzena">
              <h2 className="text-sm font-bold text-amber-800 flex items-center gap-1.5">
                <FileClock className="w-4 h-4" /> Pendências que impedem a homologação
              </h2>
              <ul className="text-sm text-amber-800 space-y-1 list-disc pl-5">
                {painel.pendencias.rvtsAguardandoGestor > 0 && (
                  <li>{painel.pendencias.rvtsAguardandoGestor} apontamento(s) aguardando homologação do Gestor de Obras (RF32).</li>
                )}
                {painel.pendencias.presencasSemConfirmacao > 0 && (
                  <li>
                    {painel.pendencias.presencasSemConfirmacao} presença(s) sem confirmação —{' '}
                    <Link to="/diarias/aprovacao" className="font-semibold underline">confirmar presenças</Link>.
                  </li>
                )}
                {painel.pendencias.cargosSemValor > 0 && (
                  <li>
                    {painel.pendencias.cargosSemValor} colaborador(es) com cargo sem valor de diária —{' '}
                    <Link to="/diarias/aprovacao" className="font-semibold underline">cadastrar valores por cargo</Link>.
                  </li>
                )}
                {painel.pendencias.rvtsSemColaborador > 0 && (
                  <li>
                    {painel.pendencias.rvtsSemColaborador} RVT(s) de conta sem vínculo com o cadastro de colaboradores.
                  </li>
                )}
                {painel.pendencias.reembolsosPendentes > 0 && (
                  <li>
                    {painel.pendencias.reembolsosPendentes} reembolso(s) sem deliberação —{' '}
                    <Link to="/reembolsos/administracao" className="font-semibold underline">deliberar reembolsos</Link>.
                  </li>
                )}
              </ul>
            </section>
          )}

          <PainelComissoes
            comissoes={painel.comissoes}
            periodo={periodo}
            travado={lote?.status === 'HOMOLOGADO'}
            onAlterar={recarregar}
          />

          {lote ? <DetalheLote lote={lote} /> : (
            <section className="rounded-xl border border-border bg-surface p-10 text-center space-y-2 shadow-xs">
              <FileSearch className="w-8 h-8 text-muted mx-auto" />
              <p className="text-sm font-semibold text-dark">Gere a prévia para conferir os valores da quinzena</p>
              <p className="text-xs text-muted">
                Entram as diárias pela presença confirmada e pelos valores do cargo, as comissões lançadas e os reembolsos aprovados com comprovante (RN08).
              </p>
            </section>
          )}

          {painel.historico.length > 0 && <HistoricoEstornos historico={painel.historico} />}
        </>
      ) : null}

      {confirmandoHomologacao && lote && (
        <ModalHomologacao
          lote={lote}
          onCancelar={() => setConfirmandoHomologacao(false)}
          onConcluir={() => {
            setConfirmandoHomologacao(false)
            recarregar()
          }}
        />
      )}

      {estornando && lote && (
        <ModalJustificativa
          titulo={`Estornar ${lote.codigo}`}
          descricao={
            <>
              O lote de {formatarCentavos(lote.totais.geralCentavos)} ficará preservado como <strong>estornado</strong> e a quinzena será reaberta
              para correções. Depois, gere nova prévia e homologue novamente (RF21).
            </>
          }
          rotuloConfirmar="Confirmar estorno"
          placeholder="Ex.: Presença do Carlinhos confirmada com 5 dias, mas foram 4."
          ajuda="Obrigatória, mínimo de 15 caracteres. Fica registrada com autor e horário (RN17)."
          onCancelar={() => setEstornando(false)}
          onConfirmar={async (justificativa) => {
            await FechamentoApi.estornar(lote.id, justificativa)
            toast.success(`Fechamento ${lote.codigo} estornado. A quinzena foi reaberta.`)
            setEstornando(false)
            recarregar()
          }}
        />
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------

/** Comissão livre por colaborador: o chefe decide o valor; o sistema só guarda */
function PainelComissoes({
  comissoes,
  periodo,
  travado,
  onAlterar,
}: {
  comissoes: ComissaoQuinzena[]
  periodo: PeriodoQuinzenal
  travado: boolean
  onAlterar: () => void
}) {
  const toast = useToast()
  const [rascunho, setRascunho] = useState<Record<string, string>>({})
  const [salvandoId, setSalvandoId] = useState<string | null>(null)
  const total = comissoes.reduce((s, c) => s + c.valorCentavos, 0)

  const salvar = async (c: ComissaoQuinzena) => {
    const centavos = reaisParaCentavos(rascunho[c.colaboradorId] ?? '')
    if (centavos === null) {
      toast.error('Informe o valor em reais, com até 2 casas (ex.: 500,00).')
      return
    }
    try {
      setSalvandoId(c.colaboradorId)
      await FechamentoApi.lancarComissao(periodo.ano, periodo.mes, periodo.quinzena, c.colaboradorId, centavos)
      toast.success(`Comissão de ${c.nome}: ${formatarCentavos(centavos)}. Atualize a prévia.`)
      setRascunho((r) => {
        const resto = { ...r }
        delete resto[c.colaboradorId]
        return resto
      })
      onAlterar()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Não foi possível lançar a comissão.')
    } finally {
      setSalvandoId(null)
    }
  }

  return (
    <section className="rounded-xl border border-border bg-surface shadow-xs overflow-hidden" aria-label="Comissões da quinzena">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 border-b border-border">
        <div>
          <h2 className="text-sm font-bold text-dark flex items-center gap-1.5"><Coins className="w-4 h-4 text-primary" /> Comissões da quinzena</h2>
          <p className="text-xs text-muted mt-0.5">Valor decidido pelo chefe para cada pessoa. Não segue fórmula.</p>
        </div>
        <span className="text-sm font-bold text-dark">{formatarCentavos(total)}</span>
      </div>
      {comissoes.length === 0 ? (
        <p className="p-6 text-sm text-muted">Nenhum colaborador ativo cadastrado.</p>
      ) : (
        <div className="overflow-x-auto max-h-96">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-surface-subtle text-xs text-muted sticky top-0">
              <tr>
                <th className="p-3">Colaborador</th>
                <th className="p-3 text-right">Comissão</th>
                <th className="p-3">Novo valor (R$)</th>
              </tr>
            </thead>
            <tbody>
              {comissoes.map((c) => {
                const valor = rascunho[c.colaboradorId]
                return (
                  <tr key={c.colaboradorId} className="border-t border-border">
                    <td className="p-3">
                      <p className="font-semibold text-dark">{c.nome}</p>
                      <p className="text-xs text-muted">{c.cargo}</p>
                    </td>
                    <td className="p-3 text-right">
                      <p className="font-semibold text-dark">{formatarCentavos(c.valorCentavos)}</p>
                      {c.lancadoPor && c.lancadoEm && (
                        <p className="text-[11px] text-muted">{c.lancadoPor} · {formatarDataHora(c.lancadoEm)}</p>
                      )}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <input
                          aria-label={`Comissão de ${c.nome}`}
                          inputMode="decimal"
                          placeholder={formatarCentavos(c.valorCentavos).replace('R$ ', '')}
                          value={valor ?? ''}
                          onChange={(e) => setRascunho((r) => ({ ...r, [c.colaboradorId]: e.target.value }))}
                          disabled={travado}
                          className="h-9 w-28 rounded-lg border border-border bg-surface px-2 text-sm text-dark focus:outline-hidden focus:ring-2 focus:ring-primary/20"
                        />
                        <Button size="sm" variant="secondary" onClick={() => salvar(c)} disabled={travado || !valor || salvandoId === c.colaboradorId}>
                          {salvandoId === c.colaboradorId ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                          Salvar
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function DetalheLote({ lote }: { lote: FechamentoDetalhe }) {
  const [tipo, setTipo] = useState<TipoItemFechamento | 'TODOS'>('TODOS')
  const itens = useMemo(
    () => (tipo === 'TODOS' ? lote.itens : lote.itens.filter((i) => i.tipo === tipo)),
    [lote.itens, tipo],
  )
  const totalFiltrado = itens.reduce((s, i) => s + i.valorCentavos, 0)
  const abatimentos = lote.itens.filter(i => i.tipo === 'REEMBOLSO').reduce((s, i) => s + Number(i.memoria.abatimentoCentavos ?? 0), 0)

  return (
    <>
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3" aria-label="Totais do lote">
        <Total titulo="Diárias" centavos={lote.totais.diariasCentavos} Icone={Wallet} />
        <Total titulo="Comissões" centavos={lote.totais.comissoesCentavos} Icone={Coins} />
        <Total titulo="Reembolsos líquidos" centavos={lote.totais.reembolsosCentavos} Icone={ReceiptText} />
        <Total titulo="Total do lote" centavos={lote.totais.geralCentavos} Icone={CircleDollarSign} destaque />
      </section>

      <section className="rounded-xl border border-border bg-surface p-4 text-sm space-y-1">
        <h2 className="font-bold text-dark">Conferência de reembolsos e adiantamentos</h2>
        <p>Despesas aprovadas: <strong>{formatarCentavos(lote.totais.reembolsosCentavos + abatimentos)}</strong></p>
        <p>Valores custeados por adiantamentos vinculados: <strong>{formatarCentavos(abatimentos)}</strong></p>
        <p>Saldo de reembolsos a pagar: <strong>{formatarCentavos(lote.totais.reembolsosCentavos)}</strong></p>
        <p className="text-xs text-muted">Reembolsos indenizatórios separados de diárias e comissões. Adiantamentos sem vínculo não reduzem o lote.</p>
      </section>

      <section className="rounded-xl border border-border bg-surface shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <h2 className="text-sm font-bold text-dark">Resumo por beneficiário</h2>
        </div>
        {lote.resumoPorBeneficiario.length === 0 ? (
          <p className="p-6 text-sm text-muted">Lote sem lançamentos nesta quinzena.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-surface-subtle text-xs text-muted">
                <tr>
                  <th className="p-3">Beneficiário</th>
                  <th className="p-3 text-right">Presença (dias)</th>
                  <th className="p-3 text-right">Diárias</th>
                  <th className="p-3 text-right">Comissões</th>
                  <th className="p-3 text-right">Reembolsos</th>
                  <th className="p-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {lote.resumoPorBeneficiario.map((r) => (
                  <tr key={r.beneficiario} className="border-t border-border">
                    <td className="p-3 font-semibold text-dark" title={r.beneficiario}>{r.beneficiario}</td>
                    <td className="p-3 text-right">{r.presenca || '—'}</td>
                    <td className="p-3 text-right">{formatarCentavos(r.diariasCentavos)}</td>
                    <td className="p-3 text-right">{formatarCentavos(r.comissoesCentavos)}</td>
                    <td className="p-3 text-right">{formatarCentavos(r.reembolsosCentavos)}</td>
                    <td className="p-3 text-right font-bold text-dark">{formatarCentavos(r.totalCentavos)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-surface-subtle font-bold text-dark">
                <tr className="border-t border-border">
                  <td className="p-3" colSpan={2}>Total</td>
                  <td className="p-3 text-right">{formatarCentavos(lote.totais.diariasCentavos)}</td>
                  <td className="p-3 text-right">{formatarCentavos(lote.totais.comissoesCentavos)}</td>
                  <td className="p-3 text-right">{formatarCentavos(lote.totais.reembolsosCentavos)}</td>
                  <td className="p-3 text-right text-primary">{formatarCentavos(lote.totais.geralCentavos)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-surface shadow-xs overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 pt-3 border-b border-border">
          <h2 className="text-sm font-bold text-dark pb-2 sm:pb-3">Memória de cálculo</h2>
          <div className="flex gap-3" role="tablist" aria-label="Filtrar por tipo">
            {(['TODOS', 'DIARIA', 'COMISSAO', 'REEMBOLSO'] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tipo === t}
                onClick={() => setTipo(t)}
                className={`pb-3 text-xs border-b-2 cursor-pointer ${tipo === t ? 'border-primary text-primary font-semibold' : 'border-transparent text-muted'}`}
              >
                {t === 'TODOS' ? 'Todos' : TIPO[t].rotulo}
              </button>
            ))}
          </div>
        </div>
        {itens.length === 0 ? (
          <p className="p-6 text-sm text-muted">Nenhum lançamento deste tipo.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-surface-subtle text-xs text-muted">
                <tr>
                  <th className="p-3">Tipo</th>
                  <th className="p-3">Beneficiário</th>
                  <th className="p-3">Contrato</th>
                  <th className="p-3">Data</th>
                  <th className="p-3">Cálculo</th>
                  <th className="p-3 text-right">Valor</th>
                </tr>
              </thead>
              <tbody>
                {itens.map((i: ItemFechamento) => (
                  <tr key={i.id} className="border-t border-border">
                    <td className="p-3">
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${TIPO[i.tipo].classe}`}>{TIPO[i.tipo].rotulo}</span>
                    </td>
                    <td className="p-3 text-dark" title={i.beneficiario}>{i.beneficiario}</td>
                    <td className="p-3">{i.contratoCodigo ?? '—'}</td>
                    <td className="p-3 whitespace-nowrap">{i.referencia ? formatarDataIso(i.referencia) : '—'}</td>
                    <td className="p-3 text-xs text-muted font-mono">{descreverMemoria(i)}</td>
                    <td className="p-3 text-right font-semibold text-dark whitespace-nowrap">{formatarCentavos(i.valorCentavos)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-surface-subtle font-bold text-dark">
                <tr className="border-t border-border">
                  <td className="p-3" colSpan={5}>{itens.length} lançamento(s)</td>
                  <td className="p-3 text-right">{formatarCentavos(totalFiltrado)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
        <p className="px-4 py-3 border-t border-border text-xs text-muted">
          Valores em centavos inteiros, sem arredondamento: diárias são dias inteiros × valor do cargo e comissões são digitadas.
        </p>
      </section>

      <section className="rounded-xl border border-border bg-surface p-4 shadow-xs space-y-3" aria-label="Trilha de auditoria">
        <h2 className="text-sm font-bold text-dark flex items-center gap-1.5"><History className="w-4 h-4 text-primary" /> Trilha de auditoria (RN17)</h2>
        <ol className="space-y-2">
          {lote.eventos.map((e, idx) => (
            <li key={`${e.ocorridoEm}-${idx}`} className="flex items-start gap-3 text-xs">
              <span className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
              <div>
                <p className="text-dark font-semibold">{NOME_ACAO[e.acao] ?? e.acao}</p>
                <p className="text-muted">{e.autor} · {formatarDataHora(e.ocorridoEm)}</p>
                {e.justificativa && <p className="text-dark mt-0.5">“{e.justificativa}”</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}

function HistoricoEstornos({ historico }: { historico: FechamentoResumo[] }) {
  return (
    <section className="rounded-xl border border-border bg-surface p-4 shadow-xs space-y-3">
      <h2 className="text-sm font-bold text-dark flex items-center gap-1.5">
        <Undo2 className="w-4 h-4 text-primary" /> Lotes estornados desta quinzena
      </h2>
      <ul className="space-y-2">
        {historico.map((h) => (
          <li key={h.id} className="rounded-lg border border-border p-3 text-xs space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-dark">{h.codigo}</span>
              <span className="font-semibold text-dark">{formatarCentavos(h.totais.geralCentavos)}</span>
            </div>
            <p className="text-muted">
              Homologado por {h.homologadoPor} em {h.homologadoEm ? formatarDataHora(h.homologadoEm) : '—'} · estornado por {h.estornadoPor} em{' '}
              {h.estornadoEm ? formatarDataHora(h.estornadoEm) : '—'}
            </p>
            <p className="text-dark">“{h.justificativaEstorno}”</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ModalHomologacao({
  lote,
  onCancelar,
  onConcluir,
}: {
  lote: FechamentoDetalhe
  onCancelar: () => void
  onConcluir: () => void
}) {
  const toast = useToast()
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')

  const confirmar = async () => {
    try {
      setEnviando(true)
      setErro('')
      await FechamentoApi.homologar(lote.id, lote.hashItens)
      toast.success(`Fechamento ${lote.codigo} homologado.`)
      onConcluir()
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível homologar.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <dialog open className="fixed inset-0 z-50 flex items-center justify-center w-full h-full max-w-none max-h-none m-0 p-4 border-0 bg-dark/60 backdrop-blur-xs" aria-modal="true" aria-labelledby="titulo-homologacao">
      <div className="bg-surface w-full max-w-lg rounded-2xl border border-border shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-border flex items-start justify-between gap-3 bg-emerald-50/60">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 id="titulo-homologacao" className="text-base font-bold text-dark">Homologar {lote.codigo}?</h3>
              <p className="text-xs text-muted mt-1">
                O lote será encerrado e o período de {formatarDataIso(lote.periodoInicio)} a {formatarDataIso(lote.periodoFim)} ficará travado (RF06).
              </p>
            </div>
          </div>
          <button type="button" onClick={onCancelar} disabled={enviando} aria-label="Fechar" className="w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-dark hover:bg-surface-subtle cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <dl className="p-5 grid grid-cols-2 gap-3 text-sm">
          <dt className="text-muted">Diárias</dt><dd className="text-right font-semibold">{formatarCentavos(lote.totais.diariasCentavos)}</dd>
          <dt className="text-muted">Comissões</dt><dd className="text-right font-semibold">{formatarCentavos(lote.totais.comissoesCentavos)}</dd>
          <dt className="text-muted">Reembolsos</dt><dd className="text-right font-semibold">{formatarCentavos(lote.totais.reembolsosCentavos)}</dd>
          <dt className="text-dark font-bold border-t border-border pt-2">Total do lote</dt>
          <dd className="text-right font-bold text-primary border-t border-border pt-2">{formatarCentavos(lote.totais.geralCentavos)}</dd>
          <dt className="text-muted text-xs">Impressão digital</dt><dd className="text-right font-mono text-xs" title={lote.hashItens}>{hashCurto(lote.hashItens)}</dd>
        </dl>
        {erro && (
          <p className="mx-5 mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700" role="alert">{erro}</p>
        )}
        <div className="px-5 py-4 border-t border-border bg-surface-subtle/50 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onCancelar} disabled={enviando}>Cancelar</Button>
          <Button size="sm" onClick={confirmar} disabled={enviando} className="!bg-emerald-600 hover:!bg-emerald-700">
            {enviando ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
            Confirmar homologação
          </Button>
        </div>
      </div>
    </dialog>
  )
}
