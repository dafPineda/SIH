import { Minus, Plus, SlidersHorizontal } from 'lucide-react'
import { Card, CardHeader, IconButton, SegmentedControl } from '@/components/ui'
import type { Preferences } from '../engine'

const PREP_OPTIONS = [
  { value: '20', label: '≤ 20 min' },
  { value: '45', label: '≤ 45 min' },
  { value: 'none', label: 'Sin límite' },
] as const

/** Personas y tiempo máximo de preparación. */
export function PreferencesCard({ prefs, onChange }: { prefs: Preferences; onChange: (prefs: Preferences) => void }) {
  const setPeople = (people: number) => onChange({ ...prefs, people: Math.min(20, Math.max(1, people)) })
  const prepValue = prefs.maxPrepMinutes === null ? 'none' : String(prefs.maxPrepMinutes)

  return (
    <Card>
      <CardHeader title="Preferencias" subtitle="La SI recalcula al instante" icon={<SlidersHorizontal />} />
      <div className="space-y-4">
        <div>
          <p id="people-label" className="mb-1.5 text-xs font-semibold">
            ¿Cuántas personas comen?
          </p>
          <div className="flex items-center gap-2" role="group" aria-labelledby="people-label">
            <IconButton label="Una persona menos" size="sm" onClick={() => setPeople(prefs.people - 1)} disabled={prefs.people <= 1}>
              <Minus />
            </IconButton>
            <output aria-live="polite" className="w-20 text-center text-sm font-semibold tabular-nums">
              {prefs.people} {prefs.people === 1 ? 'persona' : 'personas'}
            </output>
            <IconButton label="Una persona más" size="sm" onClick={() => setPeople(prefs.people + 1)} disabled={prefs.people >= 20}>
              <Plus />
            </IconButton>
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-xs font-semibold">Tiempo máximo de preparación</p>
          <SegmentedControl
            label="Tiempo máximo de preparación"
            value={prepValue}
            onChange={(v) => onChange({ ...prefs, maxPrepMinutes: v === 'none' ? null : Number(v) })}
            options={PREP_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          />
        </div>
      </div>
    </Card>
  )
}
