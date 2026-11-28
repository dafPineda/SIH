import { getCurrentUserId, ServiceError, supabase, unwrap } from '@/services/supabase'
import type { Budget, Expense, ExpenseInput } from './types'

/*
 * Acceso a datos del módulo de presupuesto. Los componentes NO llaman a
 * Supabase directamente: usan estas funciones a través de useWeekBudget.
 *
 * RLS: cada usuario solo ve sus presupuestos y gastos, y un gasto solo puede
 * colgarse de un presupuesto propio.
 */

/** Presupuesto de la semana (lunes "YYYY-MM-DD") o null si aún no existe. */
export async function getBudgetForWeek(weekStart: string): Promise<Budget | null> {
  const { data, error } = await supabase.from('budgets').select('*').eq('week_start', weekStart).maybeSingle()
  if (error) throw ServiceError.fromPostgrest(error)
  return data
}

export async function createBudget(weekStart: string, weeklyAmount: number): Promise<Budget> {
  const user_id = await getCurrentUserId()
  return unwrap(await supabase.from('budgets').insert({ user_id, week_start: weekStart, weekly_amount: weeklyAmount }).select().single())
}

export async function updateBudgetAmount(id: string, weeklyAmount: number): Promise<Budget> {
  return unwrap(await supabase.from('budgets').update({ weekly_amount: weeklyAmount }).eq('id', id).select().single())
}

/** Gastos de un presupuesto, del más reciente al más antiguo. */
export async function listExpenses(budgetId: string): Promise<Expense[]> {
  return unwrap(
    await supabase
      .from('expenses')
      .select('*')
      .eq('budget_id', budgetId)
      .order('expense_date', { ascending: false })
      .order('created_at', { ascending: false }),
  )
}

export async function createExpense(budgetId: string, input: ExpenseInput): Promise<Expense> {
  const user_id = await getCurrentUserId()
  return unwrap(await supabase.from('expenses').insert({ ...input, budget_id: budgetId, user_id }).select().single())
}

export async function updateExpense(id: string, input: ExpenseInput): Promise<Expense> {
  return unwrap(await supabase.from('expenses').update(input).eq('id', id).select().single())
}

export async function deleteExpense(id: string): Promise<void> {
  const deleted = unwrap(await supabase.from('expenses').delete().eq('id', id).select('id'))
  if (deleted.length === 0) throw new ServiceError('No se encontró el gasto. Puede que ya haya sido eliminado.')
}
