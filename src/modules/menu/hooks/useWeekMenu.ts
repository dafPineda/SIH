import { useCallback, useEffect, useMemo, useState } from 'react'
import { deleteMealPlan, listMealPlans, listRecipes, saveMealPlans, type MealPlanRow, type RecipeRow } from '@/modules/recommendations'
import { getErrorMessage, ServiceError } from '@/services/supabase'
import type { MealChoice, MealType, MenuMeal } from '../types'
import { addDaysISO } from '../utils'

type LoadState = { status: 'loading' } | { status: 'ready' } | { status: 'error'; message: string; missingColumns: boolean }

/** Costo estimado (en pesos) de una receta para N personas; 0 si la receta no tiene costo. */
function estimateCost(recipe: RecipeRow, servings: number): number {
  if (recipe.estimated_cost === null || !recipe.servings) return 0
  return Math.ceil((recipe.estimated_cost * 100 * servings) / recipe.servings) / 100
}

/**
 * Menú de la semana que empieza en `weekStart`. Usa la misma tabla que la
 * SI Recomendadora (meal_plans), así lo aceptado en la SI aparece aquí y viceversa.
 */
export function useWeekMenu(weekStart: string, enabled: boolean) {
  const weekEnd = addDaysISO(weekStart, 6)
  const [plans, setPlans] = useState<MealPlanRow[]>([])
  const [recipes, setRecipes] = useState<RecipeRow[]>([])
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = `${weekStart}|${reloadKey}`
  const [result, setResult] = useState<{ key: string; error: string | null; missingColumns: boolean } | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    Promise.all([listMealPlans(weekStart, weekEnd), listRecipes()])
      .then(([rows, recipeRows]) => {
        if (cancelled) return
        setPlans(rows)
        setRecipes(recipeRows)
        setResult({ key: requestKey, error: null, missingColumns: false })
      })
      .catch((err) => {
        if (cancelled) return
        // Falta meal_plans o falta la migración de platillos propios.
        const missingColumns = err instanceof ServiceError && ['PGRST205', '42P01', '42703', 'PGRST204'].includes(err.code ?? '')
        setResult({ key: requestKey, error: getErrorMessage(err), missingColumns })
      })
    return () => {
      cancelled = true
    }
  }, [weekStart, weekEnd, requestKey, enabled])

  const load: LoadState =
    result?.key !== requestKey
      ? { status: 'loading' }
      : result.error
        ? { status: 'error', message: result.error, missingColumns: result.missingColumns }
        : { status: 'ready' }

  const recipesById = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes])

  /** Comidas indexadas por "fecha|tipo". */
  const meals = useMemo(() => {
    const map = new Map<string, MenuMeal>()
    for (const row of plans) {
      const recipe = row.recipe_id ? (recipesById.get(row.recipe_id) ?? null) : null
      map.set(`${row.plan_date}|${row.meal_type}`, {
        row,
        recipe,
        name: row.custom_name ?? recipe?.name ?? 'Receta no disponible',
        minutes: row.prep_minutes ?? recipe?.preparation_time ?? null,
        fromSI: !row.custom_name && !!row.reason,
      })
    }
    return map
  }, [plans, recipesById])

  /** Guarda (o reemplaza) la comida de un día y tipo. */
  const save = useCallback(
    async (date: string, mealType: MealType, choice: MealChoice) => {
      const base = { plan_date: date, meal_type: mealType, servings: choice.servings, reason: null }
      const entry =
        choice.kind === 'recipe'
          ? { ...base, recipe_id: choice.recipeId, custom_name: null, prep_minutes: null, estimated_cost: estimateCost(recipesById.get(choice.recipeId)!, choice.servings) }
          : { ...base, recipe_id: null, custom_name: choice.name, prep_minutes: choice.minutes, estimated_cost: 0 }
      const [saved] = await saveMealPlans([entry])
      setPlans((prev) => [...prev.filter((p) => !(p.plan_date === date && p.meal_type === mealType)), saved])
    },
    [recipesById],
  )

  const remove = useCallback(async (id: string) => {
    await deleteMealPlan(id)
    setPlans((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  return { meals, recipes, recipesById, load, reload, save, remove }
}
