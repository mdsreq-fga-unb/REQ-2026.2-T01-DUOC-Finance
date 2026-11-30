import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  aberto: boolean
  titulo: string
  subtitulo?: string
  onFechar: () => void
  children: ReactNode
  larguraMax?: string
}

export default function Modal({
  aberto,
  titulo,
  subtitulo,
  onFechar,
  children,
  larguraMax = 'max-w-3xl',
}: ModalProps) {
  useEffect(() => {
    if (!aberto) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onFechar()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [aberto, onFechar])

  if (!aberto) return null

  return (
    <dialog
      open
      className="fixed inset-0 z-50 m-0 h-full w-full max-h-none max-w-none flex items-center justify-center p-4 bg-dark/60 backdrop-blur-xs overflow-y-auto border-0"
      aria-modal="true"
      aria-label={titulo}
    >
      <div
        className={`bg-surface w-full ${larguraMax} max-h-[90dvh] rounded-2xl border border-border shadow-2xl flex flex-col overflow-hidden text-left`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-4 bg-surface-subtle/50 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-dark">{titulo}</h2>
            {subtitulo && <p className="text-xs text-muted mt-0.5">{subtitulo}</p>}
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="rounded-lg p-1.5 text-muted hover:text-dark hover:bg-surface transition-colors cursor-pointer"
            aria-label="Fechar modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </div>
    </dialog>
  )
}
