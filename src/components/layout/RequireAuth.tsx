import { Navigate, Outlet, useLocation } from 'react-router'
import { Spinner } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'

/** Protege las rutas de la app: sin sesión, lleva a /login y recuerda a dónde se quería ir. */
export function RequireAuth() {
  const auth = useAuth()
  const location = useLocation()
  if (auth.status === 'loading') return <Spinner className="min-h-dvh" label="Cargando…" />
  if (auth.status === 'signed-out') return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}
