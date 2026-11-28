import { useEffect, useState } from 'react'
import { getBudgetForWeek, listExpenses, summarize, type BudgetSummary } from '@/modules/budget'
import { listEventsBetween, listReminders, type CalendarEvent, type Reminder } from '@/modules/calendar'
import { listMealPlans, listRecipes } from '@/modules/recommendations'
import { listShoppingItems, type ShoppingListItem } from '@/modules/shopping'
import { listTasks, type Task } from '@/modules/tasks'
import { getErrorMessage, ServiceError } from '@/services/supabase'

export type Section<T> = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: T }

export interface TodayMeal {
  mealType: string
  recipeName: string
}

export interface DashboardDates {
  today: string
  /** today + 6 días */
  weekAhead: string
  /** Lunes de la semana actual */
  weekStart: string
}

/**
 * Carga una sección del dashboard de forma independiente: si una falla
 * (p. ej. falta una tabla), las demás se siguen mostrando.
 * El resultado lleva la clave de recarga; si no coincide, la sección está "cargando".
 */
function useSection<T>(loader: (dates: DashboardDates) => Promise<T>, dates: DashboardDates, enabled: boolean, reloadKey: number): Section<T> {
  const [result, setResult] = useState<{ key: number; data?: T; error?: string } | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    loader(dates)
      .then((data) => !cancelled && setResult({ key: reloadKey, data }))
      .catch((err) => !cancelled && setResult({ key: reloadKey, error: getErrorMessage(err) }))
    return () => {
      cancelled = true
    }
  }, [loader, dates, enabled, reloadKey])

  // Durante una recarga se mantiene el dato anterior (sin parpadeo).
  if (result && result.data !== undefined && (result.key === reloadKey || result.key === reloadKey - 1)) return { status: 'ready', data: result.data }
  if (result?.key === reloadKey && result.error !== undefined) return { status: 'error', message: result.error }
  return { status: 'loading' }
}

// ---- Cargadores (reutilizan los servicios de cada módulo) ------------------

const loadEvents = ({ today, weekAhead }: DashboardDates): Promise<CalendarEvent[]> => listEventsBetween(today, weekAhead)

const loadReminders = (): Promise<Reminder[]> => listReminders()

const loadTasks = (): Promise<Task[]> => listTasks()

async function loadBudget({ weekStart }: DashboardDates): Promise<BudgetSummary | null> {
  const budget = await getBudgetForWeek(weekStart)
  if (!budget) return null
  return summarize(budget.weekly_amount, await listExpenses(budget.id))
}

async function loadTodayMeals({ today }: DashboardDates): Promise<TodayMeal[] | 'unavailable'> {
  try {
    const [plans, recipes] = await Promise.all([listMealPlans(today, today), listRecipes()])
    const names = new Map(recipes.map((r) => [r.id, r.name]))
    return plans.map((p) => ({ mealType: p.meal_type, recipeName: p.custom_name ?? (p.recipe_id ? names.get(p.recipe_id) : undefined) ?? 'Comida' }))
  } catch (err) {
    // Si aún no se creó la tabla meal_plans, la tarjeta de SI sigue funcionando como acceso.
    if (err instanceof ServiceError && (err.code === 'PGRST205' || err.code === '42P01')) return 'unavailable'
    throw err
  }
}

/** Artículos pendientes de la lista de compras ('unavailable' si aún no existe la tabla). */
async function loadShopping(): Promise<ShoppingListItem[] | 'unavailable'> {
  try {
    return (await listShoppingItems()).filter((i) => !i.is_purchased)
  } catch (err) {
    if (err instanceof ServiceError && (err.code === 'PGRST205' || err.code === '42P01')) return 'unavailable'
    throw err
  }
}

/**
 * Datos del Dashboard. Se recargan al abrir la página, al volver a la pestaña
 * (los datos pudieron cambiar en otro módulo) y con `reload()`.
 */
export function useDashboardData(dates: DashboardDates, enabled: boolean) {
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!enabled) return
    const onVisible = () => document.visibilityState === 'visible' && setReloadKey((k) => k + 1)
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [enabled])

  return {
    events: useSection(loadEvents, dates, enabled, reloadKey),
    reminders: useSection(loadReminders, dates, enabled, reloadKey),
    tasks: useSection(loadTasks, dates, enabled, reloadKey),
    budget: useSection(loadBudget, dates, enabled, reloadKey),
    meals: useSection(loadTodayMeals, dates, enabled, reloadKey),
    shopping: useSection(loadShopping, dates, enabled, reloadKey),
    reload: () => setReloadKey((k) => k + 1),
  }
}
