import type { User } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'
import type { SessionResult } from '@/services/supabase'

export type AuthState =
  | { status: 'loading' }
  | { status: 'signed-in'; user: User }
  | { status: 'signed-out'; reason: Exclude<SessionResult, { session: object }>['reason']; message?: string }

export const AuthContext = createContext<AuthState | null>(null)

/** Estado de la sesión actual. Requiere <AuthProvider> (ver src/App.tsx). */
export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>.')
  return ctx
}
