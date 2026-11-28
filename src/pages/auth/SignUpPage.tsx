import { MailCheck, UserPlus } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router'
import { Button, Field, InlineAlert, PasswordInput, Spinner, TextInput } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { AuthLayout } from '@/layouts/AuthLayout'
import { getErrorMessage, signUpWithEmail } from '@/services/supabase'

const MIN_PASSWORD = 8

type Errors = Partial<Record<'name' | 'email' | 'password' | 'confirm', string>>

/** Crear cuenta con nombre, correo y contraseña. Ruta: /registro */
export function SignUpPage() {
  const auth = useAuth()
  const ids = useId()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)

  if (auth.status === 'loading') return <Spinner className="min-h-dvh" label="Cargando…" />
  if (auth.status === 'signed-in') return <Navigate to="/" replace />

  if (sentTo) {
    return (
      <AuthLayout title="Revisa tu correo" description="Tu cuenta está casi lista.">
        <InlineAlert tone="success" title="Te enviamos un enlace de confirmación">
          Abre el correo que enviamos a <strong>{sentTo}</strong> y haz clic en el enlace para activar tu cuenta. Si no lo ves, revisa la
          carpeta de spam.
        </InlineAlert>
        <div className="mt-6 flex items-center gap-3 text-sm text-muted">
          <MailCheck aria-hidden className="size-5 text-teal-ink" />
          ¿Ya confirmaste?{' '}
          <Link to="/login" className="font-semibold text-teal-ink underline-offset-4 hover:underline">
            Inicia sesión
          </Link>
        </div>
      </AuthLayout>
    )
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const next: Errors = {}
    if (!name.trim()) next.name = 'Escribe tu nombre.'
    else if (name.trim().length > 120) next.name = 'Máximo 120 caracteres.'
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = 'Escribe un correo válido.'
    if (password.length < MIN_PASSWORD) next.password = `Usa al menos ${MIN_PASSWORD} caracteres.`
    else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) next.password = 'Combina letras y números.'
    if (confirm !== password) next.confirm = 'Las contraseñas no coinciden.'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setPending(true)
    setSubmitError(null)
    try {
      const result = await signUpWithEmail(name, email, password)
      // 'signed-in': AuthProvider cambia el estado y la redirección lleva a la app.
      if (result === 'confirm-email') setSentTo(email.trim())
    } catch (err) {
      setSubmitError(getErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout title="Crea tu cuenta" description="Organiza tu semana: calendario, tareas, presupuesto y comidas.">
      {auth.reason === 'missing-env' && (
        <InlineAlert tone="warning" title="Supabase no está configurado" className="mb-6">
          Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en el archivo .env.
        </InlineAlert>
      )}
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <Field label="Nombre" htmlFor={`${ids}-name`} error={errors.name}>
          <TextInput
            id={`${ids}-name`}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={120}
            aria-invalid={!!errors.name}
            autoFocus
          />
        </Field>
        <Field label="Correo" htmlFor={`${ids}-email`} error={errors.email}>
          <TextInput id={`${ids}-email`} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
        </Field>
        <Field label="Contraseña" htmlFor={`${ids}-password`} error={errors.password} hint={`Mínimo ${MIN_PASSWORD} caracteres, con letras y números.`}>
          <PasswordInput id={`${ids}-password`} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!errors.password} />
        </Field>
        <Field label="Confirma la contraseña" htmlFor={`${ids}-confirm`} error={errors.confirm}>
          <PasswordInput id={`${ids}-confirm`} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-invalid={!!errors.confirm} />
        </Field>
        {submitError && <InlineAlert tone="error">{submitError}</InlineAlert>}
        <Button type="submit" className="w-full" icon={<UserPlus aria-hidden />} disabled={pending || auth.reason === 'missing-env'}>
          {pending ? 'Creando cuenta…' : 'Crear cuenta'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="font-semibold text-teal-ink underline-offset-4 hover:underline">
          Inicia sesión
        </Link>
      </p>
    </AuthLayout>
  )
}
