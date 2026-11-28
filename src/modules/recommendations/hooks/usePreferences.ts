import { useEffect, useState } from 'react'
import type { Preferences } from '../engine'

const KEY = 'si-recomendadora:preferencias'
const DEFAULTS: Preferences = { people: 4, maxPrepMinutes: null }

function read(): Preferences {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Preferences> | null
    if (!parsed) return DEFAULTS
    const people = Number.isInteger(parsed.people) && parsed.people! >= 1 && parsed.people! <= 20 ? parsed.people! : DEFAULTS.people
    const maxPrepMinutes = parsed.maxPrepMinutes === null || typeof parsed.maxPrepMinutes === 'number' ? (parsed.maxPrepMinutes ?? null) : null
    return { people, maxPrepMinutes }
  } catch {
    return DEFAULTS
  }
}

/** Preferencias del recomendador (personas y tiempo). Se recuerdan en este navegador. */
export function usePreferences() {
  const [prefs, setPrefs] = useState<Preferences>(read)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(prefs))
    } catch {
      // Sin almacenamiento disponible (modo privado): se usan los valores en memoria.
    }
  }, [prefs])
  return [prefs, setPrefs] as const
}
