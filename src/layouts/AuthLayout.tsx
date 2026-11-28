import type { ReactNode } from 'react'
import { APP_NAME, APP_TAGLINE } from '@/config/app'

/** Estructura de las pantallas de acceso: marca a la izquierda (escritorio) y formulario. */
export function AuthLayout({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-surface lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="hidden flex-col justify-between bg-teal-dark p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <span aria-hidden className="size-9 rounded-control bg-white" />
          <div>
            <p className="text-base leading-tight font-bold">{APP_NAME}</p>
            <p className="text-xs text-white">{APP_TAGLINE}</p>
          </div>
        </div>
        <div>
          <p className="font-display text-3xl leading-tight font-semibold">Tu semana, en calma.</p>
          <p className="mt-3 max-w-sm text-sm text-white">
            Calendario, tareas, presupuesto, menú y lista de compras en un solo lugar, con recomendaciones de SI.
          </p>
        </div>
        <div aria-hidden className="flex gap-2">
          {['bg-cream', 'bg-blush', 'bg-coral', 'bg-mint', 'bg-sage'].map((c) => (
            <span key={c} className={`h-2 w-10 rounded-full ${c}`} />
          ))}
        </div>
      </aside>

      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span aria-hidden className="size-9 rounded-control bg-teal-dark" />
            <p className="text-base font-bold">{APP_NAME}</p>
          </div>
          <h1 className="font-display text-[1.75rem] leading-tight font-bold sm:text-display">{title}</h1>
          <p className="mt-2 text-sm text-muted">{description}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
