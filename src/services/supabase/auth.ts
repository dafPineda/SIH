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

export type SessionResult = { session: Session } | { session: null; reason: 'missing-env' | 'no-session' }

/** Sesión guardada en el navegador (o la que llega en la URL tras confirmar el correo). */
export async function getInitialSession(): Promise<SessionResult> {
  if (!isSupabaseConfigured) return { session: null, reason: 'missing-env' }
  const { data } = await supabase.auth.getSession()
  return data.session ? { session: data.session } : { session: null, reason: 'no-session' }
}

export async function signInWithEmail(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
  if (error) throw new ServiceError(getAuthErrorMessage(error), { code: error.code, cause: error })
}

/**
 * Crea la cuenta. El nombre se guarda en los metadatos y el trigger de
 * schema.sql lo copia a `profiles.full_name`.
 * - 'signed-in': el proyecto no exige confirmar el correo; ya hay sesión.
 * - 'confirm-email': se envió un correo de confirmación; hay que abrir el enlace.
 */
export async function signUpWithEmail(fullName: string, email: string, password: string): Promise<'signed-in' | 'confirm-email'> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { full_name: fullName.trim() },
      // Tras confirmar, Supabase regresa a la app y la sesión se toma de la URL.
      emailRedirectTo: `${window.location.origin}/`,
    },
  })
  if (error) throw new ServiceError(getAuthErrorMessage(error), { code: error.code, cause: error })
  // Con confirmación activa, Supabase no revela si el correo ya existe: devuelve
  // un usuario sin identidades. Se avisa para que la persona inicie sesión.
  if (data.user && data.user.identities?.length === 0) {
    throw new ServiceError('Ya existe una cuenta con ese correo. Inicia sesión o usa otro correo.', { code: 'user_already_exists' })
  }
  return data.session ? 'signed-in' : 'confirm-email'
}

export async function signOutUser(): Promise<void> {
  const { error } = await supabase.auth.signOut()
  if (error) throw new ServiceError(getAuthErrorMessage(error), { code: error.code, cause: error })
}

/**
 * Credenciales del usuario de prueba (VITE_DEV_USER_*), SOLO en `npm run dev`.
 * Dentro de `if (import.meta.env.DEV)`: el build de producción no las incluye.
 */
export function getDevCredentials(): { email: string; password: string } | null {
  if (import.meta.env.DEV) {
    const email = import.meta.env.VITE_DEV_USER_EMAIL?.trim()
    const password = import.meta.env.VITE_DEV_USER_PASSWORD
    if (email && password) return { email, password }
  }
  return null
}

/** Traduce los errores de Supabase Auth a mensajes claros en español. */
export function getAuthErrorMessage(error: { code?: string; message?: string; status?: number }): string {
  switch (error.code) {
    case 'invalid_credentials':
      return 'Correo o contraseña incorrectos.'
    case 'email_not_confirmed':
      return 'Aún no confirmas tu correo. Abre el enlace que te enviamos y vuelve a intentarlo.'
    case 'user_already_exists':
    case 'email_exists':
      return 'Ya existe una cuenta con ese correo. Inicia sesión o usa otro correo.'
    case 'weak_password':
      return 'La contraseña es muy débil. Usa al menos 8 caracteres combinando letras y números.'
    case 'email_address_invalid':
      return 'El correo no es válido.'
    case 'signup_disabled':
      return 'El registro de cuentas está deshabilitado en este momento.'
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'
  }
  if (error.status === 429) return 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'
  if (/fetch/i.test(error.message ?? '')) return 'No se pudo conectar con el servidor. Revisa tu conexión a internet.'
  return error.message || 'No se pudo completar la operación.'
}
