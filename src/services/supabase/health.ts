import { isSupabaseConfigured, missingSupabaseEnv, supabase } from './client'

export type HealthStatus =
  | { state: 'missing-env'; missing: string[] }
  | { state: 'ok'; recipesCount: number; hasSession: boolean; userEmail: string | null }
  | { state: 'error'; message: string; hint?: string }

/**
 * Verifica la conexión con Supabase sin necesitar sesión:
 *   1. Que existan las variables de entorno.
 *   2. Que la tabla pública "recipes" responda (confirma URL, key y que schema.sql se ejecutó).
 *   3. Si hay una sesión activa (informativo).
 */
export async function checkSupabaseHealth(): Promise<HealthStatus> {
  if (!isSupabaseConfigured) {
    return { state: 'missing-env', missing: missingSupabaseEnv }
  }

  try {
    // head: true -> no descarga filas, solo el conteo.
    const { count, error } = await supabase
      .from('recipes')
      .select('*', { count: 'exact', head: true })

    if (error) {
      return {
        state: 'error',
        message: error.message || `Error ${error.code}`,
        hint:
          error.code === '42P01' || error.code === 'PGRST205'
            ? 'La tabla "recipes" no existe: ejecuta supabase/schema.sql en el SQL Editor.'
            : 'Revisa VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en tu .env.',
      }
    }

    const { data } = await supabase.auth.getSession()

    return {
      state: 'ok',
      recipesCount: count ?? 0,
      hasSession: Boolean(data.session),
      userEmail: data.session?.user.email ?? null,
    }
  } catch (err) {
    return {
      state: 'error',
      message: err instanceof Error ? err.message : String(err),
      hint: 'No se pudo contactar a Supabase. Revisa la URL del proyecto y tu conexión.',
    }
  }
}
