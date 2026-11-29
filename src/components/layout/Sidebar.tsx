import { NavLink } from 'react-router'
import { APP_NAME, APP_TAGLINE } from '@/config/app'
import { NAVIGATION, type NavItem } from '@/config/navigation'
import { cn } from '@/utils/cn'
import { BrandLogo } from './BrandLogo'
import { UserMenu } from './UserMenu'

/**
 * Barra lateral verde azulado. Se usa fija en escritorio y dentro del panel
 * deslizable en pantallas pequeñas (ver AppShell).
 * Fondo en teal-dark (no teal) para que el texto blanco pequeño sea legible.
 */
export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const groups = NAVIGATION.filter((group) => !group.devOnly || import.meta.env.DEV)

  return (
    <div className="flex h-full flex-col bg-teal-dark text-white">
      <div className="flex items-center gap-3 px-5 pt-6 pb-8">
        <BrandLogo tile className="size-10" />
        <div className="min-w-0">
          <p className="truncate text-base leading-tight font-bold">{APP_NAME}</p>
          <p className="truncate text-xs text-white">{APP_TAGLINE}</p>
        </div>
      </div>

      <nav aria-label="Principal" className="flex-1 space-y-7 overflow-y-auto px-3 pb-6">
        {groups.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-2 text-2xs font-bold tracking-[0.12em] text-white uppercase">{group.title}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <SidebarLink item={item} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <UserMenu />
    </div>
  )
}

const linkBase = 'flex h-9 items-center gap-2.5 rounded-control px-2.5 text-[13px] font-medium [&_svg]:size-4 [&_svg]:shrink-0'

function SidebarLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const Icon = item.icon

  if (item.comingSoon) {
    return (
      <span aria-disabled className={cn(linkBase, 'cursor-default text-white/70')}>
        <Icon aria-hidden />
        <span className="flex-1 truncate">{item.label}</span>
        <span className="rounded-full bg-white/15 px-1.5 py-px text-[10px] font-semibold text-white">Pronto</span>
      </span>
    )
  }

  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(linkBase, 'transition-colors', isActive ? 'bg-white font-semibold text-teal-dark' : 'text-white hover:bg-white/10')
      }
    >
      <Icon aria-hidden />
      <span className="truncate">{item.label}</span>
    </NavLink>
  )
}
