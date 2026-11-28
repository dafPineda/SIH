import { useCallback, useEffect, useState } from 'react'
import { checkSupabaseHealth, type HealthStatus } from '@/services/supabase'

type State = { loading: true; status: null } | { loading: false; status: HealthStatus }

/** Ejecuta la verificación de conexión al montar y expone `refresh` para repetirla. */
export function useSupabaseHealth() {
  const [state, setState] = useState<State>({ loading: true, status: null })

  const refresh = useCallback(async () => {
    setState({ loading: true, status: null })
    const status = await checkSupabaseHealth()
    setState({ loading: false, status })
  }, [])

  useEffect(() => {
    let cancelled = false
    checkSupabaseHealth().then((status) => {
      if (!cancelled) setState({ loading: false, status })
    })
    return () => {
      cancelled = true
    }
  }, [])

  return { ...state, refresh }
}
