/**
 * Tonos de color compartidos por Badge, Chip, MemberDot, IconTile y ListItem.
 * También son los colores asignables a cada integrante.
 *
 * Las clases se escriben completas (no se arman con plantillas) para que
 * Tailwind las detecte al compilar.
 */
export type Tone = 'teal' | 'coral' | 'mint' | 'sage' | 'blush' | 'neutral'

export const TONES: Tone[] = ['teal', 'coral', 'mint', 'sage', 'blush', 'neutral']

/** Fondo suave + texto legible (etiquetas, chips inactivos). */
export const toneSoft: Record<Tone, string> = {
  teal: 'bg-teal-soft text-teal-ink',
  coral: 'bg-coral-soft text-coral-ink',
  mint: 'bg-mint-soft text-mint-ink',
  sage: 'bg-sage-soft text-sage-ink',
  blush: 'bg-blush-soft text-blush-ink',
  neutral: 'bg-canvas text-muted',
}

/** Color sólido de la paleta (puntos, bordes de acento). */
export const toneSolidBg: Record<Tone, string> = {
  teal: 'bg-teal',
  coral: 'bg-coral',
  mint: 'bg-mint',
  sage: 'bg-sage',
  blush: 'bg-blush',
  neutral: 'bg-subtle',
}

export const toneBorderLeft: Record<Tone, string> = {
  teal: 'border-l-teal',
  coral: 'border-l-coral',
  mint: 'border-l-mint',
  sage: 'border-l-sage',
  blush: 'border-l-blush',
  neutral: 'border-l-line',
}
