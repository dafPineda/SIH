import { CalendarCheck, CalendarClock, ListChecks } from 'lucide-react'
import { Badge, Card, CardHeader, EmptyState } from '@/components/ui'
import { describeDueDate, getTaskCategory, type Task } from '@/modules/tasks'
import type { Section } from '../hooks/useDashboardData'
import { ModuleLink } from './ModuleLink'
import { SectionBody } from './SectionBody'

const LIMIT = 6

/** Tareas pendientes del día (vencen hoy o ya vencieron), igual criterio que "Para hoy" en Tareas. */
export function TodayTasksCard({ section, onRetry, today }: { section: Section<Task[]>; onRetry: () => void; today: string }) {
  const pick = (tasks: Task[]) => {
    const pending = tasks.filter((t) => !t.is_completed)
    const forToday = pending.filter((t) => t.due_date !== null && t.due_date <= today).sort((a, b) => a.due_date!.localeCompare(b.due_date!))
    return { pending, forToday }
  }

  return (
    <Card>
      <CardHeader
        title="Tareas de hoy"
        subtitle="Vencen hoy o ya vencieron"
        icon={<ListChecks />}
        aside={
          section.status === 'ready' && pick(section.data).forToday.length > 0 ? (
            <Badge tone="coral" shape="pill">
              {pick(section.data).forToday.length} {pick(section.data).forToday.length === 1 ? 'pendiente' : 'pendientes'}
            </Badge>
          ) : undefined
        }
      />
      <SectionBody section={section} onRetry={onRetry}>
        {(tasks) => {
          const { pending, forToday } = pick(tasks)
          return (
            <>
              {forToday.length === 0 ? (
                <EmptyState icon={<CalendarCheck />} title="Nada pendiente para hoy" className="py-6" />
              ) : (
                <ul className="space-y-2">
                  {forToday.slice(0, LIMIT).map((t) => {
                    const due = describeDueDate(t.due_date!, today)
                    return (
                      <li key={t.id} className="rounded-item border border-line px-3 py-2.5">
                        <p className="text-sm break-words">{t.title}</p>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          <Badge tone={getTaskCategory(t.category).tone}>{getTaskCategory(t.category).label}</Badge>
                          <Badge tone={due.status === 'overdue' ? 'coral' : 'teal'} icon={<CalendarClock aria-hidden />}>
                            {due.label}
                          </Badge>
                        </div>
                      </li>
                    )
                  })}
                  {forToday.length > LIMIT && <li className="px-1 text-xs text-muted">y {forToday.length - LIMIT} más…</li>}
                </ul>
              )}
              <p className="mt-3 text-xs text-muted">
                {pending.length} {pending.length === 1 ? 'tarea pendiente' : 'tareas pendientes'} en total
              </p>
            </>
          )
        }}
      </SectionBody>
      <ModuleLink to="/tareas">Ir a tareas</ModuleLink>
    </Card>
  )
}
