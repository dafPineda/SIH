import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import { BrandLogo } from '@/components/layout/BrandLogo'
import { Sidebar } from '@/components/layout/Sidebar'
import { APP_NAME } from '@/config/app'
import { cn } from '@/utils/cn'

/**
 * Estructura de la app:
 *   - >= 1024px (lg): barra lateral fija de 260px + contenido.
 *   - <  1024px: barra superior con botón de menú; la barra lateral se abre como panel.
 */
export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  // Cerrar el panel con Escape.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <div className="min-h-dvh bg-surface">
      {/* Barra lateral fija (escritorio) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-sidebar lg:block">
        <Sidebar />
      </aside>

      {/* Barra superior (móvil / tablet) */}
      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Abrir menú"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="-ml-2 inline-flex size-10 items-center justify-center rounded-control text-ink hover:bg-canvas"
        >
          <Menu className="size-5" aria-hidden />
        </button>
        <span className="inline-flex items-center gap-2 font-bold">
          <BrandLogo className="size-7" />
          {APP_NAME}
        </span>
      </header>

      {/* Panel deslizable (móvil / tablet) */}
      <div
        className={cn('fixed inset-0 z-40 lg:hidden', menuOpen ? 'visible' : 'invisible')}
        aria-hidden={!menuOpen}
      >
        <div
          onClick={closeMenu}
          className={cn('absolute inset-0 bg-ink/40 transition-opacity', menuOpen ? 'opacity-100' : 'opacity-0')}
        />
        <aside
          id="mobile-menu"
          aria-label="Menú"
          inert={!menuOpen}
          className={cn(
            'absolute inset-y-0 left-0 w-[min(85vw,var(--spacing-sidebar))] shadow-pop transition-transform duration-200',
            menuOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Cerrar menú"
            className="absolute top-5 right-3 z-10 inline-flex size-9 items-center justify-center rounded-control text-white hover:bg-white/10"
          >
            <X className="size-5" aria-hidden />
          </button>
          <Sidebar onNavigate={closeMenu} />
        </aside>
      </div>

      <main className="lg:pl-sidebar">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
