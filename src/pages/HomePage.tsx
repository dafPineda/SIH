import type { ReactNode } from 'react'
import { APP_NAME, APP_TAGLINE } from '@/config/app'
import { useSupabaseHealth } from '@/hooks/useSupabaseHealth'
import type { HealthStatus } from '@/services/supabase'

/** Página provisional: confirma que React, Tailwind y Supabase funcionan. */
export function HomePage() {
  const { loading, status, refresh } = useSupabaseHealth()

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-bold tracking-tight">{APP_NAME}</h1>
        <p className="mt-2 text-slate-600">{APP_TAGLINE}</p>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">Estado de la conexión con Supabase</h2>
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 disabled:opacity-50"
          >
            {loading ? 'Verificando…' : 'Volver a verificar'}
          </button>
        </div>

        <div className="mt-4">
          {loading || !status ? (
            <p className="text-slate-500">Verificando conexión…</p>
          ) : (
            <HealthDetails status={status} />
          )}
        </div>
      </section>
    </div>
  )
}

function HealthDetails({ status }: { status: HealthStatus }) {
  switch (status.state) {
    case 'missing-env':
      return (
        <StatusBox tone="warning" title="Faltan variables de entorno">
          <p>
            No se encontraron: <code className="font-mono">{status.missing.join(', ')}</code>.
          </p>
          <p className="mt-1">
            Copia <code className="font-mono">.env.example</code> como <code className="font-mono">.env</code>,
            completa los valores y reinicia <code className="font-mono">npm run dev</code>.
          </p>
        </StatusBox>
      )
    case 'error':
      return (
        <StatusBox tone="error" title="No se pudo conectar">
          <p className="font-mono text-sm">{status.message}</p>
          {status.hint && <p className="mt-1">{status.hint}</p>}
        </StatusBox>
      )
    case 'ok':
      return (
        <StatusBox tone="success" title="Conectado correctamente">
          <ul className="list-inside list-disc space-y-1">
            <li>Tabla pública <code className="font-mono">recipes</code>: {status.recipesCount} registro(s).</li>
            <li>
              Sesión:{' '}
              {status.hasSession ? `activa (${status.userEmail ?? 'sin correo'})` : 'sin iniciar (normal por ahora)'}
            </li>
          </ul>
        </StatusBox>
      )
  }
}

const tones = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  error: 'border-red-200 bg-red-50 text-red-900',
} as const

function StatusBox({
  tone,
  title,
  children,
}: {
  tone: keyof typeof tones
  title: string
  children: ReactNode
}) {
  return (
    <div className={`rounded-lg border p-4 ${tones[tone]}`}>
      <p className="font-semibold">{title}</p>
      <div className="mt-2 text-sm">{children}</div>
    </div>
  )
}
