import { Button } from './Button'
import { InlineAlert } from './InlineAlert'
import { Modal } from './Modal'

export interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  /** Muestra "Eliminando…" y deshabilita los botones. */
  pending?: boolean
  error?: string | null
  onConfirm: () => void
  onCancel: () => void
}

/** Confirmación para acciones destructivas (eliminar). */
export function ConfirmDialog({ open, title, message, confirmLabel = 'Eliminar', pending = false, error, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={() => !pending && onCancel()} title={title} className="max-w-md">
      <p className="text-sm text-muted">{message}</p>
      {error && (
        <InlineAlert tone="error" className="mt-4">
          {error}
        </InlineAlert>
      )}
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel} disabled={pending}>
          Cancelar
        </Button>
        <Button variant="accent" onClick={onConfirm} disabled={pending}>
          {pending ? 'Eliminando…' : confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
