import { Clock, Plus, Sparkles, Users } from 'lucide-react'
import { Badge } from '@/components/ui'
import { MEAL_LABELS, type MealType, type MenuMeal } from '../types'
import { formatMinutes } from '../utils'

export interface MealSlotProps {
  mealType: MealType
  meal: MenuMeal | undefined
  dayLabel: string
  onOpen: () => void
}

/** Desayuno, comida o cena de un día: muestra el platillo y su tiempo, o un botón para agregar. */
export function MealSlot({ mealType, meal, dayLabel, onOpen }: MealSlotProps) {
  const label = MEAL_LABELS[mealType]

  if (!meal) {
    return (
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Agregar ${label.toLowerCase()} del ${dayLabel}`}
        className="flex min-h-[4.5rem] w-full flex-col items-start justify-center gap-1 rounded-item border border-dashed border-line px-3 py-2 text-left transition-colors hover:border-teal hover:bg-teal-soft/50"
      >
        <span className="text-2xs font-bold tracking-[0.08em] text-muted uppercase">{label}</span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-ink">
          <Plus aria-hidden className="size-3.5" />
          Agregar
        </span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${label} del ${dayLabel}: ${meal.name}. Editar`}
      className="block min-h-[4.5rem] w-full rounded-item border border-line bg-canvas px-3 py-2 text-left transition-colors hover:border-teal/50 hover:bg-teal-soft/40"
    >
      <span className="flex items-center gap-1.5">
        <span className="text-2xs font-bold tracking-[0.08em] text-muted uppercase">{label}</span>
        {meal.fromSI && (
          <Badge tone="teal" icon={<Sparkles aria-hidden />} className="px-1.5">
            SI
          </Badge>
        )}
        {!meal.recipe && <Badge className="px-1.5">Propio</Badge>}
      </span>
      <span className="mt-1 block text-sm leading-snug font-semibold break-words text-ink">{meal.name}</span>
      <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-2xs text-muted [&_svg]:size-3">
        <span className="inline-flex items-center gap-1 font-semibold text-teal-ink">
          <Clock aria-hidden />
          {meal.minutes !== null ? formatMinutes(meal.minutes) : 'Sin tiempo'}
        </span>
        <span className="inline-flex items-center gap-1">
          <Users aria-hidden />
          {meal.row.servings}
        </span>
      </span>
    </button>
  )
}
