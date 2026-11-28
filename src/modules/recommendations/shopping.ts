import type { Ingredient, PlannedMeal, RecipeInfo } from './engine'

/*
 * Lista de compras generada a partir del plan aceptado. No se guarda: se
 * recalcula cada vez. Las cantidades se escalan según las personas de cada
 * comida (servings del plan / porciones de la receta).
 */

export interface ShoppingItem {
  name: string
  unit: string | null
  /** null si la receta no indica cantidad. */
  quantity: number | null
  recipes: string[]
}

const COUNTABLE = new Set(['pza', 'lata', 'manojo', 'cda', 'taza'])

/** Redondeo práctico para comprar: piezas hacia arriba, gramos/ml a múltiplos de 10. */
export function roundForShopping(quantity: number, unit: string | null): number {
  if (unit && COUNTABLE.has(unit)) return Math.ceil(quantity * 2) / 2 // medias piezas (½ cebolla)
  if (unit === 'g' || unit === 'ml') return Math.ceil(quantity / 10) * 10
  return Math.ceil(quantity * 10) / 10 // kg, l y otras
}

export function formatQuantity(quantity: number | null, unit: string | null): string {
  if (quantity === null) return ''
  const n = quantity.toLocaleString('es-MX', { maximumFractionDigits: 2 })
  return unit ? `${n} ${unit}` : n
}

/** Ingredientes de una receta escalados a N personas. */
export function scaleIngredients(recipe: RecipeInfo, people: number): Ingredient[] {
  const factor = people / recipe.servings
  return recipe.ingredients.map((i) => ({ ...i, quantity: i.quantity === null ? null : roundForShopping(i.quantity * factor, i.unit) }))
}

export function buildShoppingList(planned: PlannedMeal[], recipesById: Map<string, RecipeInfo>): { items: ShoppingItem[]; totalCents: number } {
  const map = new Map<string, ShoppingItem & { raw: number | null }>()
  let totalCents = 0
  for (const meal of planned) {
    totalCents += meal.costCents
    // Los platillos propios no tienen ingredientes registrados.
    const recipe = meal.recipeId ? recipesById.get(meal.recipeId) : undefined
    if (!recipe) continue
    const factor = meal.servings / recipe.servings
    for (const ing of recipe.ingredients) {
      const key = `${ing.name.toLowerCase()}|${ing.unit ?? ''}`
      const entry = map.get(key) ?? { name: ing.name, unit: ing.unit, quantity: null, raw: null, recipes: [] }
      if (ing.quantity !== null) entry.raw = (entry.raw ?? 0) + ing.quantity * factor
      if (!entry.recipes.includes(recipe.name)) entry.recipes.push(recipe.name)
      map.set(key, entry)
    }
  }
  const items = [...map.values()]
    .map(({ raw, ...item }) => ({ ...item, quantity: raw === null ? null : roundForShopping(raw, item.unit) }))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
  return { items, totalCents }
}

/** Texto plano para copiar al portapapeles. */
export function shoppingListToText(items: ShoppingItem[], totalLabel: string): string {
  return ['Lista de compras', ...items.map((i) => `- ${i.name}${i.quantity !== null ? `: ${formatQuantity(i.quantity, i.unit)}` : ''}`), '', totalLabel].join('\n')
}
