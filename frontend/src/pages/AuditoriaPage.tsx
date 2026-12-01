import { useEffect, useState } from 'react'
import { Download, History, Loader2, RefreshCw, Search, ShieldAlert } from 'lucide-react'
import Button from '../components/ui/Button'
import { useToast } from '../components/ui/useToast'
import {
  AuditoriaApi,
  type EventoAuditoria,
  type ModuloAuditoria,
} from '../services/auditoria.service'

const MODULOS: { valor: ModuloAuditoria | 'TODOS'; rotulo: string }[] = [
  { valor: 'TODOS', rotulo: 'Todos' },
  { valor: 'ACESSOS', rotulo: 'Acessos (RBAC)' },
  { valor: 'RVT', rotulo: 'RVT / Apontamentos' },
  { valor: 'REEMBOLSOS', rotulo: 'Reembolsos' },
  { valor: 'ADIANTAMENTOS', rotulo: 'Adiantamentos' },
  { valor: 'CONTRATOS', rotulo: 'Contratos' },
]

function formatarDataHoraCurta(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso))
}

function formatarDataHoraCompleta(iso: string): string {
  const data = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso))
  const hora = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date(iso))
  return `${data} às ${hora} · fuso America/Sao_Paulo`
}

export default function AuditoriaPage() {
  const toast = useToast()
  const [itens, setItens] = useState<EventoAuditoria[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [exportando, setExportando] = useState<'csv' | 'json' | null>(null)

  const [busca, setBusca] = useState('')
  const [modulo, setModulo] = useState<ModuloAuditoria | 'TODOS'>('TODOS')
  const [inicio, setInicio] = useState('')
  const [fim, setFim] = useState('')
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null)
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let ativo = true
    void AuditoriaApi.listar({
      busca,
      modulo,
      inicio: inicio || undefined,
      fim: fim || undefined,
      page,
      limit: 15,
    })
      .then((res) => {
        if (!ativo) return
        setErro('')
        setItens(res.itens)
        setTotal(res.total)
        setTotalPages(res.totalPages)
        setSelecionadoId((atual) =>
          atual && res.itens.some((item) => item.id === atual)
            ? atual
            : (res.itens[0]?.id ?? null),
        )
      })
      .catch((falha: unknown) => {
        if (!ativo) return
        setErro(
          falha instanceof Error
            ? falha.message
            : 'Não foi possível carregar a trilha de auditoria.',
        )
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [busca, modulo, inicio, fim, page, refresh])

  async function exportar(formato: 'csv' | 'json') {
    setExportando(formato)
    try {
      const { blob, nomeArquivo } = await AuditoriaApi.exportar(
        {
          busca,
          modulo,
          inicio: inicio || undefined,
          fim: fim || undefined,
        },
        formato,
      )
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = nomeArquivo
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
      toast.success(`Arquivo ${nomeArquivo} exportado.`, 'Exportação concluída')
    } catch (falha: unknown) {
      toast.error(
        falha instanceof Error ? falha.message : 'Falha ao exportar relatório de auditoria.',
      )
    } finally {
      setExportando(null)
    }
  }

  const selecionado = itens.find((item) => item.id === selecionadoId) ?? null

  return (
    <div className="space-y-6 pb-12">
      <header className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-dark">Trilha de auditoria</h1>
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary-light text-primary border border-primary/20">
              Governança e Auditoria
            </span>
          </div>
          <p className="mt-1 text-xs text-muted leading-relaxed">
            Registro imutável (append-only) de operações financeiras e cadastrais sensíveis · acesso restrito ao seu perfil.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={exportando !== null}
            onClick={() => void exportar('csv')}
          >
            <Download className="h-4 w-4" />
            {exportando === 'csv' ? 'Exportando...' : 'Exportar CSV'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={exportando !== null}
            onClick={() => void exportar('json')}
          >
            <Download className="h-4 w-4" />
            {exportando === 'json' ? 'Exportando...' : 'Exportar JSON'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={carregando}
            onClick={() => setRefresh((n) => n + 1)}
          >
            <RefreshCw className={`h-4 w-4 ${carregando ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
        </div>
      </header>

      <section className="overflow-hidden rounded-xl border border-border bg-surface shadow-xs">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="flex items-center gap-2 text-base sm:text-lg font-semibold text-dark">
            <History className="h-5 w-5 text-primary" />
            Eventos imutáveis · somente leitura
          </h2>
          <span className="text-xs text-muted">{total} evento(s)</span>
        </div>

        <div className="grid gap-3 border-b border-border bg-surface-subtle/40 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="aud-busca" className="mb-1.5 block text-xs font-semibold text-dark">
              Buscar
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted" />
              <input
                id="aud-busca"
                type="search"
                value={busca}
                onChange={(e) => {
                  setBusca(e.target.value)
                  setPage(1)
                }}
                placeholder="Registro, código ou responsável..."
                className="h-11 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-dark focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="aud-inicio" className="mb-1.5 block text-xs font-semibold text-dark">
              Data inicial
            </label>
            <input
              id="aud-inicio"
              type="date"
              value={inicio}
              onChange={(e) => {
                setInicio(e.target.value)
                setPage(1)
              }}
              className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-dark focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label htmlFor="aud-fim" className="mb-1.5 block text-xs font-semibold text-dark">
              Data final
            </label>
            <input
              id="aud-fim"
              type="date"
              value={fim}
              onChange={(e) => {
                setFim(e.target.value)
                setPage(1)
              }}
              className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-dark focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label htmlFor="aud-modulo" className="mb-1.5 block text-xs font-semibold text-dark">
              Módulo
            </label>
            <select
              id="aud-modulo"
              value={modulo}
              onChange={(e) => {
                setModulo(e.target.value as ModuloAuditoria | 'TODOS')
                setPage(1)
              }}
              className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-dark focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              {MODULOS.map((m) => (
                <option key={m.valor} value={m.valor}>
                  {m.rotulo}
                </option>
              ))}
            </select>
          </div>
        </div>

        {erro && (
          <div
            role="alert"
            className="m-5 flex items-center justify-between gap-3 rounded-lg border border-primary/20 bg-primary-light p-4 text-sm text-primary-dark"
          >
            <span>{erro}</span>
            <Button size="sm" onClick={() => setRefresh((n) => n + 1)}>
              Tentar novamente
            </Button>
          </div>
        )}

        {carregando ? (
          <div className="flex items-center gap-2 p-8 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            Carregando trilha de auditoria...
          </div>
        ) : itens.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <ShieldAlert className="mx-auto h-8 w-8 text-muted" />
            <p className="font-semibold text-dark">Nenhum evento de auditoria encontrado</p>
            <p className="text-sm text-muted">
              As próximas operações sensíveis aparecerão aqui automaticamente.
            </p>
            {(busca || modulo !== 'TODOS' || inicio || fim) && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setBusca('')
                  setModulo('TODOS')
                  setInicio('')
                  setFim('')
                  setPage(1)
                }}
              >
                Limpar filtros
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="bg-surface-subtle text-xs font-semibold uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3">Data / Hora</th>
                    <th className="px-5 py-3">Autor</th>
                    <th className="px-5 py-3">Ação / Registro</th>
                    <th className="px-5 py-3">Antes → Depois</th>
                    <th className="px-5 py-3">Motivo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {itens.map((item) => {
                    const ativo = item.id === selecionadoId
                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelecionadoId(item.id)}
                        className={`cursor-pointer transition-colors ${
                          ativo ? 'bg-primary-light/40' : 'hover:bg-surface-subtle/60'
                        }`}
                      >
                        <td className="px-5 py-3.5 whitespace-nowrap text-dark">
                          {formatarDataHoraCurta(item.ocorridoEm)}
                        </td>
                        <td className="px-5 py-3.5 text-dark">{item.autorEmail}</td>
                        <td className="px-5 py-3.5 font-semibold text-primary">
                          {item.registro}
                        </td>
                        <td className="px-5 py-3.5 text-dark">
                          {item.antes || '—'} → {item.depois || '—'}
                        </td>
                        <td className="px-5 py-3.5 text-muted">
                          {item.motivo || '—'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-border px-5 py-3 text-xs text-muted">
                <span>
                  Página {page} de {totalPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Anterior
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Próxima
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {selecionado && (
        <section className="rounded-xl border border-border bg-surface p-6 shadow-xs space-y-3 text-sm">
          <h2 className="text-lg font-semibold text-dark">
            Detalhe do evento · {selecionado.codigo}
          </h2>
          <div className="space-y-1 text-dark">
            <p>
              <strong>Quem:</strong> {selecionado.autorEmail} · {selecionado.autorPapel}
            </p>
            <p>
              <strong>Quando:</strong> {formatarDataHoraCompleta(selecionado.ocorridoEm)}
            </p>
            <p>
              <strong>Registro:</strong> {selecionado.registro} · {selecionado.acao} ({selecionado.modulo})
            </p>
            <p>
              <strong>Antes:</strong> {selecionado.antes || '—'} → <strong>Depois:</strong>{' '}
              {selecionado.depois || '—'}
            </p>
            <p>
              <strong>Motivo:</strong> {selecionado.motivo || 'Não informado'}
            </p>
            <p>
              <strong>Vínculo:</strong> {selecionado.entidade} ({selecionado.entidadeId}) · evento original preservado
            </p>
          </div>
          <p className="pt-2 text-xs font-semibold text-primary">
            Eventos não podem ser alterados ou excluídos. Retificações e estornos geram novos eventos com motivo e vínculo à origem.
          </p>
        </section>
      )}
    </div>
  )
}
