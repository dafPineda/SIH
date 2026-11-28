import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '@/services/supabase'
import { createTask, deleteTask, listTasks, setTaskCompleted, updateTask } from '../services'
import type { Task, TaskInput } from '../types'

type LoadState = { status: 'loading' } | { status: 'ready' } | { status: 'error'; message: string }

/** Orden: con fecha límite primero (la más próxima arriba), luego sin fecha, por antigüedad. */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.due_date !== b.due_date) {
      if (!a.due_date) return 1
      if (!b.due_date) return -1
      return a.due_date.localeCompare(b.due_date)
    }
    return a.created_at.localeCompare(b.created_at)
  })
}

/** Tareas del usuario. create/update/remove lanzan el error para que la interfaz lo muestre. */
export function useTasks(enabled: boolean) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [reloadKey, setReloadKey] = useState(0)
  // Resultado etiquetado con el número de recarga: si no coincide, está "cargando".
  const [result, setResult] = useState<{ key: number; error: string | null } | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    listTasks()
      .then((rows) => {
        if (cancelled) return
        setTasks(sortTasks(rows))
        setResult({ key: reloadKey, error: null })
      })
      .catch((err) => !cancelled && setResult({ key: reloadKey, error: getErrorMessage(err) }))
    return () => {
      cancelled = true
    }
  }, [enabled, reloadKey])

  const load: LoadState =
    result?.key !== reloadKey ? { status: 'loading' } : result.error ? { status: 'error', message: result.error } : { status: 'ready' }

  const replace = (row: Task) => setTasks((prev) => sortTasks(prev.map((t) => (t.id === row.id ? row : t))))

  const create = useCallback(async (input: TaskInput) => {
    const created = await createTask(input)
    setTasks((prev) => sortTasks([...prev, created]))
    return created
  }, [])

  const update = useCallback(async (id: string, input: TaskInput) => {
    const updated = await updateTask(id, input)
    replace(updated)
    return updated
  }, [])

  /** Cambio optimista: la casilla responde al instante y se revierte si falla. */
  const setCompleted = useCallback(async (task: Task, isCompleted: boolean) => {
    replace({ ...task, is_completed: isCompleted })
    try {
      replace(await setTaskCompleted(task.id, isCompleted))
    } catch (err) {
      replace(task)
      throw err
    }
  }, [])

  const remove = useCallback(async (id: string) => {
    await deleteTask(id)
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  return { tasks, load, reload, create, update, setCompleted, remove }
}
