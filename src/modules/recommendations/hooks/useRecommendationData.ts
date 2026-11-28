import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage, ServiceError } from '@/services/supabase'
import { addDaysISO } from '../dates'
import {
  deleteMealPlan,
  getWeekBudget,
  listActiveReminders,
  listEventsBetween,
  listMealPlans,
  listPendingTasksBetween,
  listRecipes,
  saveMealPlans,
  type MealPlanRow,
  type NewMealPlan,
  type RecipeRow,
} from '../services'

export interface RecommendationData {
  recipes: RecipeRow[]
  budget: { weeklyAmount: number; spent: number } | null
  events: Awaited<ReturnType<typeof listEventsBetween>>
  reminders: Awaited<ReturnType<typeof listActiveReminders>>
  tasks: Awaited<ReturnType<typeof listPendingTasksBetween>>
  plans: MealPlanRow[]
}

type LoadState = { status: 'loading' } | { status: 'ready' } | { status: 'error'; message: string; missingTable: boolean }

/**
 * Datos que usa la SI: recetas, presupuesto, calendario, tareas y plan.
 * Se vuelven a consultar al abrir la página, al regresar a la pestaña
 * (los datos pudieron cambiar en otro módulo) y con `reload()`.
 */
export function useRecommendationData(weekStart: string, enabled: boolean) {
  const weekEnd = addDaysISO(weekStart, 6)
  const [data, setData] = useState<RecommendationData | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = `${weekStart}|${reloadKey}`
  const [result, setResult] = useState<{ key: string; error: string | null; missingTable: boolean } | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    Promise.all([
      listRecipes(),
      getWeekBudget(weekStart),
      listEventsBetween(weekStart, weekEnd),
      listActiveReminders(),
      listPendingTasksBetween(weekStart, weekEnd),
      listMealPlans(weekStart, weekEnd),
    ])
      .then(([recipes, budget, events, reminders, tasks, plans]) => {
        if (cancelled) return
        setData({ recipes, budget, events, reminders, tasks, plans })
        setResult({ key: requestKey, error: null, missingTable: false })
      })
      .catch((err) => {
        if (cancelled) return
        // PGRST205 / 42P01: la tabla meal_plans aún no se creó en Supabase.
        const missingTable = err instanceof ServiceError && (err.code === 'PGRST205' || err.code === '42P01')
        setResult({ key: requestKey, error: getErrorMessage(err), missingTable })
      })
      .finally(() => !cancelled && setRefreshing(false))
    return () => {
      cancelled = true
    }
  }, [weekStart, weekEnd, requestKey, enabled])

  // Al volver a la pestaña, refresca en segundo plano (sin ocultar la página).
  useEffect(() => {
    if (!enabled) return
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        setRefreshing(true)
        setReloadKey((k) => k + 1)
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [enabled])

  // Mientras se refresca se siguen mostrando los datos anteriores.
  const load: LoadState =
    result?.key === requestKey
      ? result.error
        ? { status: 'error', message: result.error, missingTable: result.missingTable }
        : { status: 'ready' }
      : data && refreshing
        ? { status: 'ready' }
        : { status: 'loading' }

  const reload = useCallback(() => {
    setRefreshing(true)
    setReloadKey((k) => k + 1)
  }, [])

  const accept = useCallback(async (entries: NewMealPlan[]) => {
    const saved = await saveMealPlans(entries)
    setData((prev) =>
      prev && {
        ...prev,
        plans: [...prev.plans.filter((p) => !saved.some((s) => s.plan_date === p.plan_date && s.meal_type === p.meal_type)), ...saved],
      },
    )
  }, [])

  const remove = useCallback(async (id: string) => {
    await deleteMealPlan(id)
    setData((prev) => prev && { ...prev, plans: prev.plans.filter((p) => p.id !== id) })
  }, [])

  return { data, load, refreshing: refreshing && result?.key !== requestKey, reload, accept, remove }
}
