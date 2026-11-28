/*
 * Próximas ocurrencias de recordatorios recurrentes. Los recordatorios se
 * guardan como reglas (hora + días); aquí se calculan las fechas concretas
 * de los próximos días sin crear filas nuevas.
 */

export interface ReminderOccurrence {
  id: string
  title: string
  /** "YYYY-MM-DD" */
  date: string
  /** "HH:MM:SS" */
  time: string
}

function iso(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

/** Próximas `limit` ocurrencias desde `now` (incluido lo que falta de hoy), en los siguientes `days` días. */
export function nextOccurrences(
  reminders: { id: string; title: string; reminder_time: string; repeat_days: number[]; is_active: boolean }[],
  now: Date,
  days = 7,
  limit = 5,
): ReminderOccurrence[] {
  const nowTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const out: ReminderOccurrence[] = []
  for (let i = 0; i < days; i++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    const weekday = day.getDay() || 7
    for (const r of reminders) {
      if (!r.is_active || !r.repeat_days.includes(weekday)) continue
      if (i === 0 && r.reminder_time.slice(0, 5) < nowTime) continue // ya pasó hoy
      out.push({ id: r.id, title: r.title, date: iso(day), time: r.reminder_time })
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)).slice(0, limit)
}

const dayFmt = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'short' })

/** "Hoy", "Mañana" o "jueves 3 dic" */
export function relativeDay(date: string, today: string, tomorrow: string): string {
  if (date === today) return 'Hoy'
  if (date === tomorrow) return 'Mañana'
  const [y, m, d] = date.split('-').map(Number)
  return dayFmt.format(new Date(y, m - 1, d)).replace(',', '')
}
