import { CalendarClock, Pencil, Trash2, Users } from 'lucide-react'
import { Badge, Checkbox, IconButton, type Tone } from '@/components/ui'
import { MemberTag, useGroup } from '@/modules/group'
import { cn } from '@/utils/cn'
import { getTaskCategory } from '../constants'
import { describeDueDate, type DueStatus } from '../dates'
import type { Task } from '../types'

export interface TaskItemProps {
  task: Task
  today: string
  onToggle: (task: Task, completed: boolean) => void
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
  /** Oculta descripción y categoría (lista compacta "Para hoy"). */
  compact?: boolean
  /** false: solo puede marcarla como hecha (tarea del grupo creada por otra persona). */
  canManage?: boolean
}

const dueTone: Record<DueStatus, Tone> = { overdue: 'coral', today: 'teal', upcoming: 'neutral' }

/** Fila de tarea: casilla para completar, categoría, fecha límite y acciones. */
export function TaskItem({ task, today, onToggle, onEdit, onDelete, compact = false, canManage = true }: TaskItemProps) {
  const category = getTaskCategory(task.category)
  const due = task.due_date ? describeDueDate(task.due_date, today) : null
  const { group, userId } = useGroup()
  // Modo comunidad: responsable y, si no es quien la creó, quién la creó.
  const shared = group !== null && task.group_id !== null
  const showCreator = shared && !compact && task.user_id !== userId && task.user_id !== task.assigned_to

  return (
    <li className={cn('rounded-item border border-line px-3 py-2.5', task.is_completed ? 'bg-canvas' : 'bg-surface')}>
      <div className="flex items-center gap-2">
        <Checkbox
          className="flex-1 py-0.5"
          label={task.title}
          checked={task.is_completed}
          onChange={(e) => onToggle(task, e.target.checked)}
        />
        {canManage && (
        <div className="flex shrink-0 items-center">
          <IconButton label={`Editar «${task.title}»`} variant="ghost" size="sm" onClick={() => onEdit(task)}>
            <Pencil />
          </IconButton>
          <IconButton
            label={`Eliminar «${task.title}»`}
            variant="ghost"
            size="sm"
            className="hover:bg-coral-soft hover:text-coral-ink"
            onClick={() => onDelete(task)}
          >
            <Trash2 />
          </IconButton>
        </div>
        )}
      </div>

      {(!compact || due || shared) && (
        <div className="mt-1 flex flex-wrap items-center gap-1.5 pl-[30px]">
          {shared &&
            (task.assigned_to ? (
              <MemberTag userId={task.assigned_to} />
            ) : (
              <Badge tone="neutral" icon={<Users aria-hidden />}>
                Sin responsable
              </Badge>
            ))}
          {!compact && <Badge tone={task.is_completed ? 'neutral' : category.tone}>{category.label}</Badge>}
          {due && (
            <Badge tone={task.is_completed ? 'neutral' : dueTone[due.status]} icon={<CalendarClock aria-hidden />}>
              {due.label}
            </Badge>
          )}
          {showCreator && <MemberTag userId={task.user_id} prefix="Creó:" />}
        </div>
      )}
      {!compact && task.description && (
        <p className="mt-1.5 line-clamp-2 pl-[30px] text-xs break-words text-muted">{task.description}</p>
      )}
    </li>
  )
}
