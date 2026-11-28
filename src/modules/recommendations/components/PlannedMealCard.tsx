import { CircleCheck, X } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import type { PlannedMeal, RecipeInfo } from '../engine'
import { IngredientsDisclosure } from './IngredientsDisclosure'
import { RecipeMeta } from './RecipeMeta'

/** Comida ya aceptada en el plan semanal. */
export function PlannedMealCard({
  mealLabel,
  meal,
  recipe,
  pending,
  onRemove,
}: {
  mealLabel: string
  meal: PlannedMeal
  recipe: RecipeInfo | undefined
  pending: boolean
  onRemove: () => void
}) {
  return (
    <div className="rounded-item border border-line bg-surface p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-2xs font-bold tracking-[0.08em] text-muted uppercase">{mealLabel}</span>
        <Badge tone="sage" icon={<CircleCheck aria-hidden />}>
          En tu plan
        </Badge>
      </div>
      <p className="mt-1.5 font-display text-base leading-snug font-semibold">{recipe?.name ?? meal.customName ?? 'Receta no disponible'}</p>
      <RecipeMeta prepMinutes={recipe?.prepMinutes ?? meal.prepMinutes} people={meal.servings} costCents={meal.costCents} />
      {meal.reason && <p className="mt-1.5 text-xs text-muted">{meal.reason}</p>}
      {recipe && <IngredientsDisclosure recipe={recipe} people={meal.servings} />}
      <Button variant="ghost" size="sm" icon={<X aria-hidden />} onClick={onRemove} disabled={pending} className="mt-2 -ml-2">
        {pending ? 'Quitando…' : 'Quitar del plan'}
      </Button>
    </div>
  )
}
