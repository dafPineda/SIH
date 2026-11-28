import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { displayName, useAuth } from '@/hooks/useAuth'
import { getErrorMessage, signOutUser } from '@/services/supabase'

/** Usuario con sesión y botón para cerrarla (parte inferior de la barra lateral). */
export function UserMenu() {
  const auth = useAuth()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  if (auth.status !== 'signed-in') return null

  const name = displayName(auth.user)

  async function logout() {
    setPending(true)
    setError(null)
    try {
      await signOutUser() // AuthProvider cambia el estado y RequireAuth lleva a /login.
    } catch (err) {
      setError(getErrorMessage(err))
      setPending(false)
    }
  }

  return (
    <div className="border-t border-white/15 px-3 py-4">
      <div className="flex items-center gap-2.5 px-2">
        <span aria-hidden className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-teal-dark uppercase">
          {name.charAt(0)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{name}</p>
          <p className="truncate text-2xs text-white">{auth.user.email}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={logout}
        disabled={pending}
        className="mt-3 flex h-9 w-full items-center gap-2.5 rounded-control px-2.5 text-[13px] font-medium text-white transition-colors hover:bg-white/10 disabled:opacity-60 [&_svg]:size-4"
      >
        <LogOut aria-hidden />
        {pending ? 'Cerrando sesión…' : 'Cerrar sesión'}
      </button>
      {error && <p className="mt-1 px-2.5 text-2xs text-white">{error}</p>}
    </div>
  )
}
