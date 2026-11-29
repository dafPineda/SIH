import { createContext, useContext } from 'react'
import type { Tone } from '@/components/ui'
import type { Group, GroupLoadState, GroupMember, GroupRole } from './types'

export interface MemberInfo {
  name: string
  tone: Tone
  isMe: boolean
}

export interface GroupContextValue {
  state: GroupLoadState
  /** Id de la persona con sesión (null mientras no hay sesión). */
  userId: string | null
  /** null si no está en un grupo (o aún no carga). */
  group: Group | null
  members: GroupMember[]
  /** Quien creó el grupo: asigna roles, quita integrantes y borra el grupo. */
  isOwner: boolean
  /** Rol "Administra tareas": puede asignar tareas a otras personas. */
  canAssign: boolean
  /** Nombre y color de un integrante (null si no está en el grupo). */
  memberInfo: (userId: string | null | undefined) => MemberInfo | null
  reload: () => void
  create: (name: string) => Promise<void>
  join: (code: string) => Promise<void>
  setRole: (userId: string, role: GroupRole) => Promise<void>
  removeMember: (userId: string) => Promise<void>
  leave: () => Promise<void>
  remove: () => Promise<void>
}

export const GroupContext = createContext<GroupContextValue | null>(null)

/** Grupo de la persona con sesión. Requiere <GroupProvider> (ver src/App.tsx). */
export function useGroup(): GroupContextValue {
  const ctx = useContext(GroupContext)
  if (!ctx) throw new Error('useGroup debe usarse dentro de <GroupProvider>.')
  return ctx
}
