import { CalendarDays, Clock } from 'lucide-react'
import { Badge, Card, CardHeader, EmptyState, ListItem } from '@/components/ui'
import { formatTimeRange, getEventCategory, type CalendarEvent } from '@/modules/calendar'
import type { Section } from '../hooks/useDashboardData'
import { relativeDay } from '../reminders'
import { ModuleLink } from './ModuleLink'
import { SectionBody } from './SectionBody'

const LIMIT = 5

/** Próximos eventos (desde ahora y los próximos 7 días). */
export function UpcomingEventsCard({ section, onRetry, today, tomorrow, nowTime }: { section: Section<CalendarEvent[]>; onRetry: () => void; today: string; tomorrow: string; nowTime: string }) {
  // Se omiten los eventos de hoy que ya terminaron.
  const upcoming = (events: CalendarEvent[]) =>
    events.filter((e) => e.event_date > today || (e.end_time ?? e.start_time ?? '99') >= nowTime)

  return (
    <Card>
      <CardHeader
        title="Próximos eventos"
        subtitle="Hoy y los siguientes 7 días"
        icon={<CalendarDays />}
        aside={
          section.status === 'ready' && upcoming(section.data).length > 0 ? (
            <Badge tone="teal" shape="pill">
              {upcoming(section.data).length} {upcoming(section.data).length === 1 ? 'evento' : 'eventos'}
            </Badge>
          ) : undefined
        }
      />
      <SectionBody section={section} onRetry={onRetry}>
        {(events) => {
          const list = upcoming(events)
          if (list.length === 0) return <EmptyState icon={<CalendarDays />} title="Sin eventos próximos" description="Los eventos que agendes aparecerán aquí." className="py-6" />
          return (
            <ul className="space-y-2.5">
              {list.slice(0, LIMIT).map((e) => {
                const cat = getEventCategory(e.category)
                return (
                  <li key={e.id}>
                    <ListItem accent={cat.tone} muted>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-2xs text-muted">
                        <Badge tone={cat.tone}>{cat.label}</Badge>
                        <span className="font-semibold text-ink">{relativeDay(e.event_date, today, tomorrow)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock aria-hidden className="size-3" />
                          {formatTimeRange(e.start_time, e.end_time)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold break-words">{e.title}</p>
                    </ListItem>
                  </li>
                )
              })}
              {list.length > LIMIT && <li className="px-1 text-xs text-muted">y {list.length - LIMIT} más…</li>}
            </ul>
          )
        }}
      </SectionBody>
      <ModuleLink to="/calendario">Ir al calendario</ModuleLink>
    </Card>
  )
}
