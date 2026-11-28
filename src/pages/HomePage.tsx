import { CalendarDays, ListChecks, ShoppingBasket, Sparkles, UtensilsCrossed, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge, Card, CardHeader, type Tone } from '@/components/ui'
import { formatLongDate, greetingFor } from '@/utils/date'

/**
 * Vista general PROVISIONAL.
 * Reproduce la distribución de la referencia con tarjetas vacías; cada una se
 * reemplazará por el componente real cuando se construya su módulo.
 */
export function HomePage() {
  // Fecha fija al montar la página (evita recalcularla en cada render).
  const [now] = useState(() => new Date())

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <CalendarDays aria-hidden />
            {formatLongDate(now)}
          </>
        }
        title={greetingFor(now)}
        description="Aquí tendrás el resumen tranquilo de lo que sucede hoy."
      />

      <div className="space-y-5">
        {/* Recomendación de SI (ancho completo) */}
        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div aria-hidden className="h-28 w-full shrink-0 rounded-item bg-cream sm:h-16 sm:w-20" />
          <div className="min-w-0 flex-1">
            <Badge tone="teal" icon={<Sparkles aria-hidden />}>
              Super Inteligencia · Hoy
            </Badge>
            <p className="mt-2 font-display text-lg leading-tight font-semibold">Recomendación del día</p>
            <p className="mt-1 text-xs text-muted">Aquí aparecerán las recomendaciones de SI. Módulo en preparación.</p>
          </div>
        </Card>

        {/* Columnas: agenda | tareas | (menú + compras) */}
        <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
          <PlaceholderCard title="Agenda de hoy" subtitle="Eventos y horarios clave" icon={CalendarDays} />
          <PlaceholderCard title="Tareas y rutinas" subtitle="Pendientes del día" icon={ListChecks} />
          <div className="space-y-5 md:col-span-2 md:grid md:grid-cols-2 md:gap-5 md:space-y-0 xl:col-span-1 xl:block xl:space-y-5">
            <PlaceholderCard title="Menú del día" subtitle="Planificación sin prisas" icon={UtensilsCrossed} iconTone="coral" />
            <PlaceholderCard title="Lista de compras" subtitle="Despensa y frescos" icon={ShoppingBasket} iconTone="coral" />
          </div>
        </div>
      </div>
    </>
  )
}

function PlaceholderCard({
  title,
  subtitle,
  icon: Icon,
  iconTone = 'teal',
}: {
  title: string
  subtitle: string
  icon: LucideIcon
  iconTone?: Tone
}) {
  return (
    <Card>
      <CardHeader title={title} subtitle={subtitle} icon={<Icon />} iconTone={iconTone} />
      <div className="flex h-28 items-center justify-center rounded-item border border-dashed border-line text-xs text-muted">
        Módulo en preparación
      </div>
    </Card>
  )
}
