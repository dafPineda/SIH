import { getCurrentUserId, ServiceError, supabase, unwrap } from '@/services/supabase'
import type { Tables, TablesInsert } from '@/types/database'

/*
 * Lecturas para la SI Recomendadora. Consulta directamente las tablas de los
 * otros módulos (solo lectura) para no depender de su código interno.
 * RLS limita todo a los datos del usuario; `recipes` es de lectura pública.
 */

export type MealPlanRow = Tables<'meal_plans'>
export type RecipeRow = Tables<'recipes'>

export async function listRecipes(): Promise<RecipeRow[]> {
  return unwrap(await supabase.from('recipes').select('*').order('name'))
}

/** Presupuesto de la semana y total gastado (en pesos), o null si no hay presupuesto. */
export async function getWeekBudget(weekStart: string): Promise<{ weeklyAmount: number; spent: number } | null> {
  const { data: budget, error } = await supabase.from('budgets').select('id, weekly_amount').eq('week_start', weekStart).maybeSingle()
  if (error) throw ServiceError.fromPostgrest(error)
  if (!budget) return null
  const expenses = unwrap(await supabase.from('expenses').select('amount').eq('budget_id', budget.id))
  // Suma en centavos para evitar errores de punto flotante.
  const spentCents = expenses.reduce((s, e) => s + Math.round(e.amount * 100), 0)
  return { weeklyAmount: budget.weekly_amount, spent: spentCents / 100 }
}

export async function listEventsBetween(from: string, to: string) {
  return unwrap(
    await supabase.from('events').select('title, event_date, start_time, end_time').gte('event_date', from).lte('event_date', to),
  )
}

export async function listActiveReminders() {
  return unwrap(await supabase.from('reminders').select('title, repeat_days').eq('is_active', true))
}

export async function listPendingTasksBetween(from: string, to: string) {
  return unwrap(
    await supabase.from('tasks').select('title, due_date').eq('is_completed', false).gte('due_date', from).lte('due_date', to),
  )
}

export async function listMealPlans(from: string, to: string): Promise<MealPlanRow[]> {
  return unwrap(await supabase.from('meal_plans').select('*').gte('plan_date', from).lte('plan_date', to).order('plan_date'))
}

export type NewMealPlan = Omit<TablesInsert<'meal_plans'>, 'user_id' | 'id' | 'created_at'>

/** Guarda comidas en el plan. Si ya había algo en ese día y comida, lo reemplaza. */
export async function saveMealPlans(entries: NewMealPlan[]): Promise<MealPlanRow[]> {
  const user_id = await getCurrentUserId()
  return unwrap(
    await supabase
      .from('meal_plans')
      .upsert(entries.map((e) => ({ ...e, user_id })), { onConflict: 'user_id,plan_date,meal_type' })
      .select(),
  )
}

export async function deleteMealPlan(id: string): Promise<void> {
  const deleted = unwrap(await supabase.from('meal_plans').delete().eq('id', id).select('id'))
  if (deleted.length === 0) throw new ServiceError('No se encontró la comida en el plan. Puede que ya se haya quitado.')
}
