import { getCurrentUserId, ServiceError, supabase, unwrap } from '@/services/supabase'
import type { CalendarEvent, EventInput, Reminder, ReminderInput } from './types'

/*
 * Acceso a datos del módulo Calendario. Los componentes NO llaman a Supabase
 * directamente: usan estas funciones (a través de los hooks).
 *
 * RLS garantiza que cada usuario solo lee y modifica sus propios registros;
 * por eso las consultas no filtran por user_id.
 */

// ---------------------------------------------------------------------------
// Eventos
// ---------------------------------------------------------------------------

/** Eventos entre dos fechas "YYYY-MM-DD" (ambas incluidas), ordenados por día y hora. */
export async function listEventsBetween(from: string, to: string): Promise<CalendarEvent[]> {
  return unwrap(
    await supabase
      .from('events')
      .select('*')
      .gte('event_date', from)
      .lte('event_date', to)
      .order('event_date', { ascending: true })
      .order('start_time', { ascending: true, nullsFirst: true }),
  )
}

export async function createEvent(input: EventInput): Promise<CalendarEvent> {
  const user_id = await getCurrentUserId()
  return unwrap(await supabase.from('events').insert({ ...input, user_id }).select().single())
}

export async function updateEvent(id: string, input: EventInput): Promise<CalendarEvent> {
  return unwrap(await supabase.from('events').update(input).eq('id', id).select().single())
}

export async function deleteEvent(id: string): Promise<void> {
  const deleted = unwrap(await supabase.from('events').delete().eq('id', id).select('id'))
  if (deleted.length === 0) throw new ServiceError('No se encontró el evento. Puede que ya haya sido eliminado.')
}

// ---------------------------------------------------------------------------
// Recordatorios (reglas de repetición: una fila por recordatorio, no por día)
// ---------------------------------------------------------------------------

export async function listReminders(): Promise<Reminder[]> {
  return unwrap(
    await supabase
      .from('reminders')
      .select('*')
      .order('reminder_time', { ascending: true })
      .order('created_at', { ascending: true }),
  )
}

export async function createReminder(input: ReminderInput): Promise<Reminder> {
  const user_id = await getCurrentUserId()
  return unwrap(await supabase.from('reminders').insert({ ...input, user_id }).select().single())
}

export async function updateReminder(id: string, input: Partial<ReminderInput>): Promise<Reminder> {
  return unwrap(await supabase.from('reminders').update(input).eq('id', id).select().single())
}

export async function deleteReminder(id: string): Promise<void> {
  const deleted = unwrap(await supabase.from('reminders').delete().eq('id', id).select('id'))
  if (deleted.length === 0) throw new ServiceError('No se encontró el recordatorio. Puede que ya haya sido eliminado.')
}
