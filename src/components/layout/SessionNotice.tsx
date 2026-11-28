import { InlineAlert } from '@/components/ui'
import type { AuthState } from '@/hooks/useAuth'

/** Explica por qué no hay sesión (las tablas privadas requieren una por RLS). */
export function SessionNotice({ auth, feature }: { auth: Extract<AuthState, { status: 'signed-out' }>; feature: string }) {
  switch (auth.reason) {
    case 'missing-env':
      return (
        <InlineAlert tone="warning" title="Supabase no está configurado">
          Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en el archivo .env.
        </InlineAlert>
      )
    case 'no-credentials':
      return (
        <InlineAlert tone="warning" title="Falta el usuario de prueba">
          Agrega VITE_DEV_USER_EMAIL y VITE_DEV_USER_PASSWORD al archivo .env y reinicia «npm run dev». Instrucciones en SUPABASE_SETUP.md.
        </InlineAlert>
      )
    case 'error':
      return (
        <InlineAlert tone="error" title="No se pudo iniciar sesión con el usuario de prueba">
          {auth.message} Revisa el correo y la contraseña en .env y que el usuario esté confirmado en Supabase.
        </InlineAlert>
      )
    case 'production':
      return (
        <InlineAlert tone="info" title={`Inicia sesión para usar ${feature}`}>
          El acceso con cuenta se agregará en una etapa posterior.
        </InlineAlert>
      )
  }
}
