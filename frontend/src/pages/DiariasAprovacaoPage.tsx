import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  ClipboardCheck,
  Hourglass,
  Loader2,
  Lock,
  RotateCcw,
  Save,
  UserRound,
} from 'lucide-react'
import Button from '../components/ui/Button'
import { useToast } from '../components/ui/useToast'
import SeletorQuinzena from '../components/fechamento/SeletorQuinzena'
import ModalJustificativa from '../components/fechamento/ModalJustificativa'
import { DiariasApi } from '../services/fechamento.service'
import type {
  CargoValores,
  ColaboradorApurado,
  FilaPresencas,
  PeriodoQuinzenal,
} from '../types/fechamento'
import {
  NOME_TIPO_CONTRATO,
  descreverMemoria,
  formatarCentavos,
  formatarDataHora,
  formatarDataIso,
  quinzenaParaConferencia,
  reaisParaCentavos,
} from '../utils/fechamento'

type Aba = 'presenca' | 'cargos'

const ABAS: { id: Aba; nome: string; Icone: typeof CalendarDays }[] = [
  { id: 'presenca', nome: 'Presença da quinzena', Icone: CalendarDays },
  { id: 'cargos', nome: 'Valores por cargo', Icone: BriefcaseBusiness },
]

function Metrica({ titulo, valor, Icone, cor }: { titulo: string; valor: string; Icone: typeof Hourglass; cor: string }) {
  return (
    <div className="bg-surface border border-border p-3.5 rounded-xl shadow-2xs flex items-center gap-3">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${cor}`}>
        <Icone className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-muted uppercase">{titulo}</p>
        <p className="text-lg font-bold text-dark truncate">{valor}</p>
      </div>
    </div>
  )
}

function SituacaoPresenca({ c }: { c: ColaboradorApurado }) {
  const base = 'text-[11px] font-bold px-2 py-0.5 rounded-full border'
  if (c.presencaDesatualizada) {
    return <span className={`${base} bg-amber-50 text-amber-700 border-amber-200`} title="Os RVTs mudaram depois da confirmação">Reconfirmar</span>
  }
  if (!c.presenca) return <span className={`${base} bg-amber-50 text-amber-700 border-amber-200`}>Sem confirmação</span>
  if (c.presenca.dias !== c.presenca.diasSugeridos) {
    return <span className={`${base} bg-blue-50 text-blue-700 border-blue-200`}>Corrigida</span>
  }
  return <span className={`${base} bg-emerald-50 text-emerald-700 border-emerald-200`}>Confirmada</span>
}

export default function DiariasAprovacaoPage() {
  const [aba, setAba] = useState<Aba>('presenca')

  return (
    <div className="space-y-5 sm:space-y-6 pb-12">
      <header className="border-b border-border pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-bold text-dark">Aprovação de Diárias</h1>
          <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary-light text-primary border border-primary/20">
            RF27 · CAR-03
          </span>
        </div>
        <p className="text-xs text-muted mt-1 leading-relaxed">
          Confirme a presença de cada colaborador na quinzena. Diarista e PJ recebem valor_diaria × presença; CLT recebe
          valor_dia_mes × dias úteis − valor_dia_mes × ausências.
        </p>
      </header>

      <div className="flex gap-1 border-b border-border overflow-x-auto" role="tablist" aria-label="Seções de diárias">
        {ABAS.map(({ id, nome, Icone }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={aba === id}
            onClick={() => setAba(id)}
            className={`flex items-center gap-1.5 px-3 py-2.5 text-sm border-b-2 whitespace-nowrap cursor-pointer ${
              aba === id ? 'border-primary text-primary font-semibold' : 'border-transparent text-muted hover:text-dark'
            }`}
          >
            <Icone className="w-4 h-4" />
            {nome}
          </button>
        ))}
      </div>

      {aba === 'presenca' && <AbaPresenca irParaCargos={() => setAba('cargos')} />}
      {aba === 'cargos' && <AbaCargos />}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Presença da quinzena
// ---------------------------------------------------------------------------

function AbaPresenca({ irParaCargos }: { irParaCargos: () => void }) {
  const toast = useToast()
  const [periodo, setPeriodo] = useState<PeriodoQuinzenal>(() => quinzenaParaConferencia())
  const [fila, setFila] = useState<FilaPresencas | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [recarga, setRecarga] = useState(0)
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set())
  const [rascunho, setRascunho] = useState<Record<string, string>>({})
  const [processando, setProcessando] = useState(false)
  const [corrigindo, setCorrigindo] = useState<{ colaborador: ColaboradorApurado; dias: number } | null>(null)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      try {
        setCarregando(true)
        setErro('')
        const r = await DiariasApi.presencas(periodo.ano, periodo.mes, periodo.quinzena)
        if (!ativo) return
        setFila(r)
        setSelecionados(new Set())
        setRascunho({})
      } catch (e) {
        if (ativo) setErro(e instanceof Error ? e.message : 'Falha ao carregar as presenças.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    carregar()
    return () => {
      ativo = false
    }
  }, [periodo, recarga])

  const colaboradores = useMemo(() => fila?.colaboradores ?? [], [fila])
  const bloqueado = fila?.bloqueado ?? false
  const metricas = useMemo(
    () => ({
      total: colaboradores.length,
      pendentes: colaboradores.filter((c) => c.presencaSugerida > 0 && (!c.presenca || c.presencaDesatualizada)).length,
      valorPrevisto: colaboradores.reduce((s, c) => s + c.calculo.valorCentavos, 0),
    }),
    [colaboradores],
  )
  const todosMarcados = colaboradores.length > 0 && colaboradores.every((c) => selecionados.has(c.colaboradorId))

  const recarregar = () => setRecarga((n) => n + 1)

  const alternar = (id: string) =>
    setSelecionados((atual) => {
      const novo = new Set(atual)
      if (novo.has(id)) novo.delete(id)
      else novo.add(id)
      return novo
    })

  const confirmarSugestao = async () => {
    const itens = colaboradores
      .filter((c) => selecionados.has(c.colaboradorId))
      .map((c) => ({ colaboradorId: c.colaboradorId, dias: c.presencaSugerida }))
    try {
      setProcessando(true)
      const r = await DiariasApi.confirmarPresencas(periodo.ano, periodo.mes, periodo.quinzena, itens)
      toast.success(`${r.processados} presença(s) confirmada(s).`)
      recarregar()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Não foi possível confirmar as presenças.')
    } finally {
      setProcessando(false)
    }
  }

  const salvarLinha = async (c: ColaboradorApurado) => {
    const texto = rascunho[c.colaboradorId] ?? ''
    const dias = Number(texto)
    if (!/^\d{1,2}$/.test(texto) || dias > 16) {
      toast.error('Informe a presença em dias inteiros, de 0 a 16.')
      return
    }
    if (dias !== c.presencaSugerida) {
      setCorrigindo({ colaborador: c, dias })
      return
    }
    try {
      setProcessando(true)
      await DiariasApi.confirmarPresencas(periodo.ano, periodo.mes, periodo.quinzena, [{ colaboradorId: c.colaboradorId, dias }])
      toast.success(`Presença de ${c.nome} confirmada.`)
      recarregar()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Não foi possível confirmar a presença.')
    } finally {
      setProcessando(false)
    }
  }

  const corrigir = async (justificativa: string) => {
    if (!corrigindo) return
    const { colaborador, dias } = corrigindo
    await DiariasApi.confirmarPresencas(periodo.ano, periodo.mes, periodo.quinzena, [
      { colaboradorId: colaborador.colaboradorId, dias, justificativa },
    ])
    toast.success(`Presença de ${colaborador.nome} corrigida para ${dias} dia(s).`)
    setCorrigindo(null)
    recarregar()
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SeletorQuinzena periodo={periodo} onChange={setPeriodo} disabled={carregando} />
        <Button variant="secondary" size="sm" onClick={recarregar} disabled={carregando}>
          <RotateCcw className="w-3.5 h-3.5" />
          Atualizar
        </Button>
      </div>

      {fila?.bloqueado && (
        <div className="rounded-xl border border-border bg-surface-subtle p-4 flex items-start gap-3 text-sm">
          <Lock className="w-5 h-5 text-dark shrink-0 mt-0.5" />
          <p className="text-dark">
            Quinzena homologada no fechamento <strong>{fila.fechamento?.codigo}</strong>. As presenças estão travadas;
            para corrigir, estorne o lote em <Link to="/fechamento" className="text-primary font-semibold underline">Fechamento</Link> (RF21).
          </p>
        </div>
      )}
      {fila?.fechamento?.status === 'PREVIA' && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          Já existe a prévia <strong>{fila.fechamento.codigo}</strong> desta quinzena. Mudanças de presença exigem atualizar a prévia antes de homologar.
        </div>
      )}
      {fila && fila.pendencias.rvtsAguardandoGestor > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-800">
          <Hourglass className="w-5 h-5 shrink-0 mt-0.5" />
          <p>
            {fila.pendencias.rvtsAguardandoGestor} apontamento(s) desta quinzena ainda aguardam homologação do Gestor de Obras (RF32).
            Só contam na presença depois de homologados (RN05) e bloqueiam o fechamento até lá.
          </p>
        </div>
      )}
      {fila && fila.pendencias.rvtsSemColaborador > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-800">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>
            {fila.pendencias.rvtsSemColaborador} RVT(s) homologado(s) pertencem a contas sem vínculo com o cadastro de colaboradores.
            Vincule a conta ao colaborador para que a presença seja contada.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Metrica titulo="Colaboradores" valor={String(metricas.total)} Icone={UserRound} cor="bg-surface-subtle text-dark" />
        <Metrica titulo="Sem confirmação" valor={String(metricas.pendentes)} Icone={Hourglass} cor="bg-amber-50 text-amber-600" />
        <Metrica titulo="Dias úteis" valor={String(fila?.diasUteis ?? '—')} Icone={CalendarDays} cor="bg-blue-50 text-blue-600" />
        <Metrica titulo="Valor previsto" valor={formatarCentavos(metricas.valorPrevisto)} Icone={CircleDollarSign} cor="bg-emerald-50 text-emerald-600" />
      </div>

      <div className="rounded-xl border border-border bg-surface shadow-xs overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-b border-border">
          <p className="text-xs text-muted">
            A presença vem dos dias com RVT homologado (para CLT, só os dias úteis). Corrigir exige justificativa.
          </p>
          {!bloqueado && selecionados.size > 0 && (
            <Button size="sm" onClick={confirmarSugestao} disabled={processando} className="!bg-emerald-600 hover:!bg-emerald-700">
              {processando ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
              Confirmar sugestão ({selecionados.size})
            </Button>
          )}
        </div>

        {carregando ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="text-sm text-muted">Carregando presenças...</p>
          </div>
        ) : erro ? (
          <div className="p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-primary mx-auto" />
            <p className="text-sm text-dark font-semibold">Não foi possível carregar as presenças</p>
            <p className="text-xs text-muted">{erro}</p>
            <Button variant="secondary" size="sm" onClick={recarregar}>Tentar novamente</Button>
          </div>
        ) : colaboradores.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <ClipboardCheck className="w-8 h-8 text-muted mx-auto" />
            <p className="text-sm font-semibold text-dark">Nenhum colaborador com RVT homologado nesta quinzena</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-surface-subtle text-xs text-muted">
                <tr>
                  <th className="p-3 w-10">
                    <input
                      type="checkbox"
                      aria-label="Selecionar todos"
                      checked={todosMarcados}
                      onChange={() => setSelecionados(todosMarcados ? new Set() : new Set(colaboradores.map((c) => c.colaboradorId)))}
                      disabled={bloqueado}
                      className="accent-primary w-4 h-4"
                    />
                  </th>
                  <th className="p-3">Colaborador</th>
                  <th className="p-3 text-right">Dias com RVT</th>
                  <th className="p-3 text-right">Sugerida</th>
                  <th className="p-3">Presença</th>
                  <th className="p-3">Situação</th>
                  <th className="p-3">Memória de cálculo</th>
                  <th className="p-3 text-right">Valor previsto</th>
                </tr>
              </thead>
              <tbody>
                {colaboradores.map((c) => {
                  const valorRascunho = rascunho[c.colaboradorId]
                  return (
                    <tr key={c.colaboradorId} className={`border-t border-border align-top ${selecionados.has(c.colaboradorId) ? 'bg-primary-light/30' : ''}`}>
                      <td className="p-3">
                        <input
                          type="checkbox"
                          aria-label={`Selecionar ${c.nome}`}
                          checked={selecionados.has(c.colaboradorId)}
                          onChange={() => alternar(c.colaboradorId)}
                          disabled={bloqueado}
                          className="accent-primary w-4 h-4"
                        />
                      </td>
                      <td className="p-3">
                        <p className="font-semibold text-dark">{c.nome}</p>
                        <p className="text-xs text-muted">
                          {NOME_TIPO_CONTRATO[c.tipoContrato]} · {c.cargo.funcao}
                        </p>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap" title={c.datasRvt.map(formatarDataIso).join(', ')}>
                        {c.diasRvt}
                        {c.tipoContrato === 'CLT' && <span className="text-xs text-muted"> ({c.diasRvtUteis} úteis)</span>}
                      </td>
                      <td className="p-3 text-right font-semibold">{c.presencaSugerida}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <input
                            aria-label={`Presença de ${c.nome}`}
                            inputMode="numeric"
                            placeholder={String(c.presenca?.dias ?? c.presencaSugerida)}
                            value={valorRascunho ?? ''}
                            onChange={(e) => setRascunho((r) => ({ ...r, [c.colaboradorId]: e.target.value.trim() }))}
                            disabled={bloqueado}
                            className="h-9 w-16 rounded-lg border border-border bg-surface px-2 text-sm text-dark focus:outline-hidden focus:ring-2 focus:ring-primary/20"
                          />
                          <Button size="sm" variant="secondary" onClick={() => salvarLinha(c)} disabled={bloqueado || !valorRascunho || processando}>
                            <Save className="w-3.5 h-3.5" />
                            Salvar
                          </Button>
                        </div>
                        {c.presenca && (
                          <p className="text-[11px] text-muted mt-1">
                            {c.presenca.dias} dia(s) · {c.presenca.confirmadoPor} em {formatarDataHora(c.presenca.confirmadoEm)}
                          </p>
                        )}
                        {c.presenca?.justificativa && <p className="text-[11px] text-dark mt-0.5">“{c.presenca.justificativa}”</p>}
                      </td>
                      <td className="p-3"><SituacaoPresenca c={c} /></td>
                      <td className="p-3 text-xs text-muted">
                        {c.semValorNoCargo ? (
                          <button type="button" onClick={irParaCargos} className="text-primary font-semibold underline cursor-pointer">
                            Cargo sem valor cadastrado
                          </button>
                        ) : (
                          <span className="text-dark">{descreverMemoria({ tipo: 'DIARIA', memoria: c.calculo.memoria })}</span>
                        )}
                      </td>
                      <td className="p-3 text-right font-semibold text-dark whitespace-nowrap">{formatarCentavos(c.calculo.valorCentavos)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {corrigindo && (
        <ModalJustificativa
          titulo={`Corrigir presença de ${corrigindo.colaborador.nome}`}
          descricao={`Os RVTs sugerem ${corrigindo.colaborador.presencaSugerida} dia(s); a presença passará a ${corrigindo.dias} dia(s). A justificativa vai para a trilha de auditoria (RN17).`}
          rotuloConfirmar="Confirmar correção"
          placeholder="Ex.: No sábado 07/11 houve só entrega de material, sem jornada."
          ajuda="Obrigatória, mínimo de 15 caracteres."
          onCancelar={() => setCorrigindo(null)}
          onConfirmar={corrigir}
        />
      )}
    </section>
  )
}

// ---------------------------------------------------------------------------
// Valores por cargo (Cargo → valor_diaria, valor_dia_mes)
// ---------------------------------------------------------------------------

type RascunhoCargo = { diaria?: string; diaMes?: string }

function AbaCargos() {
  const toast = useToast()
  const [cargos, setCargos] = useState<CargoValores[]>([])
  const [rascunho, setRascunho] = useState<Record<string, RascunhoCargo>>({})
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [salvandoId, setSalvandoId] = useState<string | null>(null)

  useEffect(() => {
    let ativo = true
    DiariasApi.cargos()
      .then((r) => ativo && setCargos(r))
      .catch((e) => ativo && setErro(e instanceof Error ? e.message : 'Falha ao carregar os cargos.'))
      .finally(() => ativo && setCarregando(false))
    return () => {
      ativo = false
    }
  }, [])

  const salvar = async (c: CargoValores) => {
    const r = rascunho[c.id] ?? {}
    const valores: { valorDiariaCentavos?: number; valorDiaMesCentavos?: number } = {}
    for (const [campo, texto] of [['valorDiariaCentavos', r.diaria], ['valorDiaMesCentavos', r.diaMes]] as const) {
      if (!texto) continue
      const centavos = reaisParaCentavos(texto)
      if (centavos === null) {
        toast.error('Informe o valor em reais, com até 2 casas (ex.: 150,00).')
        return
      }
      valores[campo] = centavos
    }
    try {
      setSalvandoId(c.id)
      const atualizado = await DiariasApi.atualizarValoresCargo(c.id, valores)
      setCargos((lista) => lista.map((x) => (x.id === c.id ? atualizado : x)))
      setRascunho((atual) => {
        const resto = { ...atual }
        delete resto[c.id]
        return resto
      })
      toast.success(`Valores de ${c.funcao} atualizados.`)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Não foi possível salvar os valores.')
    } finally {
      setSalvandoId(null)
    }
  }

  const campo = (c: CargoValores, chave: keyof RascunhoCargo, atual: number, rotulo: string) => (
    <input
      aria-label={`${rotulo} de ${c.funcao}`}
      inputMode="decimal"
      placeholder={formatarCentavos(atual).replace('R$ ', '')}
      value={rascunho[c.id]?.[chave] ?? ''}
      onChange={(e) => setRascunho((r) => ({ ...r, [c.id]: { ...r[c.id], [chave]: e.target.value } }))}
      className="h-9 w-28 rounded-lg border border-border bg-surface px-2 text-sm text-dark focus:outline-hidden focus:ring-2 focus:ring-primary/20"
    />
  )

  return (
    <section className="rounded-xl border border-border bg-surface shadow-xs overflow-hidden">
      <div className="p-4 border-b border-border">
        <p className="text-xs text-muted leading-relaxed">
          <strong className="text-dark">Valor da diária</strong> é usado para diaristas e prestadores (PJ);
          <strong className="text-dark"> valor do dia (CLT)</strong> é usado para CLT. Mudanças valem para as próximas prévias:
          fechamentos homologados guardam o valor que usaram.
        </p>
      </div>
      {carregando ? (
        <p className="p-8 text-sm text-muted">Carregando cargos...</p>
      ) : erro ? (
        <p className="p-8 text-sm text-primary" role="alert">{erro}</p>
      ) : cargos.length === 0 ? (
        <p className="p-8 text-sm text-muted">Nenhum cargo cadastrado.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-surface-subtle text-xs text-muted">
              <tr>
                <th className="p-3">Cargo</th>
                <th className="p-3 text-right">Ativos</th>
                <th className="p-3">Valor da diária (R$)</th>
                <th className="p-3">Valor do dia CLT (R$)</th>
                <th className="p-3"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody>
              {cargos.map((c) => {
                const r = rascunho[c.id]
                return (
                  <tr key={c.id} className="border-t border-border">
                    <td className="p-3">
                      <p className="font-semibold text-dark">{c.funcao}</p>
                      <p className="text-xs text-muted">{c.setor}</p>
                    </td>
                    <td className="p-3 text-right">{c.colaboradoresAtivos}</td>
                    <td className="p-3">{campo(c, 'diaria', c.valorDiariaCentavos, 'Valor da diária')}</td>
                    <td className="p-3">{campo(c, 'diaMes', c.valorDiaMesCentavos, 'Valor do dia CLT')}</td>
                    <td className="p-3">
                      <Button size="sm" variant="secondary" onClick={() => salvar(c)} disabled={!(r?.diaria || r?.diaMes) || salvandoId === c.id}>
                        {salvandoId === c.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                        Salvar
                      </Button>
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
