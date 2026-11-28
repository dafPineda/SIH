import { ChevronLeft, ChevronRight, Plus, ReceiptText, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { SessionNotice } from '@/components/layout/SessionNotice'
import { AddButton, Button, Card, CardHeader, ConfirmDialog, EmptyState, IconButton, InlineAlert, Spinner } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { getErrorMessage } from '@/services/supabase'
import { BudgetFormModal } from './components/BudgetFormModal'
import { BudgetSummary } from './components/BudgetSummary'
import { ExpenseFormModal, type ExpenseFormTarget } from './components/ExpenseFormModal'
import { ExpenseList } from './components/ExpenseList'
import { addDays, formatWeekRange, parseISODate, startOfIsoWeek, toISODate } from './dates'
import { formatMXN, toCents } from './money'
import { useWeekBudget } from './hooks/useWeekBudget'
import type { Expense } from './types'

/** Módulo 3: presupuesto semanal y gastos. Ruta: /presupuesto */
export function BudgetPage() {
  const auth = useAuth()
  const signedIn = auth.status === 'signed-in'

  // Hoy, fijado al abrir la página.
  const [today] = useState(() => toISODate(new Date()))
  const currentMonday = useMemo(() => toISODate(startOfIsoWeek(parseISODate(today))), [today])
  const [weekStart, setWeekStart] = useState(currentMonday)
  const weekEnd = toISODate(addDays(parseISODate(weekStart), 6))
  const weekLabel = formatWeekRange(parseISODate(weekStart))
  const isCurrentWeek = weekStart === currentMonday
  const moveWeek = (days: number) => setWeekStart((w) => toISODate(addDays(parseISODate(w), days)))

  const { budget, expenses, summary, load, reload, saveBudget, addExpense, editExpense, removeExpense } = useWeekBudget(weekStart, signedIn)

  const [budgetFormOpen, setBudgetFormOpen] = useState(false)
  const [expenseTarget, setExpenseTarget] = useState<ExpenseFormTarget | null>(null)
  const [category, setCategory] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const ready = signedIn && load.status === 'ready'
  /** Fecha por defecto de un gasto nuevo: hoy si cae en la semana visible; si no, el lunes. */
  const defaultDate = today >= weekStart && today <= weekEnd ? today : weekStart
  const openNewExpense = () => setExpenseTarget({ mode: 'create', date: defaultDate })

  function requestDelete(expense: Expense) {
    setExpenseTarget(null)
    setDeleteError(null)
    setPendingDelete(expense)
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await removeExpense(pendingDelete.id)
      setPendingDelete(null)
    } catch (err) {
      setDeleteError(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Wallet aria-hidden />
            Presupuesto
          </>
        }
        title="Presupuesto semanal"
        description="Define cuánto quieres gastar en la semana y lleva el control de tus gastos."
        actions={
          <Button variant="accent" icon={<Plus aria-hidden />} disabled={!ready || !budget} onClick={openNewExpense}>
            Registrar gasto
          </Button>
        }
      />

      {auth.status === 'loading' && <Spinner label="Iniciando sesión…" />}
      {auth.status === 'signed-out' && <SessionNotice auth={auth} feature="el presupuesto" />}

      {signedIn && (
        <div className="space-y-5">
          <Card>
            <CardHeader
              title={weekLabel}
              subtitle={isCurrentWeek ? 'Semana actual' : 'Semana seleccionada'}
              icon={<Wallet />}
              aside={
                <div className="flex items-center gap-1">
                  <IconButton label="Semana anterior" size="sm" onClick={() => moveWeek(-7)}>
                    <ChevronLeft />
                  </IconButton>
                  <Button variant="outline" size="sm" disabled={isCurrentWeek} onClick={() => setWeekStart(currentMonday)}>
                    Hoy
                  </Button>
                  <IconButton label="Semana siguiente" size="sm" onClick={() => moveWeek(7)}>
                    <ChevronRight />
                  </IconButton>
                </div>
              }
              className="flex-wrap"
            />

            {load.status === 'loading' && <Spinner label="Cargando presupuesto…" />}
            {load.status === 'error' && (
              <InlineAlert
                tone="error"
                title="No se pudo cargar el presupuesto"
                action={
                  <Button variant="outline" size="sm" onClick={reload}>
                    Reintentar
                  </Button>
                }
              >
                {load.message}
              </InlineAlert>
            )}
            {ready &&
              (summary ? (
                <BudgetSummary summary={summary} onEdit={() => setBudgetFormOpen(true)} />
              ) : (
                <EmptyState
                  icon={<Wallet />}
                  title="Sin presupuesto para esta semana"
                  description="Define un monto semanal en pesos para empezar a registrar tus gastos."
                  action={
                    <Button variant="secondary" size="sm" onClick={() => setBudgetFormOpen(true)}>
                      Definir presupuesto
                    </Button>
                  }
                />
              ))}
          </Card>

          {ready && budget && (
            <Card>
              <CardHeader
                title="Gastos de la semana"
                subtitle={summary ? `${expenses.length} ${expenses.length === 1 ? 'gasto' : 'gastos'} · ${formatMXN(summary.spentCents)}` : undefined}
                icon={<ReceiptText />}
                iconTone="coral"
              />
              <ExpenseList
                expenses={expenses}
                category={category}
                onCategoryChange={setCategory}
                onEdit={(expense) => setExpenseTarget({ mode: 'edit', expense })}
                onDelete={requestDelete}
              />
              <AddButton className="mt-4" onClick={openNewExpense}>
                Registrar gasto
              </AddButton>
            </Card>
          )}
        </div>
      )}

      <BudgetFormModal
        open={budgetFormOpen}
        currentCents={budget ? toCents(budget.weekly_amount) : null}
        weekLabel={weekLabel}
        onClose={() => setBudgetFormOpen(false)}
        onSubmit={saveBudget}
      />

      <ExpenseFormModal
        target={expenseTarget}
        weekStart={weekStart}
        weekEnd={weekEnd}
        onClose={() => setExpenseTarget(null)}
        onSubmit={(input, target) => (target.mode === 'edit' ? editExpense(target.expense.id, input) : addExpense(input))}
        onRequestDelete={requestDelete}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Eliminar gasto"
        message={pendingDelete ? `«${pendingDelete.title}» (${formatMXN(toCents(pendingDelete.amount))}) se eliminará y el monto volverá a tu saldo disponible.` : ''}
        pending={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )
}
