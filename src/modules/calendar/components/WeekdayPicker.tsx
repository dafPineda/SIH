import type { IsoWeekday } from '@/types/database'
import { cn } from '@/utils/cn'
import { WEEKDAYS } from '../constants'

export interface WeekdayPickerProps {
  value: IsoWeekday[]
  onChange: (days: IsoWeekday[]) => void
  /** id para asociar la etiqueta del Field. */
  id?: string
  invalid?: boolean
}

/** Selección de uno o varios días de la semana (L M X J V S D). */
export function WeekdayPicker({ value, onChange, id, invalid }: WeekdayPickerProps) {
  const toggle = (day: IsoWeekday) =>
    onChange(value.includes(day) ? value.filter((d) => d !== day) : [...value, day].sort((a, b) => a - b))

  return (
    <div id={id} role="group" aria-invalid={invalid || undefined} className="flex flex-wrap gap-1.5">
      {WEEKDAYS.map((day) => {
        const selected = value.includes(day.value)
        return (
          <button
            key={day.value}
            type="button"
            aria-pressed={selected}
            aria-label={day.label}
            title={day.label}
            onClick={() => toggle(day.value)}
            className={cn(
              'inline-flex size-10 items-center justify-center rounded-full border text-sm font-semibold transition-colors',
              selected
                ? 'border-teal-dark bg-teal-dark text-white'
                : cn('bg-surface text-muted hover:border-teal hover:text-teal-ink', invalid ? 'border-coral' : 'border-line'),
            )}
          >
            {day.initial}
          </button>
        )
      })}
    </div>
  )
}
