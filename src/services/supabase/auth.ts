import type { Session } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from './client'
import { ServiceError } from './errors'

/**
 * Id del usuario con sesión iniciada. Los servicios lo usan como `user_id`
 * al insertar; RLS rechaza cualquier otro valor.
 */
export async function getCurrentUserId(): Promise<string> {
  const { data } = await supabase.auth.getSession()
  const userId = data.session?.user.id
  if (!userId) throw new ServiceError('Necesitas una sesión iniciada para guardar datos.')
  return userId
}

export type SessionResult =
  | { session: Session }
  | { session: null; reason: 'missing-env' | 'no-credentials' | 'production' | 'error'; message?: string }

/**
 * Devuelve la sesión actual o, SOLO en desarrollo (`npm run dev`), inicia
 * sesión con el usuario de prueba definido en el .env:
 *   VITE_DEV_USER_EMAIL / VITE_DEV_USER_PASSWORD
 *
 * Todo el bloque está dentro de `if (import.meta.env.DEV)`: en el build de
 * producción Vite lo elimina y las credenciales no llegan al JavaScript publicado.
 */
export async function getOrCreateDevSession(): Promise<SessionResult> {
  if (!isSupabaseConfigured) return { session: null, reason: 'missing-env' }

  const { data } = await supabase.auth.getSession()
  if (data.session) return { session: data.session }

  if (import.meta.env.DEV) {
    const email = import.meta.env.VITE_DEV_USER_EMAIL?.trim()
    const password = import.meta.env.VITE_DEV_USER_PASSWORD
    if (!email || !password) return { session: null, reason: 'no-credentials' }

    const { data: signIn, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { session: null, reason: 'error', message: error.message }
    return { session: signIn.session }
  }

  return { session: null, reason: 'production' }
}
