import { CircleAlert, CircleCheck, Database, RefreshCw, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, Card, CardHeader } from '@/components/ui'
import { useSupabaseHealth } from '@/hooks/useSupabaseHealth'
import type { HealthStatus } from '@/services/supabase'
import { cn } from '@/utils/cn'

/** Página de desarrollo: comprueba la conexión con Supabase. Ruta: /estado */
export function ConnectionStatusPage() {
  const { loading, status, refresh } = useSupabaseHealth()

  return (
    <>
      <PageHeader title="Estado de conexión" description="Comprueba que la app puede comunicarse con Supabase." />

      <Card className="max-w-2xl">
        <CardHeader
          title="Supabase"
          subtitle="Variables de entorno, tablas y sesión"
          icon={<Database />}
          aside={
            <Button variant="outline" size="sm" icon={<RefreshCw aria-hidden />} onClick={refresh} disabled={loading}>
              {loading ? 'Verificando…' : 'Volver a verificar'}
            </Button>
          }
        />
        {loading || !status ? <p className="text-sm text-muted">Verificando conexión…</p> : <HealthDetails status={status} />}
      </Card>
    </>
  )
}

function HealthDetails({ status }: { status: HealthStatus }) {
  switch (status.state) {
    case 'missing-env':
      return (
        <StatusBox tone="warning" title="Faltan variables de entorno">
          <p>
            No se encontraron: <Code>{status.missing.join(', ')}</Code>.
          </p>
          <p className="mt-1">
            Copia <Code>.env.example</Code> como <Code>.env</Code>, completa los valores y reinicia <Code>npm run dev</Code>.
          </p>
        </StatusBox>
      )
    case 'error':
      return (
        <StatusBox tone="error" title="No se pudo conectar">
          <p className="font-mono text-xs">{status.message}</p>
          {status.hint && <p className="mt-1">{status.hint}</p>}
        </StatusBox>
      )
    case 'ok':
      return (
        <StatusBox tone="success" title="Conectado correctamente">
          <ul className="list-inside list-disc space-y-1">
            <li>
              Tabla pública <Code>recipes</Code>: {status.recipesCount} registro(s).
            </li>
            <li>Sesión: {status.hasSession ? `activa (${status.userEmail ?? 'sin correo'})` : 'sin iniciar (normal por ahora)'}</li>
          </ul>
        </StatusBox>
      )
  }
}

const tones = {
  success: { box: 'border-mint/40 bg-mint-soft text-mint-ink', icon: CircleCheck },
  warning: { box: 'border-blush bg-blush-soft text-blush-ink', icon: TriangleAlert },
  error: { box: 'border-coral/40 bg-coral-soft text-coral-ink', icon: CircleAlert },
} as const

function StatusBox({ tone, title, children }: { tone: keyof typeof tones; title: string; children: ReactNode }) {
  const { box, icon: Icon } = tones[tone]
  return (
    <div className={cn('flex gap-3 rounded-item border p-4', box)}>
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        <div className="mt-1.5 text-sm">{children}</div>
      </div>
    </div>
  )
}

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded bg-white/70 px-1 font-mono text-xs">{children}</code>
}
