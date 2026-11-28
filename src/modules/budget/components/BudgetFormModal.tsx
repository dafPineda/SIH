import { useId, useState, type FormEvent } from 'react'
import { Button, Field, InlineAlert, Modal } from '@/components/ui'
import { getErrorMessage } from '@/services/supabase'
import { centsToInput, fromCents, parseMXN } from '../money'
import { MoneyInput } from './MoneyInput'

export interface BudgetFormModalProps {
  open: boolean
  /** Monto actual en centavos (null si aún no hay presupuesto). */
  currentCents: number | null
  weekLabel: string
  onClose: () => void
  onSubmit: (weeklyAmount: number) => Promise<unknown>
}

/** Definir o cambiar el presupuesto de la semana. */
export function BudgetFormModal({ open, currentCents, weekLabel, onClose, onSubmit }: BudgetFormModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={currentCents === null ? 'Definir presupuesto' : 'Editar presupuesto'}
      description={`Semana del ${weekLabel}`}
      className="max-w-md"
    >
      {open && <BudgetForm currentCents={currentCents} onClose={onClose} onSubmit={onSubmit} />}
    </Modal>
  )
}

function BudgetForm({ currentCents, onClose, onSubmit }: Pick<BudgetFormModalProps, 'currentCents' | 'onClose' | 'onSubmit'>) {
  const id = useId()
  const [amount, setAmount] = useState(currentCents === null ? '' : centsToInput(currentCents))
  const [error, setError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const cents = parseMXN(amount)
    const problem = cents === null ? 'Escribe un monto válido, por ejemplo 1500 o 1,500.50.' : cents === 0 ? 'El presupuesto debe ser mayor a $0.' : null
    setError(problem)
    if (problem || cents === null) return

    setSaving(true)
    setSubmitError(null)
    try {
      await onSubmit(fromCents(cents))
      onClose()
    } catch (err) {
      setSubmitError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <Field label="Presupuesto semanal" htmlFor={id} error={error ?? undefined} hint="Monto en pesos mexicanos.">
        <MoneyInput id={id} value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={!!error} autoFocus />
      </Field>
      {submitError && <InlineAlert tone="error">{submitError}</InlineAlert>}
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar presupuesto'}
        </Button>
      </div>
    </form>
  )
}
