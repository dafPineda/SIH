import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

/**
 * Cliente único de Supabase para toda la app.
 *
 * Usa la Publishable Key (o la anon key heredada): es segura en el navegador
 * porque el acceso a los datos lo controla Row Level Security en Postgres.
 * NUNCA uses aquí la secret / service_role key.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

/** Variables de entorno de Supabase que faltan en el .env. */
export const missingSupabaseEnv: string[] = [
  !supabaseUrl && 'VITE_SUPABASE_URL',
  !supabaseAnonKey && 'VITE_SUPABASE_ANON_KEY',
].filter((name): name is string => Boolean(name))

export const isSupabaseConfigured = missingSupabaseEnv.length === 0

if (!isSupabaseConfigured) {
  // No se lanza error para que la página de estado pueda mostrar qué falta.
  console.warn(
    `[supabase] Faltan variables de entorno: ${missingSupabaseEnv.join(', ')}. ` +
      'Copia .env.example como .env, completa los valores y reinicia "npm run dev".',
  )
}

export const supabase = createClient<Database>(
  // Valores de relleno solo para que createClient no falle sin .env;
  // ninguna consulta se envía mientras isSupabaseConfigured sea false.
  supabaseUrl || 'http://localhost.invalid',
  supabaseAnonKey || 'missing-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
)
