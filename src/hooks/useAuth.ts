import type { User } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'

export type AuthState =
  | { status: 'loading' }
  | { status: 'signed-in'; user: User }
  /** missing-env: faltan variables de Supabase; no-session: hay que iniciar sesión. */
  | { status: 'signed-out'; reason: 'missing-env' | 'no-session' }

export const AuthContext = createContext<AuthState | null>(null)

/** Estado de la sesión actual. Requiere <AuthProvider> (ver src/App.tsx). */
export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>.')
  return ctx
}

/** Nombre para mostrar: el del registro (profiles.full_name) o, si no hay, el inicio del correo. */
export function displayName(user: User): string {
  const name = typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name.trim() : ''
  return name || (user.email ?? '').split('@')[0]
}
