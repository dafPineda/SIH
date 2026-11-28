import { Bell } from 'lucide-react'
import { Card, CardHeader, EmptyState } from '@/components/ui'
import { formatTime, type Reminder } from '@/modules/calendar'
import type { Section } from '../hooks/useDashboardData'
import { nextOccurrences, relativeDay } from '../reminders'
import { ModuleLink } from './ModuleLink'
import { SectionBody } from './SectionBody'

/** Próximas ocurrencias de los recordatorios activos. */
export function RemindersCard({ section, onRetry, now, today, tomorrow }: { section: Section<Reminder[]>; onRetry: () => void; now: Date; today: string; tomorrow: string }) {
  return (
    <Card>
      <CardHeader title="Recordatorios próximos" subtitle="Lo que se repite esta semana" icon={<Bell />} />
      <SectionBody section={section} onRetry={onRetry}>
        {(reminders) => {
          const next = nextOccurrences(reminders, now)
          if (next.length === 0) {
            return (
              <EmptyState
                icon={<Bell />}
                title="Sin recordatorios próximos"
                description={reminders.length ? 'Tus recordatorios están desactivados o no se repiten en los próximos días.' : 'Crea recordatorios recurrentes en el calendario.'}
                className="py-6"
              />
            )
          }
          return (
            <ul className="space-y-2">
              {next.map((o) => (
                <li key={`${o.id}-${o.date}`} className="flex items-start gap-2.5 rounded-item border border-line px-3 py-2">
                  <Bell aria-hidden className="mt-0.5 size-3.5 shrink-0 text-teal-ink" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold break-words">{o.title}</p>
                    <p className="text-2xs text-muted">
                      {relativeDay(o.date, today, tomorrow)} · {formatTime(o.time)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )
        }}
      </SectionBody>
      <ModuleLink to="/calendario">Ver recordatorios</ModuleLink>
    </Card>
  )
}
