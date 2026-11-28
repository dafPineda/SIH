import {
  Activity,
  CalendarDays,
  LayoutDashboard,
  ListChecks,
  Palette,
  ShoppingBasket,
  Sparkles,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  /** Sección aún no construida: se muestra deshabilitada con la etiqueta "Pronto". */
  comingSoon?: boolean
}

export interface NavGroup {
  title: string
  items: NavItem[]
  /** Solo visible con `npm run dev`. */
  devOnly?: boolean
}

/**
 * Menú de la barra lateral. Al terminar un módulo: quita `comingSoon` y
 * registra su ruta en src/App.tsx.
 */
export const NAVIGATION: NavGroup[] = [
  {
    title: 'Espacios',
    items: [
      { label: 'Vista general', to: '/', icon: LayoutDashboard },
      { label: 'Calendario', to: '/calendario', icon: CalendarDays },
      { label: 'Tareas y rutinas', to: '/tareas', icon: ListChecks },
      { label: 'Lista de compras', to: '/compras', icon: ShoppingBasket, comingSoon: true },
      { label: 'Menú semanal', to: '/menu', icon: UtensilsCrossed, comingSoon: true },
      { label: 'Presupuesto', to: '/presupuesto', icon: Wallet },
      { label: 'SI Recomendadora', to: '/recomendaciones', icon: Sparkles },
    ],
  },
  {
    title: 'Desarrollo',
    devOnly: true,
    items: [
      { label: 'Estado de conexión', to: '/estado', icon: Activity },
      { label: 'Sistema de diseño', to: '/diseno', icon: Palette },
    ],
  },
]
