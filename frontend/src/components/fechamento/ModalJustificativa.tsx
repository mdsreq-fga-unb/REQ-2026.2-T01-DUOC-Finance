import { useState, type FormEvent, type ReactNode } from 'react'
import { AlertTriangle, Loader2, X } from 'lucide-react'
import Button from '../ui/Button'
import {
  JUSTIFICATIVA_MAX_CARACTERES,
  JUSTIFICATIVA_MIN_CARACTERES,
} from '../../utils/fechamento'

interface Props {
  titulo: string
  descricao: ReactNode
  rotuloConfirmar: string
  placeholder: string
  /** Texto de ajuda abaixo do campo (ex.: regra aplicada) */
  ajuda: string
  onCancelar: () => void
  onConfirmar: (justificativa: string) => Promise<void>
}

/**
 * Modal de ação auditável (glosa de diária, estorno RF21): exige
 * justificativa mínima, que vai para a trilha de auditoria (RN17).
 */
export default function ModalJustificativa({
  titulo,
  descricao,
  rotuloConfirmar,
  placeholder,
  ajuda,
  onCancelar,
  onConfirmar,
}: Props) {
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const tamanho = texto.trim().length

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    if (tamanho < JUSTIFICATIVA_MIN_CARACTERES) {
      setErro(`Escreva ao menos ${JUSTIFICATIVA_MIN_CARACTERES} caracteres.`)
      return
    }
    try {
      setEnviando(true)
      setErro('')
      await onConfirmar(texto.trim())
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível concluir a operação.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <dialog
      open
      className="fixed inset-0 z-50 flex items-center justify-center w-full h-full max-w-none max-h-none m-0 p-4 border-0 bg-dark/60 backdrop-blur-xs"
      aria-modal="true"
      aria-labelledby="modal-justificativa-titulo"
    >
      <form onSubmit={enviar} className="bg-surface w-full max-w-lg rounded-2xl border border-border shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-border flex items-start justify-between gap-3 bg-primary-light/40">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0 shadow-xs">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 id="modal-justificativa-titulo" className="text-base font-bold text-dark">{titulo}</h3>
              <div className="text-xs text-muted mt-1 leading-relaxed">{descricao}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancelar}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted hover:text-dark hover:bg-surface-subtle cursor-pointer"
            aria-label="Fechar"
            disabled={enviando}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-2">
          <label htmlFor="justificativa" className="block text-xs font-semibold text-dark">
            Justificativa *
          </label>
          <textarea
            id="justificativa"
            rows={4}
            autoFocus
            value={texto}
            maxLength={JUSTIFICATIVA_MAX_CARACTERES}
            onChange={(e) => {
              setTexto(e.target.value)
              setErro('')
            }}
            aria-invalid={Boolean(erro)}
            placeholder={placeholder}
            className={`w-full text-base sm:text-sm text-dark bg-surface border rounded-lg p-3 placeholder:text-muted/60 focus:outline-hidden focus:ring-2 focus:ring-primary/20 resize-none ${
              erro ? 'border-primary' : 'border-border'
            }`}
          />
          <div className="flex items-start justify-between gap-3">
            <p className={`text-xs ${erro ? 'text-primary font-medium' : 'text-muted'}`} role={erro ? 'alert' : undefined}>
              {erro || ajuda}
            </p>
            <span className={`text-xs shrink-0 ${tamanho >= JUSTIFICATIVA_MIN_CARACTERES ? 'text-emerald-600' : 'text-muted'}`}>
              {tamanho}/{JUSTIFICATIVA_MIN_CARACTERES}
            </span>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-border bg-surface-subtle/50 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={onCancelar} disabled={enviando}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={enviando}>
            {enviando && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {rotuloConfirmar}
          </Button>
        </div>
      </form>
    </dialog>
  )
}
