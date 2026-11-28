import { CalendarDays } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { SessionNotice } from '@/components/layout/SessionNotice'
import { Spinner } from '@/components/ui'
import { displayName, useAuth } from '@/hooks/useAuth'
import { formatLongDate, greetingFor } from '@/utils/date'
import { BudgetCard } from './components/BudgetCard'
import { RemindersCard } from './components/RemindersCard'
import { ShoppingCard } from './components/ShoppingCard'
import { SiCard } from './components/SiCard'
import { TodayTasksCard } from './components/TodayTasksCard'
import { UpcomingEventsCard } from './components/UpcomingEventsCard'
import { useDashboardData, type DashboardDates } from './hooks/useDashboardData'

function iso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

/** Módulo 5: Dashboard (vista general). Ruta: / */
export function DashboardPage() {
  const auth = useAuth()
  const signedIn = auth.status === 'signed-in'

  // Fecha y hora fijadas al abrir la página.
  const [now] = useState(() => new Date())
  const dates = useMemo<DashboardDates>(() => {
    const day = (offset: number) => iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset))
    return { today: day(0), weekAhead: day(6), weekStart: day(1 - (now.getDay() || 7)) }
  }, [now])
  const tomorrow = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1))
  const nowTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  const { events, reminders, tasks, budget, meals, shopping, reload } = useDashboardData(dates, signedIn)

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <CalendarDays aria-hidden />
            {formatLongDate(now)}
          </>
        }
        title={auth.status === 'signed-in' ? `${greetingFor(now)}, ${displayName(auth.user).split(' ')[0]}` : greetingFor(now)}
        description="Aquí tienes el resumen tranquilo de lo que sucede hoy."
      />

      {auth.status === 'loading' && <Spinner label="Iniciando sesión…" />}
      {auth.status === 'signed-out' && <SessionNotice auth={auth} feature="la vista general" />}

      {signedIn && (
        <div className="space-y-5">
          <SiCard meals={meals} />
          <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
            <UpcomingEventsCard section={events} onRetry={reload} today={dates.today} tomorrow={tomorrow} nowTime={nowTime} />
            <div className="space-y-5">
              <TodayTasksCard section={tasks} onRetry={reload} today={dates.today} />
              <ShoppingCard section={shopping} onRetry={reload} />
            </div>
            <div className="space-y-5 md:col-span-2 md:grid md:grid-cols-2 md:gap-5 md:space-y-0 xl:col-span-1 xl:block xl:space-y-5">
              <BudgetCard section={budget} onRetry={reload} />
              <RemindersCard section={reminders} onRetry={reload} now={now} today={dates.today} tomorrow={tomorrow} />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
