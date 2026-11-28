import { FlaskConical, LogIn } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { Button, Field, InlineAlert, PasswordInput, Spinner, TextInput } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { AuthLayout } from '@/layouts/AuthLayout'
import { getDevCredentials, getErrorMessage, signInWithEmail } from '@/services/supabase'

/** Página a la que volver tras iniciar sesión (la que se intentó abrir). */
function useReturnTo(): string {
  const from = (useLocation().state as { from?: string } | null)?.from
  return from && from.startsWith('/') && !from.startsWith('/login') ? from : '/'
}

/** Iniciar sesión con correo y contraseña. Ruta: /login */
export function LoginPage() {
  const auth = useAuth()
  const returnTo = useReturnTo()
  const ids = useId()
  const dev = getDevCredentials()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  if (auth.status === 'loading') return <Spinner className="min-h-dvh" label="Cargando…" />
  // Al iniciar sesión, AuthProvider cambia el estado y esta redirección lleva a la app.
  if (auth.status === 'signed-in') return <Navigate to={returnTo} replace />

  async function login(credentials: { email: string; password: string }) {
    setPending(true)
    setSubmitError(null)
    try {
      await signInWithEmail(credentials.email, credentials.password)
    } catch (err) {
      setSubmitError(getErrorMessage(err))
      setPending(false)
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const next: typeof errors = {}
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = 'Escribe un correo válido.'
    if (!password) next.password = 'Escribe tu contraseña.'
    setErrors(next)
    if (Object.keys(next).length === 0) login({ email, password })
  }

  return (
    <AuthLayout title="Inicia sesión" description="Entra para ver tu calendario, tareas, presupuesto y más.">
      {auth.reason === 'missing-env' && (
        <InlineAlert tone="warning" title="Supabase no está configurado" className="mb-6">
          Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en el archivo .env.
        </InlineAlert>
      )}
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <Field label="Correo" htmlFor={`${ids}-email`} error={errors.email}>
          <TextInput
            id={`${ids}-email`}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!errors.email}
            autoFocus
          />
        </Field>
        <Field label="Contraseña" htmlFor={`${ids}-password`} error={errors.password}>
          <PasswordInput
            id={`${ids}-password`}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!errors.password}
          />
        </Field>
        {submitError && <InlineAlert tone="error">{submitError}</InlineAlert>}
        <Button type="submit" className="w-full" icon={<LogIn aria-hidden />} disabled={pending || auth.reason === 'missing-env'}>
          {pending ? 'Entrando…' : 'Iniciar sesión'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" className="font-semibold text-teal-ink underline-offset-4 hover:underline">
          Crea una
        </Link>
      </p>

      {dev && (
        <div className="mt-8 rounded-item border border-dashed border-line p-4">
          <p className="text-xs text-muted">Solo en desarrollo (no aparece en el sitio publicado).</p>
          <Button variant="outline" size="sm" className="mt-2" icon={<FlaskConical aria-hidden />} disabled={pending} onClick={() => login(dev)}>
            Entrar con usuario de prueba
          </Button>
        </div>
      )}
    </AuthLayout>
  )
}
