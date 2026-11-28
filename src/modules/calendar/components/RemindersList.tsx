import { Bell, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button, EmptyState, IconButton, InlineAlert, Spinner, Switch } from '@/components/ui'
import { getErrorMessage } from '@/services/supabase'
import { cn } from '@/utils/cn'
import { formatRepeatDays, formatTime } from '../dates'
import type { Reminder } from '../types'
import { RepeatDaysIndicator } from './RepeatDaysIndicator'

export interface RemindersListProps {
  reminders: Reminder[]
  load: { status: 'loading' } | { status: 'ready' } | { status: 'error'; message: string }
  onRetry: () => void
  onCreate: () => void
  onEdit: (reminder: Reminder) => void
  onDelete: (reminder: Reminder) => void
  onToggle: (reminder: Reminder, active: boolean) => Promise<void>
}

/** Lista de recordatorios recurrentes con interruptor de activación. */
export function RemindersList({ reminders, load, onRetry, onCreate, onEdit, onDelete, onToggle }: RemindersListProps) {
  const [toggleError, setToggleError] = useState<string | null>(null)

  if (load.status === 'loading') return <Spinner label="Cargando recordatorios…" />
  if (load.status === 'error') {
    return (
      <InlineAlert
        tone="error"
        title="No se pudieron cargar los recordatorios"
        action={
          <Button variant="outline" size="sm" onClick={onRetry}>
            Reintentar
          </Button>
        }
      >
        {load.message}
      </InlineAlert>
    )
  }
  if (reminders.length === 0) {
    return (
      <EmptyState
        icon={<Bell />}
        title="Aún no tienes recordatorios"
        description="Crea uno para algo que se repite cada semana, por ejemplo «Recoger a los niños» de lunes a viernes a las 2:00 p. m."
        action={
          <Button variant="secondary" size="sm" onClick={onCreate}>
            Crear recordatorio
          </Button>
        }
      />
    )
  }

  async function toggle(reminder: Reminder, active: boolean) {
    setToggleError(null)
    try {
      await onToggle(reminder, active)
    } catch (err) {
      setToggleError(`No se pudo actualizar «${reminder.title}»: ${getErrorMessage(err)}`)
    }
  }

  return (
    <div className="space-y-3">
      {toggleError && <InlineAlert tone="error">{toggleError}</InlineAlert>}
      <ul className="space-y-2">
        {reminders.map((reminder) => (
          <li
            key={reminder.id}
            className={cn(
              'flex flex-wrap items-center gap-x-4 gap-y-3 rounded-item border border-line px-3 py-3 sm:flex-nowrap',
              !reminder.is_active && 'bg-canvas',
            )}
          >
            <Switch
              checked={reminder.is_active}
              onCheckedChange={(active) => toggle(reminder, active)}
              label={reminder.is_active ? `Desactivar «${reminder.title}»` : `Activar «${reminder.title}»`}
            />

            <div className="min-w-0 flex-1">
              <p className={cn('text-sm font-semibold break-words', !reminder.is_active && 'text-muted')}>{reminder.title}</p>
              <p className="text-xs text-muted">
                {formatTime(reminder.reminder_time)} · {formatRepeatDays(reminder.repeat_days)}
                {!reminder.is_active && ' · Desactivado'}
              </p>
              {reminder.description && <p className="mt-0.5 line-clamp-2 text-xs break-words text-muted">{reminder.description}</p>}
            </div>

            <div className="flex w-full items-center justify-between gap-2 sm:w-auto">
              <RepeatDaysIndicator days={reminder.repeat_days} dimmed={!reminder.is_active} />
              <div className="flex items-center gap-1">
                <IconButton label={`Editar «${reminder.title}»`} variant="ghost" size="sm" onClick={() => onEdit(reminder)}>
                  <Pencil />
                </IconButton>
                <IconButton
                  label={`Eliminar «${reminder.title}»`}
                  variant="ghost"
                  size="sm"
                  className="hover:bg-coral-soft hover:text-coral-ink"
                  onClick={() => onDelete(reminder)}
                >
                  <Trash2 />
                </IconButton>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
