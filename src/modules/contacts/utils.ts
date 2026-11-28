import type { Tone } from '@/components/ui'

/** Iniciales para el avatar: "Dra. Ana Torres" -> "AT", "Carlos" -> "CA". */
export function initials(name: string): string {
  const words = name
    .replace(/^(dr|dra|prof|profa|lic|ing|sr|sra)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

const AVATAR_TONES: Tone[] = ['blush', 'teal', 'mint', 'coral', 'sage']

/** Color estable por contacto (siempre el mismo para el mismo nombre). */
export function avatarTone(name: string): Tone {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return AVATAR_TONES[hash % AVATAR_TONES.length]
}

/** Número para el enlace tel: (solo dígitos y "+"). */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

/** Teléfono válido: 7 a 15 dígitos; se permiten +, espacios, guiones y paréntesis. */
export function isValidPhone(phone: string): boolean {
  if (!/^[\d\s+()-]+$/.test(phone)) return false
  const digits = phone.replace(/\D/g, '').length
  return digits >= 7 && digits <= 15
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

/** Texto sin acentos y en minúsculas, para buscar. */
export function searchable(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}
