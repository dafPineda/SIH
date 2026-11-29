import { useId, useState, type FormEvent } from 'react'
import { Button, Field, InlineAlert, Modal, Select, Switch, Textarea, TextInput } from '@/components/ui'
import { useGroup } from '@/modules/group'
import { getErrorMessage } from '@/services/supabase'
import { DEFAULT_TASK_CATEGORY, getTaskCategory, TASK_CATEGORIES } from '../constants'
import type { Task, TaskInput } from '../types'

export type TaskFormTarget = { mode: 'create' } | { mode: 'edit'; task: Task }

export interface TaskFormModalProps {
  target: TaskFormTarget | null
  onClose: () => void
  onSubmit: (input: TaskInput, target: TaskFormTarget) => Promise<unknown>
}

/** Crear o editar una tarea. */
export function TaskFormModal({ target, onClose, onSubmit }: TaskFormModalProps) {
  const editing = target?.mode === 'edit'
  return (
    <Modal
      open={target !== null}
      onClose={onClose}
      title={editing ? 'Editar tarea' : 'Nueva tarea'}
      description={editing ? 'Actualiza los datos de la tarea.' : 'Agrega algo pendiente a tu lista.'}
    >
      {target && <TaskForm target={target} onClose={onClose} onSubmit={onSubmit} />}
    </Modal>
  )
}

function TaskForm({ target, onClose, onSubmit }: TaskFormModalProps & { target: TaskFormTarget }) {
  const ids = useId()
  const initial = target.mode === 'edit' ? target.task : null

  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [category, setCategory] = useState(initial?.category ?? DEFAULT_TASK_CATEGORY)
  const [dueDate, setDueDate] = useState(initial?.due_date ?? '')
  // Conserva una categoría guardada que ya no esté en la lista.
  const unknownCategory = !TASK_CATEGORIES.some((c) => c.value === category)

  // Modo comunidad: compartir con el grupo y responsable.
  const { group, members, userId, canAssign } = useGroup()
  const [shared, setShared] = useState(initial ? initial.group_id !== null : group !== null)
  const [assignee, setAssignee] = useState(initial?.assigned_to ?? '')
  // Quien administra tareas elige a cualquiera; los demás, solo a sí mismos.
  // Si la tarea ya tenía otro responsable, se conserva como opción.
  const assignable = members.filter((m) => canAssign || m.user_id === userId || m.user_id === initial?.assigned_to)

  const [titleError, setTitleError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = title.trim()
    const error = !trimmed ? 'Escribe un título.' : trimmed.length > 200 ? 'Máximo 200 caracteres.' : null
    setTitleError(error)
    if (error) return

    setSaving(true)
    setSubmitError(null)
    try {
      const groupFields = group ? { group_id: shared ? group.id : null, assigned_to: shared ? assignee || null : null } : {}
      await onSubmit({ title: trimmed, description: description.trim() || null, category, due_date: dueDate || null, ...groupFields }, target)
      onClose()
    } catch (err) {
      setSubmitError(getErrorMessage(err))
      setSaving(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <Field label="Título" htmlFor={`${ids}-title`} error={titleError ?? undefined}>
        <TextInput
          id={`${ids}-title`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          placeholder="Ej. Pagar el recibo de la luz"
          aria-invalid={!!titleError}
          autoFocus
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Categoría" htmlFor={`${ids}-category`}>
          <Select id={`${ids}-category`} value={category} onChange={(e) => setCategory(e.target.value)}>
            {TASK_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
            {unknownCategory && <option value={category}>{getTaskCategory(category).label}</option>}
          </Select>
        </Field>
        <Field label="Fecha límite" htmlFor={`${ids}-due`} optional hint="Déjala vacía si no tiene fecha.">
          <TextInput id={`${ids}-due`} type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </Field>
      </div>

      {group && (
        <div className="space-y-4 rounded-item border border-line p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-ink">
                Compartir con «{group.name}»
              </p>
              <p className="mt-0.5 text-xs text-muted">{shared ? 'La verán todos en el grupo.' : 'Solo tú la verás.'}</p>
            </div>
            <Switch
              label={`Compartir con «${group.name}»`}
              checked={shared}
              onCheckedChange={(on) => {
                setShared(on)
                if (!on) setAssignee('')
              }}
            />
          </div>
          {shared && (
            <Field
              label="Responsable"
              htmlFor={`${ids}-assignee`}
              optional
              hint={canAssign ? undefined : 'Solo quien administra las tareas puede asignarlas a otra persona.'}
            >
              <Select id={`${ids}-assignee`} value={assignee} onChange={(e) => setAssignee(e.target.value)}>
                <option value="">Sin responsable</option>
                {assignable.map((m) => (
                  <option key={m.user_id} value={m.user_id}>
                    {m.user_id === userId ? `${m.display_name} (yo)` : m.display_name}
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </div>
      )}

      <Field label="Descripción" htmlFor={`${ids}-description`} optional>
        <Textarea id={`${ids}-description`} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Detalles o notas…" />
      </Field>

      {submitError && <InlineAlert tone="error">{submitError}</InlineAlert>}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Guardando…' : target.mode === 'edit' ? 'Guardar cambios' : 'Crear tarea'}
        </Button>
      </div>
    </form>
  )
}
