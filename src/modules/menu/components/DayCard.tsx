import { Clock } from 'lucide-react'
import { cn } from '@/utils/cn'
import { MEAL_TYPES, type MealType, type MenuMeal } from '../types'
import { formatLongDay, formatMinutes, formatWeekdayShort, parseISODate } from '../utils'
import { MealSlot } from './MealSlot'

export interface DayCardProps {
  date: string
  isToday: boolean
  meals: Map<string, MenuMeal>
  onOpenSlot: (date: string, mealType: MealType) => void
}

/** Un día del menú con sus tres comidas y el tiempo total de cocina. */
export function DayCard({ date, isToday, meals, onOpenSlot }: DayCardProps) {
  const dayMeals = MEAL_TYPES.map((m) => meals.get(`${date}|${m}`))
  const minutes = dayMeals.reduce((sum, m) => sum + (m?.minutes ?? 0), 0)
  const long = formatLongDay(date)

  return (
    <section aria-label={long} className={cn('flex min-w-0 flex-col rounded-item border p-2.5', isToday ? 'border-teal/50 bg-teal-soft/40' : 'border-line')}>
      <header className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-2xs font-bold tracking-[0.08em] text-muted uppercase">{formatWeekdayShort(date)}</span>
        <span className={cn('inline-flex size-7 items-center justify-center rounded-full text-sm font-semibold', isToday ? 'bg-teal-dark text-white' : 'text-ink')}>
          {parseISODate(date).getDate()}
        </span>
        {isToday && <span className="text-2xs font-semibold text-teal-ink xl:sr-only">Hoy</span>}
        <span className="ml-auto inline-flex items-center gap-1 text-2xs whitespace-nowrap text-muted" title="Tiempo total de cocina del día">
          <Clock aria-hidden className="size-3" />
          <span className="sr-only">Cocina del día:</span>
          {minutes ? formatMinutes(minutes) : '—'}
        </span>
      </header>
      <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-1">
        {MEAL_TYPES.map((mealType, i) => (
          <MealSlot key={mealType} mealType={mealType} meal={dayMeals[i]} dayLabel={long} onOpen={() => onOpenSlot(date, mealType)} />
        ))}
      </div>
    </section>
  )
}
