import type { MealPlanRow, RecipeRow } from '@/modules/recommendations'

export type MealType = 'desayuno' | 'comida' | 'cena'

export const MEAL_TYPES: MealType[] = ['desayuno', 'comida', 'cena']
export const MEAL_LABELS: Record<MealType, string> = { desayuno: 'Desayuno', comida: 'Comida', cena: 'Cena' }

/** Comida del menú lista para mostrar (receta del catálogo o platillo propio). */
export interface MenuMeal {
  row: MealPlanRow
  name: string
  /** Minutos de preparación; null si la receta no lo indica. */
  minutes: number | null
  recipe: RecipeRow | null
  /** true si vino de la SI Recomendadora (guarda su explicación). */
  fromSI: boolean
}

/** Lo que envía el formulario. */
export type MealChoice =
  | { kind: 'recipe'; recipeId: string; servings: number }
  | { kind: 'custom'; name: string; minutes: number; servings: number }
