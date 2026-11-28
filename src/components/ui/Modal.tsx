import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { IconButton } from './IconButton'

export interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  className?: string
}

/**
 * Ventana modal basada en <dialog> nativo: atrapa el foco, cierra con Escape
 * y al hacer clic fuera. El contenido solo se monta mientras está abierta,
 * así cada apertura empieza con el formulario limpio.
 */
export function Modal({ open, onClose, title, description, children, className }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      // Escape: el padre decide si se cierra (p. ej. no mientras se guarda).
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClose={() => open && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={cn(
        'm-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-card border border-line bg-surface p-0 text-ink shadow-pop',
        'backdrop:bg-ink/40',
        className,
      )}
    >
      {open && (
        <div className="p-5 sm:p-6">
          <header className="mb-5 flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="font-display text-xl leading-tight font-semibold">
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className="mt-1 text-xs text-muted">
                  {description}
                </p>
              )}
            </div>
            <IconButton label="Cerrar" variant="ghost" size="sm" onClick={onClose} className="-mt-1 -mr-1">
              <X />
            </IconButton>
          </header>
          {children}
        </div>
      )}
    </dialog>
  )
}
