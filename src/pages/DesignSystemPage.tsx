import { CalendarDays, Clock, ExternalLink, ListChecks, MapPin, Plus, RefreshCw, ShoppingBasket, Sparkles } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import {
  AddButton,
  Badge,
  Button,
  Card,
  CardHeader,
  Checkbox,
  Chip,
  IconButton,
  ListItem,
  MemberDot,
  SegmentedControl,
  TextInput,
  type Tone,
} from '@/components/ui'

/**
 * Página de desarrollo con todos los componentes y tokens. Ruta: /diseno
 * Los datos son ejemplos estáticos tomados de la referencia visual.
 */
export function DesignSystemPage() {
  const [period, setPeriod] = useState<'today' | 'week'>('today')
  const [filter, setFilter] = useState('Todos')

  return (
    <>
      <PageHeader
        eyebrow="Solo desarrollo"
        title="Sistema de diseño"
        description="Colores, tipografía y componentes reutilizables de la app."
        actions={
          <>
            <SegmentedControl
              label="Periodo"
              value={period}
              onChange={setPeriod}
              options={[
                { value: 'today', label: 'Hoy' },
                { value: 'week', label: 'Semana' },
              ]}
            />
            <Button variant="accent" icon={<Plus aria-hidden />}>
              Agregar
            </Button>
          </>
        }
      />

      <div className="space-y-10">
        <Section title="Paleta" description="Colores de la referencia. No modificar.">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Swatch name="cream" hex="#F6E7DD" className="bg-cream" />
            <Swatch name="blush" hex="#FBBCB0" className="bg-blush" />
            <Swatch name="coral" hex="#F26A6A" className="bg-coral" />
            <Swatch name="teal" hex="#44979A" className="bg-teal" />
            <Swatch name="mint" hex="#63B9A7" className="bg-mint" />
            <Swatch name="sage" hex="#B4E0B9" className="bg-sage" />
          </div>
        </Section>

        <Section title="Tonos accesibles" description="Solo detrás de texto blanco o como color de texto pequeño (contraste ≥ 4.5:1).">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Swatch name="teal-dark" hex="#3A8184" className="bg-teal-dark" />
            <Swatch name="coral-dark" hex="#C05454" className="bg-coral-dark" />
            <Swatch name="mint-dark" hex="#3A8273" className="bg-mint-dark" />
            <Swatch name="ink" hex="#1E2A2B" className="bg-ink" />
            <Swatch name="muted" hex="#667273" className="bg-muted" />
            <Swatch name="line" hex="#E6EBEA" className="bg-line" />
          </div>
        </Section>

        <Section title="Tipografía" description="Fraunces (títulos) + Plus Jakarta Sans (interfaz). Aproximaciones a la referencia.">
          <Card className="space-y-3">
            <p className="text-xs font-medium text-teal-ink">Eyebrow · 12px · teal-ink</p>
            <p className="font-display text-display leading-tight font-bold">Título de página · 34px</p>
            <p className="font-display text-lg font-semibold">Título de tarjeta · 18px</p>
            <p className="text-sm">Texto normal · 14px · Plus Jakarta Sans</p>
            <p className="text-xs text-muted">Texto secundario · 12px · muted</p>
            <p className="text-2xs font-bold tracking-[0.12em] text-muted uppercase">Encabezado de sección · 11px</p>
          </Card>
        </Section>

        <Section title="Botones">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="accent" icon={<Plus aria-hidden />}>
              Agregar
            </Button>
            <Button>Principal</Button>
            <Button variant="secondary" size="sm" icon={<ExternalLink aria-hidden />}>
              Ver en Instagram
            </Button>
            <Button variant="secondary" size="sm" icon={<ShoppingBasket aria-hidden />}>
              + Compras
            </Button>
            <Button variant="outline">Contorno</Button>
            <Button variant="ghost">Fantasma</Button>
            <IconButton label="Actualizar" size="sm">
              <RefreshCw />
            </IconButton>
            <IconButton label="Añadir a la lista" variant="mint">
              <Plus />
            </IconButton>
            <Button disabled>Deshabilitado</Button>
          </div>
        </Section>

        <Section title="Etiquetas, filtros e integrantes">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge tone="teal" icon={<Sparkles aria-hidden />}>
                Super Inteligencia · Hoy
              </Badge>
              <Badge tone="coral">Receta de Instagram</Badge>
              {MEMBERS.map((m) => (
                <Badge key={m.name} tone={m.tone}>
                  {m.name}
                </Badge>
              ))}
              <Badge tone="teal" shape="pill">
                4 eventos
              </Badge>
              <Badge tone="coral" shape="pill">
                3 pendientes
              </Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              {['Todos', ...MEMBERS.map((m) => m.name)].map((name) => (
                <Chip key={name} selected={filter === name} tone={MEMBERS.find((m) => m.name === name)?.tone} onClick={() => setFilter(name)}>
                  {name}
                </Chip>
              ))}
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              {MEMBERS.map((m) => (
                <span key={m.name} className="inline-flex items-center gap-2">
                  <MemberDot tone={m.tone} />
                  {m.name}
                </span>
              ))}
            </div>
          </div>
        </Section>

        <Section title="Tarjetas y listas" description="Composición de ejemplo con datos estáticos.">
          <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
            <Card>
              <CardHeader
                title="Agenda de hoy"
                subtitle="Eventos y horarios clave"
                icon={<CalendarDays />}
                aside={
                  <Badge tone="teal" shape="pill">
                    2 eventos
                  </Badge>
                }
              />
              <div className="space-y-2.5">
                <EventExample tone="sage" member="Mateo" time="10:30" title="Práctica de fútbol juvenil" place="Campo Norte" />
                <EventExample tone="coral" member="Sofía" time="12:15" title="Control pediátrico anual" place="Clínica Bienestar" />
                <AddButton>Agendar nuevo evento</AddButton>
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Tareas y rutinas"
                subtitle="Responsabilidades compartidas"
                icon={<ListChecks />}
                aside={
                  <Badge tone="teal" shape="pill">
                    1/3 listas
                  </Badge>
                }
              />
              <div className="space-y-2">
                <ListItem className="flex items-center justify-between gap-2">
                  <Checkbox label="Regar las plantas del patio" defaultChecked />
                  <Badge tone="coral">Sofía</Badge>
                </ListItem>
                <ListItem className="flex items-center justify-between gap-2">
                  <Checkbox label="Ordenar mochila y uniforme" />
                  <Badge tone="sage">Mateo</Badge>
                </ListItem>
                <ListItem className="flex items-center justify-between gap-2">
                  <Checkbox label="Revisar presupuesto del mes" />
                  <Badge tone="teal">Carlos</Badge>
                </ListItem>
                <AddButton>Añadir tarea</AddButton>
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Lista de compras"
                subtitle="Despensa y frescos"
                icon={<ShoppingBasket />}
                iconTone="coral"
                aside={
                  <Badge tone="coral" shape="pill">
                    2 pendientes
                  </Badge>
                }
              />
              <form className="mb-3 flex gap-2" onSubmit={(e) => e.preventDefault()}>
                <TextInput placeholder="Ej. fresas, leche de avena…" aria-label="Nuevo artículo" />
                <IconButton label="Añadir a la lista" variant="mint" type="submit">
                  <Plus />
                </IconButton>
              </form>
              <div className="space-y-3 px-1">
                <Checkbox label="Manzanas y plátanos" />
                <Checkbox label="Pan de masa madre" defaultChecked />
                <Checkbox label="Yogurt natural y avena" />
              </div>
            </Card>
          </div>
        </Section>
      </div>
    </>
  )
}

