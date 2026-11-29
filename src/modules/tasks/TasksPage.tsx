import { CalendarCheck, CircleCheckBig, ListChecks, Plus, Sun } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { SessionNotice } from '@/components/layout/SessionNotice'
import { AddButton, Badge, Button, Card, CardHeader, ConfirmDialog, EmptyState, InlineAlert, SegmentedControl, Spinner } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { PersonFilter, useGroup, type PersonFilterValue } from '@/modules/group'
import { getErrorMessage } from '@/services/supabase'
import { TaskFormModal, type TaskFormTarget } from './components/TaskFormModal'
import { TaskItem } from './components/TaskItem'
import { toISODate } from './dates'
import { useTasks } from './hooks/useTasks'
import { belongsTo, canManageTask } from './permissions'
import type { Task, TaskFilter } from './types'

/** Módulo 2: lista de tareas. Ruta: /tareas */
export function TasksPage() {
  const auth = useAuth()
  const signedIn = auth.status === 'signed-in'
  const { tasks, load, reload, create, update, setCompleted, remove } = useTasks(signedIn)

  const [today] = useState(() => toISODate(new Date()))
  const [filter, setFilter] = useState<TaskFilter>('pending')
  const [formTarget, setFormTarget] = useState<TaskFormTarget | null>(null)
  const [toggleError, setToggleError] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Task | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  // Modo comunidad: ver lo de todos o solo lo de una persona.
  const group = useGroup()
  const [personFilter, setPersonFilter] = useState<PersonFilterValue>('all')
  const person = group.group && group.memberInfo(personFilter) ? personFilter : 'all'
  const shown = useMemo(() => (person === 'all' ? tasks : tasks.filter((t) => belongsTo(t, person))), [tasks, person])
  const personInfo = group.memberInfo(person)
  const listTitle = !group.group ? 'Mis tareas' : person === 'all' ? 'Tareas de todos' : personInfo?.isMe ? 'Mis tareas' : `Tareas de ${personInfo?.name}`

  const pending = useMemo(() => shown.filter((t) => !t.is_completed), [shown])
  const completed = useMemo(() => shown.filter((t) => t.is_completed), [shown])
  /** Pendientes del día: vencen hoy o ya vencieron. */
  const forToday = useMemo(() => pending.filter((t) => t.due_date !== null && t.due_date <= today), [pending, today])
  const visible = filter === 'pending' ? pending : completed

  async function toggle(task: Task, isCompleted: boolean) {
    setToggleError(null)
    try {
      await setCompleted(task, isCompleted)
    } catch (err) {
      setToggleError(`No se pudo actualizar «${task.title}»: ${getErrorMessage(err)}`)
    }
  }

  function requestDelete(task: Task) {
    setDeleteError(null)
    setPendingDelete(task)
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await remove(pendingDelete.id)
      setPendingDelete(null)
    } catch (err) {
      setDeleteError(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const itemHandlers = (task: Task) => ({
    task,
    canManage: canManageTask(task, group.userId, group.canAssign),
    today,
    onToggle: toggle,
    onEdit: (task: Task) => setFormTarget({ mode: 'edit', task }),
    onDelete: requestDelete,
  })

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <ListChecks aria-hidden />
            Tareas y rutinas
          </>
        }
        title="Tus pendientes"
        description="Organiza lo que tienes que hacer y marca lo que ya terminaste."
        actions={
          <Button variant="accent" icon={<Plus aria-hidden />} disabled={!signedIn} onClick={() => setFormTarget({ mode: 'create' })}>
            Nueva tarea
          </Button>
        }
      />

      {auth.status === 'loading' && <Spinner label="Iniciando sesión…" />}
      {auth.status === 'signed-out' && <SessionNotice auth={auth} feature="las tareas" />}

      {signedIn && load.status === 'loading' && <Spinner label="Cargando tareas…" />}
      {signedIn && load.status === 'error' && (
        <InlineAlert
          tone="error"
          title="No se pudieron cargar las tareas"
          action={
            <Button variant="outline" size="sm" onClick={reload}>
              Reintentar
            </Button>
          }
        >
          {load.message}
        </InlineAlert>
      )}

      {signedIn && load.status === 'ready' && (
        <div className="space-y-4">
          {toggleError && <InlineAlert tone="error">{toggleError}</InlineAlert>}
          <PersonFilter value={person} onChange={setPersonFilter} />

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
            {/* Para hoy: primero en móvil, columna derecha en escritorio */}
            <Card className="lg:order-last">
              <CardHeader
                title="Para hoy"
                subtitle="Vencen hoy o ya vencieron"
                icon={<Sun />}
                iconTone="coral"
                aside={
                  forToday.length > 0 && (
                    <Badge tone="coral" shape="pill">
                      {forToday.length} {forToday.length === 1 ? 'pendiente' : 'pendientes'}
                    </Badge>
                  )
                }
              />
              {forToday.length === 0 ? (
                <EmptyState icon={<CalendarCheck />} title="Nada pendiente para hoy" description="Las tareas con fecha límite de hoy aparecerán aquí." className="py-6" />
              ) : (
                <ul className="space-y-2" aria-label="Tareas para hoy">
                  {forToday.map((task) => (
                    <TaskItem key={task.id} compact {...itemHandlers(task)} />
                  ))}
                </ul>
              )}
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader
                title={listTitle}
                subtitle={`${pending.length} pendientes · ${completed.length} completadas`}
                icon={<ListChecks />}
              />
              {/* Filtro debajo del encabezado, como en la referencia visual */}
              <SegmentedControl
                label="Mostrar"
                value={filter}
                onChange={setFilter}
                className="mb-4"
                options={[
                  { value: 'pending', label: 'Pendientes' },
                  { value: 'completed', label: 'Completadas' },
                ]}
              />

              {visible.length === 0 ? (
                filter === 'pending' ? (
                  <EmptyState
                    icon={<CircleCheckBig />}
                    title={tasks.length === 0 ? 'Aún no tienes tareas' : '¡Todo al día!'}
                    description={tasks.length === 0 ? 'Crea tu primera tarea para empezar.' : 'No tienes tareas pendientes.'}
                    action={
                      <Button variant="secondary" size="sm" onClick={() => setFormTarget({ mode: 'create' })}>
                        Crear tarea
                      </Button>
                    }
                  />
                ) : (
                  <EmptyState icon={<CircleCheckBig />} title="Sin tareas completadas" description="Las tareas que marques como hechas aparecerán aquí." />
                )
              ) : (
                <>
                  <ul className="space-y-2" aria-label={filter === 'pending' ? 'Tareas pendientes' : 'Tareas completadas'}>
                    {visible.map((task) => (
                      <TaskItem key={task.id} {...itemHandlers(task)} />
                    ))}
                  </ul>
                  {filter === 'pending' && (
                    <AddButton className="mt-3" onClick={() => setFormTarget({ mode: 'create' })}>
                      Añadir tarea
                    </AddButton>
                  )}
                </>
              )}
            </Card>
          </div>
        </div>
      )}

      <TaskFormModal
        target={formTarget}
        onClose={() => setFormTarget(null)}
        onSubmit={(input, target) => (target.mode === 'edit' ? update(target.task.id, input) : create(input))}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Eliminar tarea"
        message={pendingDelete ? `«${pendingDelete.title}» se eliminará de forma permanente.` : ''}
        pending={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )
}
