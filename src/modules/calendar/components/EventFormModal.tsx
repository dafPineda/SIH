import { Trash2 } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { Button, Field, InlineAlert, Modal, Select, Textarea, TextInput } from '@/components/ui'
import { getErrorMessage } from '@/services/supabase'
import { DEFAULT_CATEGORY, EVENT_CATEGORIES, getCategory } from '../constants'
import { compareTimes, toInputTime } from '../dates'
import type { CalendarEvent, EventInput } from '../types'

export type EventFormTarget = { mode: 'create'; date: string } | { mode: 'edit'; event: CalendarEvent }

export interface EventFormModalProps {
  target: EventFormTarget | null
  onClose: () => void
  onSubmit: (input: EventInput, target: EventFormTarget) => Promise<unknown>
  onRequestDelete: (event: CalendarEvent) => void
}

/** Crear o editar un evento. */
export function EventFormModal({ target, onClose, onSubmit, onRequestDelete }: EventFormModalProps) {
  const editing = target?.mode === 'edit'
  return (
    <Modal
      open={target !== null}
      onClose={onClose}
      title={editing ? 'Editar evento' : 'Nuevo evento'}
      description={editing ? 'Actualiza los datos del evento.' : 'Agrega un evento o una cita a tu calendario.'}
    >
      {target && <EventForm target={target} onClose={onClose} onSubmit={onSubmit} onRequestDelete={onRequestDelete} />}
    </Modal>
  )
}

type Errors = Partial<Record<'title' | 'event_date' | 'start_time' | 'end_time', string>>

function EventForm({ target, onClose, onSubmit, onRequestDelete }: EventFormModalProps & { target: EventFormTarget }) {
  const ids = useId()
  const initial = target.mode === 'edit' ? target.event : null

  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [date, setDate] = useState(initial?.event_date ?? (target.mode === 'create' ? target.date : ''))
  const [startTime, setStartTime] = useState(toInputTime(initial?.start_time ?? null))
  const [endTime, setEndTime] = useState(toInputTime(initial?.end_time ?? null))
  // Si el evento tiene una categoría que ya no está en la lista, se conserva como opción.
  const [category, setCategory] = useState(initial?.category ?? DEFAULT_CATEGORY)
  const unknownCategory = !EVENT_CATEGORIES.some((c) => c.value === category)

  const [errors, setErrors] = useState<Errors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function validate(): Errors {
    const next: Errors = {}
    if (!title.trim()) next.title = 'Escribe un título.'
    else if (title.trim().length > 200) next.title = 'Máximo 200 caracteres.'
    if (!date) next.event_date = 'Elige una fecha.'
    if (!startTime) next.start_time = 'Elige la hora de inicio.'
    if (startTime && endTime && compareTimes(endTime, startTime) <= 0) next.end_time = 'Debe ser posterior a la hora de inicio.'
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
        {
          title: title.trim(),
          description: description.trim() || null,
          event_date: date,
          start_time: startTime,
          end_time: endTime || null,
          category,
        },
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
          placeholder="Ej. Cita con el dentista"
          aria-invalid={!!errors.title}
          autoFocus
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Fecha" htmlFor={`${ids}-date`} error={errors.event_date}>
          <TextInput id={`${ids}-date`} type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-invalid={!!errors.event_date} />
        </Field>
        <Field label="Categoría" htmlFor={`${ids}-category`}>
          <Select id={`${ids}-category`} value={category} onChange={(e) => setCategory(e.target.value)}>
            {EVENT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
            {unknownCategory && <option value={category}>{getCategory(category).label}</option>}
          </Select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Hora de inicio" htmlFor={`${ids}-start`} error={errors.start_time}>
          <TextInput id={`${ids}-start`} type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} aria-invalid={!!errors.start_time} />
        </Field>
        <Field label="Hora de fin" htmlFor={`${ids}-end`} optional error={errors.end_time}>
          <TextInput id={`${ids}-end`} type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} aria-invalid={!!errors.end_time} />
        </Field>
      </div>

      <Field label="Descripción" htmlFor={`${ids}-description`} optional>
        <Textarea id={`${ids}-description`} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Detalles, lugar, notas…" />
      </Field>

      {submitError && <InlineAlert tone="error">{submitError}</InlineAlert>}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center">
        {target.mode === 'edit' && (
          <Button
            variant="ghost"
            icon={<Trash2 aria-hidden />}
            onClick={() => onRequestDelete(target.event)}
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
            {saving ? 'Guardando…' : target.mode === 'edit' ? 'Guardar cambios' : 'Crear evento'}
          </Button>
        </div>
      </div>
    </form>
  )
}
