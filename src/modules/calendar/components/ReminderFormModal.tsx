import { useId, useState, type FormEvent } from 'react'
import { Button, Field, InlineAlert, Modal, Switch, Textarea, TextInput } from '@/components/ui'
import { getErrorMessage } from '@/services/supabase'
import type { IsoWeekday } from '@/types/database'
import { toInputTime } from '../dates'
import type { Reminder, ReminderInput } from '../types'
import { WeekdayPicker } from './WeekdayPicker'

export type ReminderFormTarget = { mode: 'create' } | { mode: 'edit'; reminder: Reminder }

export interface ReminderFormModalProps {
  target: ReminderFormTarget | null
  onClose: () => void
  onSubmit: (input: ReminderInput, target: ReminderFormTarget) => Promise<unknown>
}

/** Crear o editar un recordatorio recurrente (se guarda como regla: hora + días). */
export function ReminderFormModal({ target, onClose, onSubmit }: ReminderFormModalProps) {
  const editing = target?.mode === 'edit'
  return (
    <Modal
      open={target !== null}
      onClose={onClose}
      title={editing ? 'Editar recordatorio' : 'Nuevo recordatorio'}
      description="Se repite cada semana en los días que elijas."
    >
      {target && <ReminderForm target={target} onClose={onClose} onSubmit={onSubmit} />}
    </Modal>
  )
}

type Errors = Partial<Record<'title' | 'reminder_time' | 'repeat_days', string>>

function ReminderForm({ target, onClose, onSubmit }: ReminderFormModalProps & { target: ReminderFormTarget }) {
  const ids = useId()
  const initial = target.mode === 'edit' ? target.reminder : null

  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [time, setTime] = useState(toInputTime(initial?.reminder_time ?? null))
  const [days, setDays] = useState<IsoWeekday[]>((initial?.repeat_days ?? []) as IsoWeekday[])
  const [active, setActive] = useState(initial?.is_active ?? true)

  const [errors, setErrors] = useState<Errors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function validate(): Errors {
    const next: Errors = {}
    if (!title.trim()) next.title = 'Escribe un título.'
    else if (title.trim().length > 200) next.title = 'Máximo 200 caracteres.'
    if (!time) next.reminder_time = 'Elige una hora.'
    if (days.length === 0) next.repeat_days = 'Elige al menos un día.'
    return next
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSaving(true)
    setSubmitError(null)
    try {
      await onSubmit(
        { title: title.trim(), description: description.trim() || null, reminder_time: time, repeat_days: days, is_active: active },
        target,
      )
      onClose()
    } catch (err) {
      setSubmitError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <Field label="Título" htmlFor={`${ids}-title`} error={errors.title}>
        <TextInput
          id={`${ids}-title`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          placeholder="Ej. Recoger a los niños"
          aria-invalid={!!errors.title}
          autoFocus
        />
      </Field>

      <Field label="Descripción" htmlFor={`${ids}-description`} optional>
        <Textarea id={`${ids}-description`} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>

      <Field label="Hora" htmlFor={`${ids}-time`} error={errors.reminder_time} className="sm:max-w-48">
        <TextInput id={`${ids}-time`} type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-invalid={!!errors.reminder_time} />
      </Field>

      <Field label="Repetir los días" htmlFor={`${ids}-days`} error={errors.repeat_days}>
        <WeekdayPicker id={`${ids}-days`} value={days} onChange={setDays} invalid={!!errors.repeat_days} />
      </Field>

      <div className="flex items-center justify-between gap-4 rounded-item border border-line px-3 py-2.5">
        <div>
          <p className="text-sm font-semibold">Recordatorio activo</p>
          <p className="text-xs text-muted">Si lo desactivas, se conserva pero no aparece en el calendario.</p>
        </div>
        <Switch checked={active} onCheckedChange={setActive} label="Recordatorio activo" />
      </div>

      {submitError && <InlineAlert tone="error">{submitError}</InlineAlert>}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Guardando…' : target.mode === 'edit' ? 'Guardar cambios' : 'Crear recordatorio'}
        </Button>
      </div>
    </form>
  )
}
