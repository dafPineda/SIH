import { Badge, MemberDot } from '@/components/ui'
import { useGroup } from '../context'

/**
 * Etiqueta de integrante: punto de color + nombre ("Tú" si es la persona con sesión).
 * No muestra nada si la persona no está en el grupo.
 */
export function MemberTag({ userId, prefix, className }: { userId: string | null | undefined; prefix?: string; className?: string }) {
  const info = useGroup().memberInfo(userId)
  if (!info) return null
  return (
    <Badge tone="neutral" className={className}>
      <MemberDot tone={info.tone} className="size-2" />
      {prefix && <span className="font-normal">{prefix}</span>}
      {info.isMe ? 'Tú' : info.name}
    </Badge>
  )
}
