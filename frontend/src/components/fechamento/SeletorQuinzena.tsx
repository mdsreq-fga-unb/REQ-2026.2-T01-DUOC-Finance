import { CalendarRange, ChevronLeft, ChevronRight } from 'lucide-react'
import type { PeriodoQuinzenal } from '../../types/fechamento'
import { deslocarQuinzena, formatarDataIso } from '../../utils/fechamento'

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

interface Props {
  periodo: PeriodoQuinzenal
  onChange: (periodo: PeriodoQuinzenal) => void
  disabled?: boolean
}

/** Navegação entre quinzenas de apuração (1–15 e 16–fim do mês) */
export default function SeletorQuinzena({ periodo, onChange, disabled }: Props) {
  const botao =
    'w-9 h-9 rounded-lg border border-border bg-surface flex items-center justify-center text-dark hover:bg-surface-subtle cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        className={botao}
        onClick={() => onChange(deslocarQuinzena(periodo, -1))}
        disabled={disabled}
        aria-label="Quinzena anterior"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <div className="min-w-[13.5rem] h-9 px-3 rounded-lg border border-border bg-surface flex items-center gap-2" aria-live="polite">
        <CalendarRange className="w-4 h-4 text-primary shrink-0" />
        <div className="leading-tight">
          <p className="text-xs font-bold text-dark">
            {periodo.quinzena}ª quinzena · {MESES[periodo.mes - 1]} {periodo.ano}
          </p>
          <p className="text-[11px] text-muted">
            {formatarDataIso(periodo.inicio)} a {formatarDataIso(periodo.fim)}
          </p>
        </div>
      </div>
      <button
        type="button"
        className={botao}
        onClick={() => onChange(deslocarQuinzena(periodo, 1))}
        disabled={disabled}
        aria-label="Próxima quinzena"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}
