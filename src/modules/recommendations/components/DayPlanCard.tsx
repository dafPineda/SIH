import type { ReactNode } from 'react'
import { Badge } from '@/components/ui'
import { cn } from '@/utils/cn'
import type { DayLoad } from '../engine'
import { formatDayTitle } from '../dates'

/** Un día del plan: carga de actividades + sus comidas (recomendadas o aceptadas). */
export function DayPlanCard({ load, isToday, children }: { load: DayLoad; isToday: boolean; children: ReactNode }) {
  const badge =
    load.level === 'busy' ? (
      <Badge tone="coral">Día ocupado · {load.total} {load.total === 1 ? 'actividad' : 'actividades'}</Badge>
    ) : load.level === 'light' ? (
      <Badge tone="sage">Día tranquilo{load.total ? ' · 1 actividad' : ''}</Badge>
    ) : (
      <Badge tone="neutral">{load.total} actividades</Badge>
    )

  return (
    <section aria-label={formatDayTitle(load.date)} className={cn('rounded-card border p-4', isToday ? 'border-teal/40' : 'border-line')}>
      <header className="flex flex-wrap items-center gap-2">
        <h3 className="font-display text-lg font-semibold">{formatDayTitle(load.date)}</h3>
        {isToday && <span className="text-2xs font-semibold text-teal-ink">Hoy</span>}
        <span className="ml-auto">{badge}</span>
      </header>
      {load.titles.length > 0 && (
        <p className="mt-1 line-clamp-2 text-xs text-muted" title={load.titles.join(' · ')}>
          {load.titles.join(' · ')}
        </p>
      )}
      <div className="mt-3 grid gap-3 md:grid-cols-2">{children}</div>
    </section>
  )
}
