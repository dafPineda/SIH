import { Mail, Pencil, Phone, Trash2 } from 'lucide-react'
import { Card, IconButton } from '@/components/ui'
import { cn } from '@/utils/cn'
import type { Contact } from '../types'
import { avatarTone, initials, telHref } from '../utils'

const avatarBg = {
  blush: 'bg-blush-soft text-blush-ink',
  teal: 'bg-teal-soft text-teal-ink',
  mint: 'bg-mint-soft text-mint-ink',
  coral: 'bg-coral-soft text-coral-ink',
  sage: 'bg-sage-soft text-sage-ink',
  neutral: 'bg-canvas text-muted',
} as const

/** Tarjeta de contacto: avatar, nombre, relación y enlaces para llamar o escribir. */
export function ContactCard({ contact, onEdit, onDelete }: { contact: Contact; onEdit: () => void; onDelete: () => void }) {
  return (
    <Card className="flex flex-col p-4" aria-label={contact.name}>
      <div className="flex items-start gap-3">
        <span aria-hidden className={cn('inline-flex size-12 shrink-0 items-center justify-center rounded-full text-base font-semibold', avatarBg[avatarTone(contact.name)])}>
          {initials(contact.name)}
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <h2 className="font-display text-lg leading-tight font-semibold break-words">{contact.name}</h2>
          {contact.relationship && <p className="mt-0.5 text-xs font-medium text-teal-ink">{contact.relationship}</p>}
        </div>
        <div className="flex shrink-0 items-center">
          <IconButton label={`Editar a ${contact.name}`} variant="ghost" size="sm" onClick={onEdit}>
            <Pencil />
          </IconButton>
          <IconButton label={`Eliminar a ${contact.name}`} variant="ghost" size="sm" className="hover:bg-coral-soft hover:text-coral-ink" onClick={onDelete}>
            <Trash2 />
          </IconButton>
        </div>
      </div>

      <ul className="mt-4 space-y-2 text-sm">
        <li>
          <a href={telHref(contact.phone)} className="inline-flex items-center gap-2 text-ink hover:text-teal-ink hover:underline" aria-label={`Llamar a ${contact.name}: ${contact.phone}`}>
            <Phone aria-hidden className="size-4 text-muted" />
            <span className="tabular-nums">{contact.phone}</span>
          </a>
        </li>
        {contact.email && (
          <li>
            <a href={`mailto:${contact.email}`} className="inline-flex max-w-full items-center gap-2 text-ink hover:text-teal-ink hover:underline" aria-label={`Escribir a ${contact.name}: ${contact.email}`}>
              <Mail aria-hidden className="size-4 shrink-0 text-muted" />
              <span className="truncate">{contact.email}</span>
            </a>
          </li>
        )}
      </ul>
    </Card>
  )
}
