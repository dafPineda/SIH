import { Clock } from 'lucide-react'
import { Badge } from '@/components/ui'
import { toneBorderLeft } from '@/components/ui/tones'
import { cn } from '@/utils/cn'
import { getCategory } from '../constants'
import { formatTimeRange } from '../dates'
import type { CalendarEvent } from '../types'

/** Evento dentro de un día. Al hacer clic se abre para editar. */
export function EventCard({ event, onSelect }: { event: CalendarEvent; onSelect: (event: CalendarEvent) => void }) {
  const category = getCategory(event.category)
  return (
    <button
      type="button"
      onClick={() => onSelect(event)}
      className={cn(
        'block w-full rounded-item border border-l-[3px] border-line bg-canvas px-3 py-2.5 text-left transition-colors hover:bg-teal-soft/40',
        toneBorderLeft[category.tone],
      )}
    >
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Badge tone={category.tone}>{category.label}</Badge>
        <span className="inline-flex items-center gap-1 text-2xs text-muted">
          <Clock aria-hidden className="size-3" />
          {formatTimeRange(event.start_time, event.end_time)}
        </span>
      </span>
      <span className="mt-1.5 block text-sm leading-snug font-semibold break-words text-ink">{event.title}</span>
      {event.description && <span className="mt-0.5 line-clamp-2 block text-2xs break-words text-muted">{event.description}</span>}
    </button>
  )
}
