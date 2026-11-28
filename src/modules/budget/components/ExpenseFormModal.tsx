import { Trash2 } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { Button, Field, InlineAlert, Modal, Select, TextInput } from '@/components/ui'
import { getErrorMessage } from '@/services/supabase'
import { DEFAULT_EXPENSE_CATEGORY, EXPENSE_CATEGORIES, getExpenseCategory } from '../constants'
import { formatDayLabel } from '../dates'
import { centsToInput, fromCents, parseMXN, toCents } from '../money'
import type { Expense, ExpenseInput } from '../types'
import { MoneyInput } from './MoneyInput'

export type ExpenseFormTarget = { mode: 'create'; date: string } | { mode: 'edit'; expense: Expense }

export interface ExpenseFormModalProps {
  target: ExpenseFormTarget | null
  /** Rango permitido para la fecha: la semana del presupuesto. */
  weekStart: string
  weekEnd: string
  onClose: () => void
  onSubmit: (input: ExpenseInput, target: ExpenseFormTarget) => Promise<unknown>
  onRequestDelete: (expense: Expense) => void
}

/** Registrar o editar un gasto. */
export function ExpenseFormModal(props: ExpenseFormModalProps) {
  const editing = props.target?.mode === 'edit'
  return (
    <Modal
      open={props.target !== null}
      onClose={props.onClose}
      title={editing ? 'Editar gasto' : 'Registrar gasto'}
      description={editing ? 'Actualiza los datos del gasto.' : 'Se descuenta del presupuesto de esta semana.'}
    >
      {props.target && <ExpenseForm {...props} target={props.target} />}
    </Modal>
  )
}

type Errors = Partial<Record<'title' | 'amount' | 'expense_date', string>>

function ExpenseForm({ target, weekStart, weekEnd, onClose, onSubmit, onRequestDelete }: ExpenseFormModalProps & { target: ExpenseFormTarget }) {
  const ids = useId()
  const initial = target.mode === 'edit' ? target.expense : null

  const [title, setTitle] = useState(initial?.title ?? '')
  const [amount, setAmount] = useState(initial ? centsToInput(toCents(initial.amount)) : '')
  const [category, setCategory] = useState(initial?.category ?? DEFAULT_EXPENSE_CATEGORY)
  const [date, setDate] = useState(initial?.expense_date ?? (target.mode === 'create' ? target.date : weekStart))
  const unknownCategory = !EXPENSE_CATEGORIES.some((c) => c.value === category)

  const [errors, setErrors] = useState<Errors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const cents = parseMXN(amount)
    const next: Errors = {}
    if (!title.trim()) next.title = 'Escribe en qué gastaste.'
    else if (title.trim().length > 200) next.title = 'Máximo 200 caracteres.'
    if (cents === null) next.amount = 'Escribe un monto válido, por ejemplo 250 o 1,250.50.'
    else if (cents === 0) next.amount = 'El monto debe ser mayor a $0.'
    if (!date) next.expense_date = 'Elige una fecha.'
    else if (date < weekStart || date > weekEnd) next.expense_date = `Debe estar entre el ${formatDayLabel(weekStart)} y el ${formatDayLabel(weekEnd)}.`
    setErrors(next)
    if (Object.keys(next).length > 0 || cents === null) return

    setSaving(true)
    setSubmitError(null)
    try {
      await onSubmit({ title: title.trim(), amount: fromCents(cents), category, expense_date: date }, target)
      onClose()
    } catch (err) {
      setSubmitError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <Field label="Nombre" htmlFor={`${ids}-title`} error={errors.title}>
        <TextInput
          id={`${ids}-title`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          placeholder="Ej. Despensa en el súper"
          aria-invalid={!!errors.title}
          autoFocus
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Monto" htmlFor={`${ids}-amount`} error={errors.amount}>
          <MoneyInput id={`${ids}-amount`} value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={!!errors.amount} />
        </Field>
        <Field label="Fecha" htmlFor={`${ids}-date`} error={errors.expense_date}>
          <TextInput
            id={`${ids}-date`}
            type="date"
            min={weekStart}
            max={weekEnd}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-invalid={!!errors.expense_date}
          />
        </Field>
      </div>

      <Field label="Categoría" htmlFor={`${ids}-category`}>
        <Select id={`${ids}-category`} value={category} onChange={(e) => setCategory(e.target.value)}>
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
          {unknownCategory && <option value={category}>{getExpenseCategory(category).label}</option>}
        </Select>
      </Field>

      {submitError && <InlineAlert tone="error">{submitError}</InlineAlert>}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center">
        {target.mode === 'edit' && (
          <Button
            variant="ghost"
            icon={<Trash2 aria-hidden />}
            onClick={() => onRequestDelete(target.expense)}
            disabled={saving}
            className="text-coral-ink hover:bg-coral-soft hover:text-coral-ink sm:mr-auto"
          >
            Eliminar
          </Button>
        )}
        <div className="flex flex-col-reverse gap-2 sm:ml-auto sm:flex-row">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Guardando…' : target.mode === 'edit' ? 'Guardar cambios' : 'Registrar gasto'}
          </Button>
        </div>
      </div>
    </form>
  )
}
