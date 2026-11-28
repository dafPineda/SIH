import { ChevronDown } from 'lucide-react'
import type { RecipeInfo } from '../engine'
import { formatQuantity, scaleIngredients } from '../shopping'

/** Lista desplegable de ingredientes escalados al número de personas. */
export function IngredientsDisclosure({ recipe, people }: { recipe: RecipeInfo; people: number }) {
  const items = scaleIngredients(recipe, people)
  return (
    <details className="group mt-2">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-xs font-semibold text-teal-ink hover:underline [&::-webkit-details-marker]:hidden">
        <ChevronDown aria-hidden className="size-3.5 transition-transform group-open:rotate-180" />
        Ingredientes para {people} {people === 1 ? 'persona' : 'personas'}
      </summary>
      <ul className="mt-2 grid gap-x-4 gap-y-1 text-xs text-muted sm:grid-cols-2">
        {items.map((i) => (
          <li key={`${i.name}-${i.unit}`} className="flex justify-between gap-2 border-b border-line/70 py-0.5">
            <span className="text-ink">{i.name}</span>
            <span className="tabular-nums">{formatQuantity(i.quantity, i.unit)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-1.5 text-2xs text-muted">
        Receta base: {recipe.servings} porciones. Cantidades ajustadas y redondeadas para comprar.
      </p>
    </details>
  )
}
