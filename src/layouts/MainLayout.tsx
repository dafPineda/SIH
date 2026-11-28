import type { ReactNode } from 'react'
import { APP_NAME } from '@/config/app'

/** Estructura base de la app: encabezado + contenido. Aquí se agregará la navegación. */
export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center px-4 py-4">
          <span className="text-lg font-semibold">{APP_NAME}</span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10">{children}</main>
    </div>
  )
}
