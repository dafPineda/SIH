import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '@/services/supabase'
import { compareTimes } from '../dates'
import { createReminder, deleteReminder, listReminders, updateReminder } from '../services'
import type { Reminder, ReminderInput } from '../types'

type LoadState = { status: 'loading' } | { status: 'ready' } | { status: 'error'; message: string }

function sortReminders(reminders: Reminder[]): Reminder[] {
  return [...reminders].sort((a, b) => compareTimes(a.reminder_time, b.reminder_time) || a.created_at.localeCompare(b.created_at))
}

/** Recordatorios recurrentes del usuario. */
export function useReminders(enabled: boolean) {
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [reloadKey, setReloadKey] = useState(0)
  // Resultado etiquetado con el número de recarga: si no coincide, está "cargando".
  const [result, setResult] = useState<{ key: number; error: string | null } | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    listReminders()
      .then((rows) => {
        if (cancelled) return
        setReminders(rows)
        setResult({ key: reloadKey, error: null })
      })
      .catch((err) => !cancelled && setResult({ key: reloadKey, error: getErrorMessage(err) }))
    return () => {
      cancelled = true
    }
  }, [enabled, reloadKey])

  const load: LoadState =
    result?.key !== reloadKey ? { status: 'loading' } : result.error ? { status: 'error', message: result.error } : { status: 'ready' }

  const replace = (row: Reminder) => setReminders((prev) => sortReminders(prev.map((r) => (r.id === row.id ? row : r))))

  const create = useCallback(async (input: ReminderInput) => {
    const created = await createReminder(input)
    setReminders((prev) => sortReminders([...prev, created]))
    return created
  }, [])

  const update = useCallback(async (id: string, input: ReminderInput) => {
    const updated = await updateReminder(id, input)
    replace(updated)
    return updated
  }, [])

  /** Cambio optimista: el interruptor responde al instante y se revierte si falla. */
  const setActive = useCallback(async (reminder: Reminder, isActive: boolean) => {
    replace({ ...reminder, is_active: isActive })
    try {
      replace(await updateReminder(reminder.id, { is_active: isActive }))
    } catch (err) {
      replace(reminder)
      throw err
    }
  }, [])

  const remove = useCallback(async (id: string) => {
    await deleteReminder(id)
    setReminders((prev) => prev.filter((r) => r.id !== id))
  }, [])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  return { reminders, load, reload, create, update, setActive, remove }
}