const MEMBERS: { name: string; tone: Tone }[] = [
  { name: 'Sofía', tone: 'coral' },
  { name: 'Carlos', tone: 'teal' },
  { name: 'Lucía', tone: 'mint' },
  { name: 'Mateo', tone: 'sage' },
]

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Swatch({ name, hex, className }: { name: string; hex: string; className: string }) {
  return (
    <div className="overflow-hidden rounded-item border border-line bg-surface">
      <div className={`h-16 ${className}`} />
      <div className="px-3 py-2">
        <p className="text-xs font-semibold">{name}</p>
        <p className="font-mono text-2xs text-muted">{hex}</p>
      </div>
    </div>
  )
}

function EventExample({ tone, member, time, title, place }: { tone: Tone; member: string; time: string; title: string; place: string }) {
  return (
    <ListItem accent={tone} muted>
      <div className="flex items-center gap-2 text-2xs text-muted">
        <Badge tone={tone}>{member}</Badge>
        <span className="inline-flex items-center gap-1">
          <Clock aria-hidden className="size-3" />
          {time}
        </span>
      </div>
      <p className="mt-1.5 text-sm font-semibold">{title}</p>
      <p className="mt-0.5 inline-flex items-center gap-1 text-2xs text-muted">
        <MapPin aria-hidden className="size-3" />
        {place}
      </p>
    </ListItem>
  )
}
