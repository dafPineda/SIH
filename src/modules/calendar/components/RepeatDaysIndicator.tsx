import { cn } from '@/utils/cn'
import { WEEKDAYS } from '../constants'
import { formatRepeatDays } from '../dates'

/** Vista compacta (solo lectura) de los días en que se repite un recordatorio. */
export function RepeatDaysIndicator({ days, dimmed = false }: { days: number[]; dimmed?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="sr-only">{formatRepeatDays(days)}</span>
      {WEEKDAYS.map((day) => {
        const on = days.includes(day.value)
        return (
          <span
            key={day.value}
            aria-hidden
            className={cn(
              'inline-flex size-6 items-center justify-center rounded-full text-2xs font-semibold',
              on ? (dimmed ? 'bg-line text-muted' : 'bg-teal-dark text-white') : 'text-subtle',
            )}
          >
            {day.initial}
          </span>
        )
      })}
    </span>
  )
}
