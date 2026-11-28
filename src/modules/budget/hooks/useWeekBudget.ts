import { useCallback, useEffect, useMemo, useState } from 'react'
import { getErrorMessage } from '@/services/supabase'
import { summarize } from '../money'
import { createBudget, createExpense, deleteExpense, getBudgetForWeek, listExpenses, updateBudgetAmount, updateExpense } from '../services'
import type { Budget, Expense, ExpenseInput } from '../types'

type LoadState = { status: 'loading' } | { status: 'ready' } | { status: 'error'; message: string }

function sortExpenses(expenses: Expense[]): Expense[] {
  return [...expenses].sort((a, b) => b.expense_date.localeCompare(a.expense_date) || b.created_at.localeCompare(a.created_at))
}

/**
 * Presupuesto y gastos de la semana que empieza en `weekStart` ("YYYY-MM-DD").
 * El resumen (gastado, disponible, %) se recalcula con cada cambio local.
 */
export function useWeekBudget(weekStart: string, enabled: boolean) {
  const [budget, setBudget] = useState<Budget | null>(null)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = `${weekStart}|${reloadKey}`
  const [result, setResult] = useState<{ key: string; error: string | null } | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false // ignora la respuesta si el usuario ya cambió de semana
    ;(async () => {
      const found = await getBudgetForWeek(weekStart)
      const rows = found ? await listExpenses(found.id) : []
      return { found, rows }
    })()
      .then(({ found, rows }) => {
        if (cancelled) return
        setBudget(found)
        setExpenses(rows)
        setResult({ key: requestKey, error: null })
      })
      .catch((err) => !cancelled && setResult({ key: requestKey, error: getErrorMessage(err) }))
    return () => {
      cancelled = true
    }
  }, [weekStart, requestKey, enabled])

  const load: LoadState =
    result?.key !== requestKey ? { status: 'loading' } : result.error ? { status: 'error', message: result.error } : { status: 'ready' }

  const summary = useMemo(() => (budget ? summarize(budget.weekly_amount, expenses) : null), [budget, expenses])

  /** Crea el presupuesto de la semana o actualiza su monto. */
  const saveBudget = useCallback(
    async (weeklyAmount: number) => {
      const saved = budget ? await updateBudgetAmount(budget.id, weeklyAmount) : await createBudget(weekStart, weeklyAmount)
      setBudget(saved)
      return saved
    },
    [budget, weekStart],
  )

  const addExpense = useCallback(
    async (input: ExpenseInput) => {
      if (!budget) throw new Error('Primero define el presupuesto de la semana.')
      const created = await createExpense(budget.id, input)
      setExpenses((prev) => sortExpenses([...prev, created]))
      return created
    },
    [budget],
  )

  const editExpense = useCallback(async (id: string, input: ExpenseInput) => {
    const updated = await updateExpense(id, input)
    setExpenses((prev) => sortExpenses(prev.map((e) => (e.id === id ? updated : e))))
    return updated
  }, [])

  const removeExpense = useCallback(async (id: string) => {
    await deleteExpense(id)
    setExpenses((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  return { budget, expenses, summary, load, reload, saveBudget, addExpense, editExpense, removeExpense }
}
