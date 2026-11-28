import { useEffect, useState, type ReactNode } from 'react'
import { AuthContext, type AuthState } from '@/hooks/useAuth'
import { getInitialSession, supabase } from '@/services/supabase'

/**
 * Mantiene el estado de la sesión de Supabase para toda la app:
 * sesión guardada al abrir, inicio/cierre de sesión y renovación del token.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' })

  useEffect(() => {
    let active = true

    getInitialSession().then((result) => {
      if (!active) return
      setState(result.session ? { status: 'signed-in', user: result.session.user } : { status: 'signed-out', reason: result.reason })
    })

    // No se llaman otros métodos de Supabase dentro del callback (recomendación oficial).
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active || event === 'INITIAL_SESSION') return
      if (event === 'SIGNED_OUT') setState({ status: 'signed-out', reason: 'no-session' })
      else if (session) setState({ status: 'signed-in', user: session.user })
    })

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  return <AuthContext value={state}>{children}</AuthContext>
}
