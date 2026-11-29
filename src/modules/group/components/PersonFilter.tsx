import { Chip, MemberDot } from '@/components/ui'
import { cn } from '@/utils/cn'
import { useGroup } from '../context'
import type { PersonFilterValue } from '../types'

/** Filtro "Todos / Yo / Ana / Carlos…". Solo se muestra si la persona está en un grupo. */
export function PersonFilter({ value, onChange, className }: { value: PersonFilterValue; onChange: (value: PersonFilterValue) => void; className?: string }) {
  const { group, members, userId, memberInfo } = useGroup()
  if (!group) return null
  // La persona con sesión primero ("Yo"), luego el resto por orden de ingreso.
  const ordered = [...members].sort((a, b) => Number(b.user_id === userId) - Number(a.user_id === userId))
  return (
    <div role="group" aria-label="Ver de" className={cn('flex flex-wrap items-center gap-1.5', className)}>
      <span className="mr-1 text-2xs font-semibold tracking-[0.08em] text-muted uppercase">Ver de</span>
      <Chip selected={value === 'all'} onClick={() => onChange('all')}>
        Todos
      </Chip>
      {ordered.map((m) => {
        const info = memberInfo(m.user_id)
        return (
          <Chip key={m.user_id} selected={value === m.user_id} onClick={() => onChange(m.user_id)} className="gap-1.5">
            <MemberDot tone={info?.tone ?? 'neutral'} className="size-2" />
            {m.user_id === userId ? 'Yo' : m.display_name}
          </Chip>
        )
      })}
    </div>
  )
}
