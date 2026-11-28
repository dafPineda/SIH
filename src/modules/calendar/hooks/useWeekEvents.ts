import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '@/services/supabase'
import { addDays, compareTimes, toISODate } from '../dates'
import { createEvent, deleteEvent, listEventsBetween, updateEvent } from '../services'
import type { CalendarEvent, EventInput } from '../types'

type LoadState = { status: 'loading' } | { status: 'ready' } | { status: 'error'; message: string }

function sortEvents(events: CalendarEvent[]): CalendarEvent[] {
  return [...events].sort(
    (a, b) => a.event_date.localeCompare(b.event_date) || compareTimes(a.start_time ?? '', b.start_time ?? ''),
  )
}

/**
 * Eventos de la semana que empieza en `monday`.
 * Las funciones create/update/remove lanzan el error para que el formulario lo muestre.
 */
export function useWeekEvents(monday: Date, enabled: boolean) {
  const from = toISODate(monday)
  const to = toISODate(addDays(monday, 6))

  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [reloadKey, setReloadKey] = useState(0)
  // Resultado de la última consulta, etiquetado con su clave. Si la clave no
  // coincide con la actual (otra semana o reintento), se considera "cargando".
  const requestKey = `${from}|${to}|${reloadKey}`
  const [result, setResult] = useState<{ key: string; error: string | null } | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false // ignora respuestas de una semana anterior si el usuario navegó rápido
    listEventsBetween(from, to)
      .then((rows) => {
        if (cancelled) return
        setEvents(rows)
        setResult({ key: requestKey, error: null })
      })
      .catch((err) => !cancelled && setResult({ key: requestKey, error: getErrorMessage(err) }))
    return () => {
      cancelled = true
    }
  }, [from, to, requestKey, enabled])

  const load: LoadState =
    result?.key !== requestKey ? { status: 'loading' } : result.error ? { status: 'error', message: result.error } : { status: 'ready' }

  const inRange = useCallback((e: CalendarEvent) => e.event_date >= from && e.event_date <= to, [from, to])

  const create = useCallback(
    async (input: EventInput) => {
      const created = await createEvent(input)
      if (inRange(created)) setEvents((prev) => sortEvents([...prev, created]))
      return created
    },
    [inRange],
  )

  const update = useCallback(
    async (id: string, input: EventInput) => {
      const updated = await updateEvent(id, input)
      // Si se movió a otra semana, desaparece de la vista actual.
      setEvents((prev) => sortEvents(prev.filter((e) => e.id !== id).concat(inRange(updated) ? [updated] : [])))
      return updated
    },
    [inRange],
  )

  const remove = useCallback(async (id: string) => {
    await deleteEvent(id)
    setEvents((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  return { events, load, reload, create, update, remove }
}
