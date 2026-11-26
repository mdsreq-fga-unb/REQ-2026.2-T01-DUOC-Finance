import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  CircleDollarSign,
  ClipboardCheck,
  Hourglass,
  Loader2,
  Lock,
  Percent,
  Plus,
  RotateCcw,
  Save,
  Table2,
  UserRound,
} from 'lucide-react'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { useToast } from '../components/ui/useToast'
import SeletorQuinzena from '../components/fechamento/SeletorQuinzena'
import ModalJustificativa from '../components/fechamento/ModalJustificativa'
import { DiariasApi } from '../services/fechamento.service'
import type {
  ContratoComissao,
  FilaDiarias,
  PeriodoQuinzenal,
  RvtDiaria,
  VigenciaDiaria,
} from '../types/fechamento'
import {
  categoriasAplicaveis,
  formatarCentavos,
  formatarDataHora,
  formatarDataIso,
  formatarHorasDecimal,
  formatarPercentual,
  formatarQuantidade,
  hojeOperacional,
  normalizarPercentual,
  quinzenaParaConferencia,
  reaisParaCentavos,
} from '../utils/fechamento'

type Aba = 'aprovacao' | 'tabela' | 'comissoes'
type Filtro = 'SEM_DECISAO' | 'TODAS'

const ABAS: { id: Aba; nome: string; Icone: typeof Table2 }[] = [
  { id: 'aprovacao', nome: 'Aprovação', Icone: ClipboardCheck },
  { id: 'tabela', nome: 'Tabela de valores (RF27)', Icone: Table2 },
  { id: 'comissoes', nome: 'Comissões (RN31)', Icone: Percent },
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

function SituacaoDiaria({ rvt }: { rvt: RvtDiaria }) {
  if (!rvt.diaria) {
    return <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">Sem decisão</span>
  }
  if (rvt.diaria.status === 'GLOSADA') {
    return <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-primary-light text-primary border border-primary/20">Glosada</span>
  }
  return <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">Aprovada</span>
}

export default function DiariasAprovacaoPage() {
  const [aba, setAba] = useState<Aba>('aprovacao')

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
          Converta as horas homologadas pelo Gestor de Obras em diárias técnicas, com o valor vigente na data da jornada (RN25).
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

      {aba === 'aprovacao' && <AbaAprovacao />}
      {aba === 'tabela' && <AbaTabela />}
      {aba === 'comissoes' && <AbaComissoes />}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Aprovação / glosa
// ---------------------------------------------------------------------------

function AbaAprovacao() {
  const toast = useToast()
  const [periodo, setPeriodo] = useState<PeriodoQuinzenal>(() => quinzenaParaConferencia())
  const [fila, setFila] = useState<FilaDiarias | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [recarga, setRecarga] = useState(0)
  const [filtro, setFiltro] = useState<Filtro>('SEM_DECISAO')
  const [selecionados, setSelecionados] = useState<Set<string>>(new Set())
  const [categoria, setCategoria] = useState('')
  const [processando, setProcessando] = useState(false)
  const [glosando, setGlosando] = useState(false)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      try {
        setCarregando(true)
        setErro('')
        const r = await DiariasApi.fila(periodo.ano, periodo.mes, periodo.quinzena)
        if (!ativo) return
        setFila(r)
        setSelecionados(new Set())
      } catch (e) {
        if (ativo) setErro(e instanceof Error ? e.message : 'Falha ao carregar as diárias.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    carregar()
    return () => {
      ativo = false
    }
  }, [periodo, recarga])

  const apontamentos = useMemo(() => fila?.apontamentos ?? [], [fila])
  const visiveis = useMemo(
    () => (filtro === 'SEM_DECISAO' ? apontamentos.filter((a) => !a.diaria) : apontamentos),
    [apontamentos, filtro],
  )
  const metricas = useMemo(() => {
    const aprovadas = apontamentos.filter((a) => a.diaria?.status === 'APROVADA')
    return {
      total: apontamentos.length,
      semDecisao: apontamentos.filter((a) => !a.diaria).length,
      glosadas: apontamentos.filter((a) => a.diaria?.status === 'GLOSADA').length,
      valorAprovado: aprovadas.reduce((s, a) => s + (a.diaria?.valorCentavos ?? 0), 0),
    }
  }, [apontamentos])

  const datasSelecionadas = useMemo(
    () => [...new Set(apontamentos.filter((a) => selecionados.has(a.rvtId)).map((a) => a.dataJornada))],
    [apontamentos, selecionados],
  )
  const opcoesCategoria = useMemo(
    () => categoriasAplicaveis(fila?.categorias ?? [], datasSelecionadas),
    [fila, datasSelecionadas],
  )
  const categoriaEfetiva = opcoesCategoria.includes(categoria) ? categoria : (opcoesCategoria[0] ?? '')
  const bloqueado = fila?.bloqueado ?? false
  const todosVisiveisMarcados = visiveis.length > 0 && visiveis.every((a) => selecionados.has(a.rvtId))

  const alternar = (id: string) =>
    setSelecionados((atual) => {
      const novo = new Set(atual)
      if (novo.has(id)) novo.delete(id)
      else novo.add(id)
      return novo
    })

  const alternarTodos = () =>
    setSelecionados(todosVisiveisMarcados ? new Set() : new Set(visiveis.map((a) => a.rvtId)))

  const aprovar = async () => {
    if (!categoriaEfetiva) return
    try {
      setProcessando(true)
      const r = await DiariasApi.decidir({ rvtIds: [...selecionados], decisao: 'APROVAR', categoria: categoriaEfetiva })
      toast.success(`${r.processados} diária(s) aprovada(s) · ${formatarCentavos(r.valorTotalCentavos)}.`)
      setRecarga((n) => n + 1)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Não foi possível aprovar as diárias.')
    } finally {
      setProcessando(false)
    }
  }

  const glosar = async (justificativa: string) => {
    const r = await DiariasApi.decidir({ rvtIds: [...selecionados], decisao: 'GLOSAR', justificativa })
    toast.success(`${r.processados} diária(s) glosada(s).`)
    setGlosando(false)
    setRecarga((n) => n + 1)
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SeletorQuinzena periodo={periodo} onChange={setPeriodo} disabled={carregando} />
        <Button variant="secondary" size="sm" onClick={() => setRecarga((n) => n + 1)} disabled={carregando}>
          <RotateCcw className="w-3.5 h-3.5" />
          Atualizar
        </Button>
      </div>

      {fila?.bloqueado && (
        <div className="rounded-xl border border-border bg-surface-subtle p-4 flex items-start gap-3 text-sm">
          <Lock className="w-5 h-5 text-dark shrink-0 mt-0.5" />
          <p className="text-dark">
            Quinzena homologada no fechamento <strong>{fila.fechamento?.codigo}</strong>. As decisões estão travadas;
            para corrigir, estorne o lote em <Link to="/fechamento" className="text-primary font-semibold underline">Fechamento</Link> (RF21).
          </p>
        </div>
      )}
      {fila?.fechamento?.status === 'PREVIA' && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          Já existe a prévia <strong>{fila.fechamento.codigo}</strong> desta quinzena. Novas decisões exigem atualizar a prévia antes de homologar.
        </div>
      )}
      {fila && fila.rvtsAguardandoGestor > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-800">
          <Hourglass className="w-5 h-5 shrink-0 mt-0.5" />
          <p>
            {fila.rvtsAguardandoGestor} apontamento(s) desta quinzena ainda aguardam homologação do Gestor de Obras (RF32).
            Só entram aqui depois de homologados (RN05) e bloqueiam o fechamento até lá.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Metrica titulo="RVTs homologados" valor={String(metricas.total)} Icone={ClipboardCheck} cor="bg-surface-subtle text-dark" />
        <Metrica titulo="Sem decisão" valor={String(metricas.semDecisao)} Icone={Hourglass} cor="bg-amber-50 text-amber-600" />
        <Metrica titulo="Aprovado" valor={formatarCentavos(metricas.valorAprovado)} Icone={CircleDollarSign} cor="bg-emerald-50 text-emerald-600" />
        <Metrica titulo="Glosadas" valor={String(metricas.glosadas)} Icone={Ban} cor="bg-primary-light text-primary" />
      </div>

      <div className="rounded-xl border border-border bg-surface shadow-xs overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 px-4 pt-2 border-b border-border">
          <div className="flex gap-4" role="tablist" aria-label="Filtrar apontamentos">
            {(['SEM_DECISAO', 'TODAS'] as const).map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filtro === f}
                onClick={() => setFiltro(f)}
                className={`py-3 px-1 text-sm border-b-2 cursor-pointer ${filtro === f ? 'border-primary text-primary font-semibold' : 'border-transparent text-muted'}`}
              >
                {f === 'SEM_DECISAO' ? `Sem decisão (${metricas.semDecisao})` : `Todas (${metricas.total})`}
              </button>
            ))}
          </div>

          {!bloqueado && selecionados.size > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 pb-3 lg:pb-0">
              <span className="text-xs text-muted">{selecionados.size} selecionado(s)</span>
              <select
                aria-label="Categoria de diária"
                value={categoriaEfetiva}
                onChange={(e) => setCategoria(e.target.value)}
                className="h-9 rounded-lg border border-border bg-surface text-sm text-dark px-2 focus:outline-hidden focus:ring-2 focus:ring-primary/20"
              >
                {opcoesCategoria.length === 0 && <option value="">Sem categoria vigente nas datas</option>}
                {opcoesCategoria.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <Button
                size="sm"
                onClick={aprovar}
                disabled={processando || !categoriaEfetiva}
                className="!bg-emerald-600 hover:!bg-emerald-700"
              >
                {processando ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                Aprovar
              </Button>
              <Button size="sm" variant="outline" onClick={() => setGlosando(true)} disabled={processando}>
                <Ban className="w-3.5 h-3.5" />
                Glosar
              </Button>
            </div>
          )}
        </div>

        {carregando ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="text-sm text-muted">Carregando apontamentos homologados...</p>
          </div>
        ) : erro ? (
          <div className="p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-primary mx-auto" />
            <p className="text-sm text-dark font-semibold">Não foi possível carregar a fila</p>
            <p className="text-xs text-muted">{erro}</p>
            <Button variant="secondary" size="sm" onClick={() => setRecarga((n) => n + 1)}>Tentar novamente</Button>
          </div>
        ) : visiveis.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <p className="text-sm font-semibold text-dark">
              {filtro === 'SEM_DECISAO' && metricas.total > 0 ? 'Todas as diárias da quinzena já foram decididas' : 'Nenhum apontamento homologado nesta quinzena'}
            </p>
            {fila && fila.categorias.length === 0 && (
              <p className="text-xs text-muted">Nenhuma categoria de diária vigente no período: cadastre valores na aba “Tabela de valores”.</p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-surface-subtle text-xs text-muted">
                <tr>
                  <th className="p-3 w-10">
                    <input
                      type="checkbox"
                      aria-label="Selecionar todos"
                      checked={todosVisiveisMarcados}
                      onChange={alternarTodos}
                      disabled={bloqueado}
                      className="accent-primary w-4 h-4"
                    />
                  </th>
                  <th className="p-3">Jornada</th>
                  <th className="p-3">Colaborador</th>
                  <th className="p-3">Contrato</th>
                  <th className="p-3 text-right">Horas homologadas</th>
                  <th className="p-3">Situação</th>
                  <th className="p-3">Memória de cálculo</th>
                  <th className="p-3 text-right">Valor</th>
                </tr>
              </thead>
              <tbody>
                {visiveis.map((a) => (
                  <tr key={a.rvtId} className={`border-t border-border align-top ${selecionados.has(a.rvtId) ? 'bg-primary-light/30' : ''}`}>
                    <td className="p-3">
                      <input
                        type="checkbox"
                        aria-label={`Selecionar apontamento de ${formatarDataIso(a.dataJornada)}`}
                        checked={selecionados.has(a.rvtId)}
                        onChange={() => alternar(a.rvtId)}
                        disabled={bloqueado}
                        className="accent-primary w-4 h-4"
                      />
                    </td>
                    <td className="p-3 whitespace-nowrap font-semibold text-dark">{formatarDataIso(a.dataJornada)}</td>
                    <td className="p-3 whitespace-nowrap" title={a.colaboradorId}>
                      <span className="inline-flex items-center gap-1 text-dark">
                        <UserRound className="w-3.5 h-3.5 text-muted" />
                        {a.colaboradorId.slice(0, 8)}
                      </span>
                    </td>
                    <td className="p-3">
                      <p className="font-semibold text-dark">{a.contrato.codigo}</p>
                      <p className="text-xs text-muted line-clamp-1" title={a.escopoExecutado}>{a.contrato.nome}</p>
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">{formatarHorasDecimal(a.horasHomologadas)}</td>
                    <td className="p-3"><SituacaoDiaria rvt={a} /></td>
                    <td className="p-3 text-xs text-muted">
                      {a.diaria?.status === 'APROVADA' && a.diaria.valorDiariaCentavos !== null && a.diaria.horasReferencia !== null ? (
                        <>
                          <p className="text-dark">
                            {a.diaria.categoria}: {formatarCentavos(a.diaria.valorDiariaCentavos)} × {formatarHorasDecimal(a.horasHomologadas)} ÷{' '}
                            {formatarHorasDecimal(a.diaria.horasReferencia)}
                          </p>
                          <p>= {formatarQuantidade(a.diaria.quantidadeDiarias ?? '0')} diária · {a.diaria.decididoPor} em {formatarDataHora(a.diaria.decididoEm)}</p>
                        </>
                      ) : a.diaria?.status === 'GLOSADA' ? (
                        <p className="text-dark">“{a.diaria.justificativa}” · {a.diaria.decididoPor}</p>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="p-3 text-right font-semibold text-dark whitespace-nowrap">
                      {a.diaria ? formatarCentavos(a.diaria.valorCentavos) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {glosando && (
        <ModalJustificativa
          titulo={`Glosar ${selecionados.size} diária(s)`}
          descricao="A diária glosada fica com valor zero no fechamento. A justificativa é registrada na trilha de auditoria (RN17)."
          rotuloConfirmar="Confirmar glosa"
          placeholder="Ex.: Apontamento em duplicidade com a jornada registrada no contrato OBR-2026-014."
          ajuda="Obrigatória, mínimo de 15 caracteres."
          onCancelar={() => setGlosando(false)}
          onConfirmar={glosar}
        />
      )}
    </section>
  )
}

// ---------------------------------------------------------------------------
// RF27 — tabela de valores
// ---------------------------------------------------------------------------

function situacaoVigencia(v: VigenciaDiaria, hoje: string): { rotulo: string; classe: string } {
  if (v.vigenteHoje) return { rotulo: 'Vigente', classe: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
  if (v.vigenciaInicio > hoje) return { rotulo: 'Futura', classe: 'bg-blue-50 text-blue-700 border-blue-200' }
  return { rotulo: 'Encerrada', classe: 'bg-surface-subtle text-muted border-border' }
}

function AbaTabela() {
  const toast = useToast()
  const [vigencias, setVigencias] = useState<VigenciaDiaria[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [form, setForm] = useState({ categoria: '', valor: '', horasReferencia: '8', inicio: hojeOperacional(), fim: '' })
  const [erros, setErros] = useState<Record<string, string>>({})

  const [recarga, setRecarga] = useState(0)
  const carregar = () => setRecarga((n) => n + 1)

  useEffect(() => {
    let ativo = true
    async function buscar() {
      try {
        setCarregando(true)
        setErro('')
        const r = await DiariasApi.tabela()
        if (ativo) setVigencias(r)
      } catch (e) {
        if (ativo) setErro(e instanceof Error ? e.message : 'Falha ao carregar a tabela.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    buscar()
    return () => {
      ativo = false
    }
  }, [recarga])

  const categorias = useMemo(() => [...new Set(vigencias.map((v) => v.categoria))], [vigencias])
  const hoje = hojeOperacional()

  const salvar = async (e: FormEvent) => {
    e.preventDefault()
    const novos: Record<string, string> = {}
    const valorCentavos = reaisParaCentavos(form.valor)
    if (form.categoria.trim().length < 2) novos.categoria = 'Informe a categoria (ex.: Técnico de campo).'
    if (valorCentavos === null || valorCentavos <= 0) novos.valor = 'Informe o valor em reais, com até 2 casas (ex.: 250,00).'
    const horas = form.horasReferencia.replace(',', '.')
    if (!/^\d{1,2}(\.\d{1,2})?$/.test(horas) || Number(horas) <= 0 || Number(horas) > 24) {
      novos.horasReferencia = 'Entre 0,01 e 24 horas.'
    }
    if (!form.inicio) novos.inicio = 'Informe o início da vigência.'
    if (form.fim && form.fim < form.inicio) novos.fim = 'O fim não pode ser anterior ao início.'
    setErros(novos)
    if (Object.keys(novos).length > 0 || valorCentavos === null) return

    try {
      setEnviando(true)
      await DiariasApi.criarVigencia({
        categoria: form.categoria.trim(),
        valorCentavos,
        horasReferencia: horas,
        vigenciaInicio: form.inicio,
        ...(form.fim ? { vigenciaFim: form.fim } : {}),
      })
      toast.success(`Valor de ${formatarCentavos(valorCentavos)} cadastrado para “${form.categoria.trim()}”.`)
      setForm((f) => ({ ...f, valor: '', fim: '' }))
      carregar()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Não foi possível salvar a vigência.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="grid gap-5 lg:grid-cols-[22rem_1fr] items-start">
      <form onSubmit={salvar} className="rounded-xl border border-border bg-surface p-5 shadow-xs space-y-4" noValidate>
        <div>
          <h2 className="text-sm font-bold text-dark flex items-center gap-1.5"><Plus className="w-4 h-4 text-primary" /> Nova vigência</h2>
          <p className="text-xs text-muted mt-1 leading-relaxed">
            Para reajustar, cadastre o novo valor com a data de início: a vigência em aberto da categoria é encerrada no dia anterior.
            Diárias já aprovadas mantêm o valor que usaram.
          </p>
        </div>
        <Input
          label="Categoria *"
          list="categorias-diaria"
          value={form.categoria}
          onChange={(e) => setForm({ ...form, categoria: e.target.value })}
          error={erros.categoria}
          maxLength={80}
          placeholder="Técnico de campo"
        />
        <datalist id="categorias-diaria">
          {categorias.map((c) => <option key={c} value={c} aria-label={c} />)}
        </datalist>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Valor da diária (R$) *"
            inputMode="decimal"
            value={form.valor}
            onChange={(e) => setForm({ ...form, valor: e.target.value })}
            error={erros.valor}
            placeholder="250,00"
          />
          <Input
            label="Jornada de referência (h) *"
            inputMode="decimal"
            value={form.horasReferencia}
            onChange={(e) => setForm({ ...form, horasReferencia: e.target.value })}
            error={erros.horasReferencia}
            helperText="Horas = 1 diária"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Início *" type="date" value={form.inicio} onChange={(e) => setForm({ ...form, inicio: e.target.value })} error={erros.inicio} />
          <Input label="Fim (opcional)" type="date" value={form.fim} onChange={(e) => setForm({ ...form, fim: e.target.value })} error={erros.fim} />
        </div>
        <Button type="submit" className="w-full" disabled={enviando}>
          {enviando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Salvar vigência
        </Button>
      </form>

      <div className="rounded-xl border border-border bg-surface shadow-xs overflow-hidden">
        {carregando ? (
          <p className="p-8 text-sm text-muted">Carregando tabela de diárias...</p>
        ) : erro ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm text-dark font-semibold">{erro}</p>
            <Button variant="secondary" size="sm" onClick={carregar}>Tentar novamente</Button>
          </div>
        ) : vigencias.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Table2 className="w-8 h-8 text-muted mx-auto" />
            <p className="text-sm font-semibold text-dark">Nenhuma categoria cadastrada</p>
            <p className="text-xs text-muted">Cadastre ao menos uma categoria para aprovar diárias.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-surface-subtle text-xs text-muted">
                <tr>
                  <th className="p-3">Categoria</th>
                  <th className="p-3 text-right">Valor da diária</th>
                  <th className="p-3 text-right">Jornada</th>
                  <th className="p-3">Vigência</th>
                  <th className="p-3">Situação</th>
                  <th className="p-3">Cadastro</th>
                </tr>
              </thead>
              <tbody>
                {vigencias.map((v) => {
                  const s = situacaoVigencia(v, hoje)
                  return (
                    <tr key={v.id} className="border-t border-border">
                      <td className="p-3 font-semibold text-dark">{v.categoria}</td>
                      <td className="p-3 text-right font-semibold">{formatarCentavos(v.valorCentavos)}</td>
                      <td className="p-3 text-right">{formatarHorasDecimal(v.horasReferencia)}</td>
                      <td className="p-3 whitespace-nowrap">
                        {formatarDataIso(v.vigenciaInicio)} → {v.vigenciaFim ? formatarDataIso(v.vigenciaFim) : 'em aberto'}
                      </td>
                      <td className="p-3"><span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${s.classe}`}>{s.rotulo}</span></td>
                      <td className="p-3 text-xs text-muted">{v.criadoPor}<br />{formatarDataHora(v.createdAt)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

// ---------------------------------------------------------------------------
// RN31 — comissões por contrato
// ---------------------------------------------------------------------------

function AbaComissoes() {
  const toast = useToast()
  const [contratos, setContratos] = useState<ContratoComissao[]>([])
  const [rascunho, setRascunho] = useState<Record<string, string>>({})
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [salvandoId, setSalvandoId] = useState<string | null>(null)

  useEffect(() => {
    let ativo = true
    DiariasApi.comissoes()
      .then((r) => ativo && setContratos(r))
      .catch((e) => ativo && setErro(e instanceof Error ? e.message : 'Falha ao carregar contratos.'))
      .finally(() => ativo && setCarregando(false))
    return () => {
      ativo = false
    }
  }, [])

  const salvar = async (c: ContratoComissao) => {
    const percentual = normalizarPercentual(rascunho[c.id] ?? '')
    if (percentual === null) {
      toast.error('Informe um percentual entre 0 e 100, com até 4 casas decimais.')
      return
    }
    try {
      setSalvandoId(c.id)
      const atualizado = await DiariasApi.atualizarComissao(c.id, percentual)
      setContratos((lista) => lista.map((x) => (x.id === c.id ? atualizado : x)))
      setRascunho((r) => {
        const resto = { ...r }
        delete resto[c.id]
        return resto
      })
      toast.success(`Comissão de ${c.codigo} atualizada para ${formatarPercentual(atualizado.percentualComissao)}.`)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Não foi possível salvar o percentual.')
    } finally {
      setSalvandoId(null)
    }
  }

  return (
    <section className="rounded-xl border border-border bg-surface shadow-xs overflow-hidden">
      <div className="p-4 border-b border-border">
        <p className="text-xs text-muted leading-relaxed">
          Percentual pactuado em cada contrato, aplicado sobre o total de diárias de cada colaborador no contrato (RN31).
          Alterações valem para as próximas prévias e ficam registradas na trilha de auditoria.
        </p>
      </div>
      {carregando ? (
        <p className="p-8 text-sm text-muted">Carregando contratos...</p>
      ) : erro ? (
        <p className="p-8 text-sm text-primary" role="alert">{erro}</p>
      ) : contratos.length === 0 ? (
        <p className="p-8 text-sm text-muted">Nenhum contrato de obra cadastrado.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-surface-subtle text-xs text-muted">
              <tr>
                <th className="p-3">Contrato</th>
                <th className="p-3">Situação</th>
                <th className="p-3">Comissão atual</th>
                <th className="p-3">Novo percentual</th>
              </tr>
            </thead>
            <tbody>
              {contratos.map((c) => {
                const valor = rascunho[c.id]
                return (
                  <tr key={c.id} className="border-t border-border">
                    <td className="p-3">
                      <p className="font-semibold text-dark">{c.codigo}</p>
                      <p className="text-xs text-muted">{c.nome}</p>
                    </td>
                    <td className="p-3 text-xs">{c.status}</td>
                    <td className="p-3 font-semibold">{formatarPercentual(c.percentualComissao)}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <input
                          aria-label={`Novo percentual de ${c.codigo}`}
                          inputMode="decimal"
                          placeholder={formatarPercentual(c.percentualComissao).replace('%', '')}
                          value={valor ?? ''}
                          onChange={(e) => setRascunho((r) => ({ ...r, [c.id]: e.target.value }))}
                          className="h-9 w-24 rounded-lg border border-border bg-surface px-2 text-sm text-dark focus:outline-hidden focus:ring-2 focus:ring-primary/20"
                        />
                        <span className="text-muted text-sm">%</span>
                        <Button size="sm" variant="secondary" onClick={() => salvar(c)} disabled={!valor || salvandoId === c.id}>
                          {salvandoId === c.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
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
