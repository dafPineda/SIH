import { Bell, CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge, Button, Card, CardHeader, ConfirmDialog, IconButton, InlineAlert, Spinner } from '@/components/ui'
import { useAuth, type AuthState } from '@/hooks/useAuth'
import { getErrorMessage } from '@/services/supabase'
import { EventFormModal, type EventFormTarget } from './components/EventFormModal'
import { ReminderFormModal, type ReminderFormTarget } from './components/ReminderFormModal'
import { RemindersList } from './components/RemindersList'
import { WeekView } from './components/WeekView'
import { addDays, formatWeekRange, parseISODate, startOfIsoWeek, toISODate, weekDays } from './dates'
import { useReminders } from './hooks/useReminders'
import { useWeekEvents } from './hooks/useWeekEvents'
import type { CalendarEvent, Reminder } from './types'

type PendingDelete = { kind: 'event'; item: CalendarEvent } | { kind: 'reminder'; item: Reminder }

/** Módulo 1: calendario semanal + recordatorios recurrentes. Ruta: /calendario */
export function CalendarPage() {
  const auth = useAuth()
  const signedIn = auth.status === 'signed-in'

  // Fecha de hoy fijada al abrir la página.
  const [today] = useState(() => toISODate(new Date()))
  const currentMonday = useMemo(() => startOfIsoWeek(parseISODate(today)), [today])
  const [monday, setMonday] = useState(currentMonday)
  const days = useMemo(() => weekDays(monday), [monday])
  const isCurrentWeek = toISODate(monday) === toISODate(currentMonday)

  const week = useWeekEvents(monday, signedIn)
  const rem = useReminders(signedIn)
  const activeReminders = useMemo(() => rem.reminders.filter((r) => r.is_active), [rem.reminders])

  const [eventTarget, setEventTarget] = useState<EventFormTarget | null>(null)
  const [reminderTarget, setReminderTarget] = useState<ReminderFormTarget | null>(null)
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  /** Fecha por defecto al crear: hoy si está en la semana visible; si no, el lunes. */
  const defaultDate = days.some((d) => toISODate(d) === today) ? today : toISODate(monday)

  function requestDelete(target: PendingDelete) {
    setEventTarget(null)
    setDeleteError(null)
    setPendingDelete(target)
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    setDeleteError(null)
    try {
      if (pendingDelete.kind === 'event') await week.remove(pendingDelete.item.id)
      else await rem.remove(pendingDelete.item.id)
      setPendingDelete(null)
    } catch (err) {
      setDeleteError(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <CalendarDays aria-hidden />
            Calendario
          </>
        }
        title="Tu semana"
        description="Eventos, citas y recordatorios que se repiten."
        actions={
          <>
            <Button variant="secondary" icon={<Bell aria-hidden />} disabled={!signedIn} onClick={() => setReminderTarget({ mode: 'create' })}>
              Nuevo recordatorio
            </Button>
            <Button variant="accent" icon={<Plus aria-hidden />} disabled={!signedIn} onClick={() => setEventTarget({ mode: 'create', date: defaultDate })}>
              Agregar evento
            </Button>
          </>
        }
      />

      {auth.status === 'loading' && <Spinner label="Iniciando sesión…" />}
      {auth.status === 'signed-out' && <SignedOutNotice auth={auth} />}

      {signedIn && (
        <div className="space-y-5">
          <Card>
            <CardHeader
              title={formatWeekRange(monday)}
              subtitle={isCurrentWeek ? 'Semana actual' : 'Vista semanal'}
              icon={<CalendarDays />}
              aside={
                <div className="flex items-center gap-1">
                  <IconButton label="Semana anterior" size="sm" onClick={() => setMonday((m) => addDays(m, -7))}>
                    <ChevronLeft />
                  </IconButton>
                  <Button variant="outline" size="sm" disabled={isCurrentWeek} onClick={() => setMonday(currentMonday)}>
                    Hoy
                  </Button>
                  <IconButton label="Semana siguiente" size="sm" onClick={() => setMonday((m) => addDays(m, 7))}>
                    <ChevronRight />
                  </IconButton>
                </div>
              }
              className="flex-wrap"
            />

            {week.load.status === 'loading' && <Spinner label="Cargando eventos…" />}
            {week.load.status === 'error' && (
              <InlineAlert
                tone="error"
                title="No se pudieron cargar los eventos"
                action={
                  <Button variant="outline" size="sm" onClick={week.reload}>
                    Reintentar
                  </Button>
                }
              >
                {week.load.message}
              </InlineAlert>
            )}
            {week.load.status === 'ready' && (
              <>
                {week.events.length === 0 && activeReminders.length === 0 && (
                  <p className="mb-3 text-xs text-muted">No hay eventos esta semana. Usa «Agregar evento» o el botón + de cada día.</p>
                )}
                <WeekView
                  days={days}
                  events={week.events}
                  reminders={activeReminders}
                  today={today}
                  onAddEvent={(date) => setEventTarget({ mode: 'create', date })}
                  onSelectEvent={(event) => setEventTarget({ mode: 'edit', event })}
                  onSelectReminder={(reminder) => setReminderTarget({ mode: 'edit', reminder })}
                />
              </>
            )}
          </Card>

          <Card>
            <CardHeader
              title="Recordatorios"
              subtitle="Se repiten cada semana en los días elegidos"
              icon={<Bell />}
              aside={
                rem.load.status === 'ready' && rem.reminders.length > 0 ? (
                  <Badge tone="teal" shape="pill">
                    {activeReminders.length}/{rem.reminders.length} activos
                  </Badge>
                ) : undefined
              }
            />
            <RemindersList
              reminders={rem.reminders}
              load={rem.load}
              onRetry={rem.reload}
              onCreate={() => setReminderTarget({ mode: 'create' })}
              onEdit={(reminder) => setReminderTarget({ mode: 'edit', reminder })}
              onDelete={(reminder) => requestDelete({ kind: 'reminder', item: reminder })}
              onToggle={rem.setActive}
            />
          </Card>
        </div>
      )}

      <EventFormModal
        target={eventTarget}
        onClose={() => setEventTarget(null)}
        onSubmit={(input, target) => (target.mode === 'edit' ? week.update(target.event.id, input) : week.create(input))}
        onRequestDelete={(event) => requestDelete({ kind: 'event', item: event })}
      />

      <ReminderFormModal
        target={reminderTarget}
        onClose={() => setReminderTarget(null)}
        onSubmit={(input, target) => (target.mode === 'edit' ? rem.update(target.reminder.id, input) : rem.create(input))}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title={pendingDelete?.kind === 'reminder' ? 'Eliminar recordatorio' : 'Eliminar evento'}
        message={
          pendingDelete
            ? `«${pendingDelete.item.title}» se eliminará de forma permanente.${pendingDelete.kind === 'reminder' ? ' Dejará de aparecer en todos los días en que se repetía.' : ''}`
            : ''
        }
        pending={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )
}

function SignedOutNotice({ auth }: { auth: Extract<AuthState, { status: 'signed-out' }> }) {
  switch (auth.reason) {
    case 'missing-env':
      return (
        <InlineAlert tone="warning" title="Supabase no está configurado">
          Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en el archivo .env.
        </InlineAlert>
      )
    case 'no-credentials':
      return (
        <InlineAlert tone="warning" title="Falta el usuario de prueba">
          Agrega VITE_DEV_USER_EMAIL y VITE_DEV_USER_PASSWORD al archivo .env y reinicia «npm run dev». Instrucciones en SUPABASE_SETUP.md.
        </InlineAlert>
      )
    case 'error':
      return (
        <InlineAlert tone="error" title="No se pudo iniciar sesión con el usuario de prueba">
          {auth.message} Revisa el correo y la contraseña en .env y que el usuario esté confirmado en Supabase.
        </InlineAlert>
      )
    case 'production':
      return (
        <InlineAlert tone="info" title="Inicia sesión para usar el calendario">
          El acceso con cuenta se agregará en una etapa posterior.
        </InlineAlert>
      )
  }
}
