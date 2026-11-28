import { Bell, Plus } from 'lucide-react'
import { IconButton } from '@/components/ui'
import { cn } from '@/utils/cn'
import { WEEKDAYS } from '../constants'
import { compareTimes, formatLongDay, formatTime, isoWeekday, toISODate } from '../dates'
import type { CalendarEvent, Reminder } from '../types'
import { EventCard } from './EventCard'

export interface WeekViewProps {
  days: Date[]
  events: CalendarEvent[]
  /** Recordatorios ACTIVOS: se muestran en los días de su regla (no se guardan por día). */
  reminders: Reminder[]
  today: string
  onAddEvent: (date: string) => void
  onSelectEvent: (event: CalendarEvent) => void
  onSelectReminder: (reminder: Reminder) => void
}

type DayItem = { kind: 'event'; time: string; event: CalendarEvent } | { kind: 'reminder'; time: string; reminder: Reminder }

/**
 * Vista semanal: 7 columnas (lunes a domingo) en pantallas grandes y una
 * lista de días en pantallas pequeñas. Dentro de cada día, eventos y
 * recordatorios se ordenan por hora.
 */
export function WeekView({ days, events, reminders, today, onAddEvent, onSelectEvent, onSelectReminder }: WeekViewProps) {
  return (
    <div className="grid gap-3 xl:grid-cols-7 xl:gap-2">
      {days.map((day) => {
        const iso = toISODate(day)
        const weekday = isoWeekday(day)
        const isToday = iso === today
        const items: DayItem[] = [
          ...events.filter((e) => e.event_date === iso).map((event) => ({ kind: 'event' as const, time: event.start_time ?? '', event })),
          ...reminders
            .filter((r) => r.repeat_days.includes(weekday))
            .map((reminder) => ({ kind: 'reminder' as const, time: reminder.reminder_time, reminder })),
        ].sort((a, b) => compareTimes(a.time, b.time))

        return (
          <section
            key={iso}
            aria-label={formatLongDay(day)}
            className={cn('flex min-w-0 flex-col rounded-item border p-2.5 xl:min-h-64', isToday ? 'border-teal/50 bg-teal-soft/40' : 'border-line')}
          >
            <header className="mb-2 flex items-center gap-2">
              <span className="text-2xs font-bold tracking-[0.08em] text-muted uppercase">{WEEKDAYS[weekday - 1].short}</span>
              <span
                className={cn(
                  'inline-flex size-7 items-center justify-center rounded-full text-sm font-semibold',
                  isToday ? 'bg-teal-dark text-white' : 'text-ink',
                )}
              >
                {day.getDate()}
              </span>
              {isToday && <span className="text-2xs font-semibold text-teal-ink xl:sr-only">Hoy</span>}
              <IconButton label={`Agregar evento el ${formatLongDay(day)}`} variant="ghost" size="sm" className="ml-auto size-7" onClick={() => onAddEvent(iso)}>
                <Plus />
              </IconButton>
            </header>

            {items.length === 0 ? (
              <p className="px-1 py-1 text-2xs text-subtle xl:py-3 xl:text-center">Sin eventos</p>
            ) : (
              <ul className="space-y-1.5">
                {items.map((item) =>
                  item.kind === 'event' ? (
                    <li key={item.event.id}>
                      <EventCard event={item.event} onSelect={onSelectEvent} />
                    </li>
                  ) : (
                    <li key={`r-${item.reminder.id}`}>
                      <button
                        type="button"
                        onClick={() => onSelectReminder(item.reminder)}
                        className="flex w-full items-start gap-1.5 rounded-item px-2 py-1.5 text-left text-2xs text-teal-ink transition-colors hover:bg-teal-soft"
                      >
                        <Bell aria-hidden className="mt-px size-3 shrink-0" />
                        <span className="min-w-0">
                          <span className="font-semibold">{formatTime(item.reminder.reminder_time)}</span>{' '}
                          <span className="break-words">{item.reminder.title}</span>
                          <span className="sr-only"> (recordatorio)</span>
                        </span>
                      </button>
                    </li>
                  ),
                )}
              </ul>
            )}
          </section>
        )
      })}
    </div>
  )
}
