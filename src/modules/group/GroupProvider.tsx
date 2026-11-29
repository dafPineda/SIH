import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { displayName, useAuth } from '@/hooks/useAuth'
import { getErrorMessage } from '@/services/supabase'
import { MEMBER_TONES } from './constants'
import { GroupContext, type GroupContextValue, type MemberInfo } from './context'
import * as api from './services'
import type { GroupLoadState, GroupRole, MyGroup } from './types'

type Result = { key: string; data?: MyGroup | null; missing?: boolean; error?: string }

/**
 * Carga una vez el grupo de la persona y lo comparte con Tareas, Calendario
 * y la página "Mi grupo". Después de cada acción (crear, unirse, cambiar rol...)
 * vuelve a consultar para reflejar lo que quedó en la base.
 */
export function GroupProvider({ children }: { children: ReactNode }) {
  const auth = useAuth()
  const user = auth.status === 'signed-in' ? auth.user : null
  const userId = user?.id ?? null
  const myName = user ? displayName(user) : ''

  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = `${userId}|${reloadKey}`
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    api
      .getMyGroup()
      .then((data) => !cancelled && setResult({ key: requestKey, data }))
      .catch((err) => !cancelled && setResult(api.isMissingTable(err) ? { key: requestKey, missing: true } : { key: requestKey, error: getErrorMessage(err) }))
    return () => {
      cancelled = true
    }
  }, [userId, requestKey])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  const value = useMemo<GroupContextValue>(() => {
    // Durante una recarga tras una acción se conserva el dato anterior (sin parpadeo).
    const current = result && result.key.startsWith(`${userId}|`) ? result : null
    const fresh = current?.key === requestKey
    const state: GroupLoadState = !current
      ? { status: 'loading' }
      : current.missing
        ? { status: 'unavailable' }
        : current.data !== undefined
          ? { status: 'ready', data: current.data }
          : fresh
            ? { status: 'error', message: current.error ?? '' }
            : { status: 'loading' }

    const data = state.status === 'ready' ? state.data : null
    const members = data?.members ?? []
    const info = new Map<string, MemberInfo>(
      members.map((m, i) => [m.user_id, { name: m.display_name, tone: MEMBER_TONES[i % MEMBER_TONES.length], isMe: m.user_id === userId }]),
    )
    const me = members.find((m) => m.user_id === userId)
    // Cada acción vuelve a cargar el grupo, haya salido bien o no.
    const run = async (fn: () => Promise<void>) => {
      try {
        await fn()
      } finally {
        reload()
      }
    }
    return {
      state,
      userId,
      group: data?.group ?? null,
      members,
      isOwner: !!data && data.group.created_by === userId,
      canAssign: me?.role === 'admin',
      memberInfo: (id) => (id ? (info.get(id) ?? null) : null),
      reload,
      create: (name) => run(() => api.createGroup(name, myName)),
      join: (code) => run(() => api.joinGroup(code, myName)),
      setRole: (id: string, role: GroupRole) => run(() => api.setMemberRole(id, role)),
      removeMember: (id) => run(() => api.removeGroupMember(id)),
      leave: () => run(api.leaveGroup),
      remove: () => run(api.deleteGroup),
    }
  }, [result, requestKey, userId, myName, reload])

  return <GroupContext value={value}>{children}</GroupContext>
}
