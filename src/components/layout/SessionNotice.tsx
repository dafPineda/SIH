import { Link } from 'react-router'
import { InlineAlert } from '@/components/ui'
import type { AuthState } from '@/hooks/useAuth'

/** Explica por qué no hay sesión (las tablas privadas requieren una por RLS). */
export function SessionNotice({ auth, feature }: { auth: Extract<AuthState, { status: 'signed-out' }>; feature: string }) {
  if (auth.reason === 'missing-env') {
    return (
      <InlineAlert tone="warning" title="Supabase no está configurado">
        Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en el archivo .env.
      </InlineAlert>
    )
  }
  return (
    <InlineAlert tone="info" title={`Inicia sesión para usar ${feature}`}>
      <Link to="/login" className="font-semibold underline">
        Iniciar sesión
      </Link>
    </InlineAlert>
  )
}
