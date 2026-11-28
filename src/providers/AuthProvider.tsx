import { useEffect, useState, type ReactNode } from 'react'
import { AuthContext, type AuthState } from '@/hooks/useAuth'
import { getOrCreateDevSession, supabase } from '@/services/supabase'

/**
 * Mantiene el estado de la sesión de Supabase para toda la app.
 * En desarrollo inicia sesión con el usuario de prueba del .env (ver services/supabase/auth.ts).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' })

  useEffect(() => {
    let active = true

    getOrCreateDevSession().then((result) => {
      if (!active) return
      setState(
        result.session
          ? { status: 'signed-in', user: result.session.user }
          : { status: 'signed-out', reason: result.reason, message: result.message },
      )
    })

    // Mantiene el estado al día (renovación de token, cierre de sesión).
    // No se llaman otros métodos de Supabase dentro del callback (recomendación oficial).
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active || event === 'INITIAL_SESSION') return
      if (session) setState({ status: 'signed-in', user: session.user })
      else if (event === 'SIGNED_OUT') setState({ status: 'signed-out', reason: 'no-credentials' })
    })

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  return <AuthContext value={state}>{children}</AuthContext>
}
