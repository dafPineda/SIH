import { Check, Copy, Crown, KeyRound, LogOut, Plus, Trash2, UserMinus, Users } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge, Button, Card, CardHeader, ConfirmDialog, Field, IconButton, InlineAlert, MemberDot, Select, Spinner, TextInput } from '@/components/ui'
import { getErrorMessage } from '@/services/supabase'
import { ROLES, roleLabel } from './constants'
import { useGroup } from './context'
import type { GroupMember, GroupRole } from './types'

type Pending = { kind: 'remove'; member: GroupMember } | { kind: 'leave' } | { kind: 'delete' }

/** Modo comunidad: crear o unirse a un grupo, roles e invitación. Ruta: /grupo */
export function GroupPage() {
  const g = useGroup()

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Users aria-hidden />
            Modo comunidad
          </>
        }
        title={g.group ? g.group.name : 'Mi grupo'}
        description="Comparte tareas y agenda con tu familia o con quienes vives, y asigna pendientes a cada quien."
      />

      {g.state.status === 'loading' && <Spinner label="Cargando grupo…" />}
      {g.state.status === 'unavailable' && (
        <InlineAlert tone="error" title="Falta crear las tablas del modo comunidad">
          Ejecuta supabase/groups.sql en el SQL Editor de Supabase (ver SUPABASE_SETUP.md).
        </InlineAlert>
      )}
      {g.state.status === 'error' && (
        <InlineAlert
          tone="error"
          title="No se pudo cargar el grupo"
          action={
            <Button variant="outline" size="sm" onClick={g.reload}>
              Reintentar
            </Button>
          }
        >
          {g.state.message}
        </InlineAlert>
      )}
      {g.state.status === 'ready' && (g.group ? <GroupDetails /> : <NoGroup />)}
    </>
  )
}

// ---------------------------------------------------------------------------
// Sin grupo: crear uno o unirse con código
// ---------------------------------------------------------------------------

function NoGroup() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
        <CreateGroupCard />
        <JoinGroupCard />
      </div>
      <RolesCard />
    </div>
  )
}

function useSubmit(action: (value: string) => Promise<void>, validate: (value: string) => string | null) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const clean = value.trim()
    const problem = validate(clean)
    setError(problem)
    if (problem) return
    setSaving(true)
    try {
      await action(clean)
    } catch (err) {
      setError(getErrorMessage(err))
      setSaving(false)
    }
  }
  return { value, setValue, error, saving, onSubmit }
}

function CreateGroupCard() {
  const id = useId()
  const { create } = useGroup()
  const f = useSubmit(create, (v) => (!v ? 'Escribe un nombre para el grupo.' : v.length > 80 ? 'Máximo 80 caracteres.' : null))
  return (
    <Card>
      <CardHeader title="Crear un grupo" subtitle="Serás quien administra: invitas y asignas los roles" icon={<Plus />} iconTone="coral" />
      <form noValidate onSubmit={f.onSubmit} className="space-y-4">
        <Field label="Nombre del grupo" htmlFor={id} error={f.error ?? undefined}>
          <TextInput id={id} value={f.value} onChange={(e) => f.setValue(e.target.value)} maxLength={80} placeholder="Ej. Familia López, Depa 302" aria-invalid={!!f.error} />
        </Field>
        <Button type="submit" variant="accent" disabled={f.saving}>
          {f.saving ? 'Creando…' : 'Crear grupo'}
        </Button>
      </form>
    </Card>
  )
}

function JoinGroupCard() {
  const id = useId()
  const { join } = useGroup()
  const f = useSubmit(join, (v) => (v.replace(/[^a-z0-9]/gi, '').length < 6 ? 'Escribe el código que te compartieron.' : null))
  return (
    <Card>
      <CardHeader title="Unirme a un grupo" subtitle="Pide el código a quien creó el grupo" icon={<KeyRound />} />
      <form noValidate onSubmit={f.onSubmit} className="space-y-4">
        <Field label="Código de invitación" htmlFor={id} error={f.error ?? undefined}>
          <TextInput
            id={id}
            value={f.value}
            onChange={(e) => f.setValue(e.target.value.toUpperCase())}
            maxLength={16}
            placeholder="Ej. K7MX4QPA"
            autoComplete="off"
            className="font-semibold tracking-[0.15em] uppercase"
            aria-invalid={!!f.error}
          />
        </Field>
        <Button type="submit" disabled={f.saving}>
          {f.saving ? 'Uniéndome…' : 'Unirme'}
        </Button>
      </form>
    </Card>
  )
}

function RolesCard() {
  return (
    <Card>
      <CardHeader title="¿Cómo funciona?" icon={<Users />} iconTone="mint" />
      <ul className="grid grid-cols-1 gap-3 text-sm md:grid-cols-3">
        <li className="rounded-item bg-canvas p-3">
          <p className="flex items-center gap-1.5 font-semibold text-ink">
            <Crown aria-hidden className="size-4 text-coral-ink" /> Quien crea el grupo
          </p>
          <p className="mt-1 text-xs text-muted">Comparte el código de invitación y decide el rol de cada integrante.</p>
        </li>
        {ROLES.map((r) => (
          <li key={r.value} className="rounded-item bg-canvas p-3">
            <p className="font-semibold text-ink">{r.label}</p>
            <p className="mt-1 text-xs text-muted">{r.description}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">Las tareas y eventos que compartas con el grupo los verán todos; lo que no compartas sigue siendo privado.</p>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// Con grupo: integrantes, roles, invitación
// ---------------------------------------------------------------------------

function GroupDetails() {
  const g = useGroup()
  const [pending, setPending] = useState<Pending | null>(null)
  const [busy, setBusy] = useState(false)
  const [dialogError, setDialogError] = useState<string | null>(null)
  const [roleError, setRoleError] = useState<string | null>(null)

  if (!g.group) return null
  const ownerId = g.group.created_by

  async function confirm() {
    if (!pending) return
    setBusy(true)
    setDialogError(null)
    try {
      if (pending.kind === 'remove') await g.removeMember(pending.member.user_id)
      else if (pending.kind === 'leave') await g.leave()
      else await g.remove()
      setPending(null)
    } catch (err) {
      setDialogError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function changeRole(member: GroupMember, role: GroupRole) {
    setRoleError(null)
    try {
      await g.setRole(member.user_id, role)
    } catch (err) {
      setRoleError(`No se pudo cambiar el rol de ${member.display_name}: ${getErrorMessage(err)}`)
    }
  }

  const ask = (p: Pending) => {
    setDialogError(null)
    setPending(p)
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2" aria-label="Integrantes">
          <CardHeader
            title="Integrantes"
            subtitle={`${g.members.length} ${g.members.length === 1 ? 'persona' : 'personas'}`}
            icon={<Users />}
          />
          {roleError && (
            <InlineAlert tone="error" className="mb-3">
              {roleError}
            </InlineAlert>
          )}
          <ul className="space-y-2">
            {g.members.map((m) => {
              const info = g.memberInfo(m.user_id)
              const isOwnerRow = m.user_id === ownerId
              const editable = g.isOwner && !isOwnerRow
              return (
                <li key={m.user_id} aria-label={m.display_name} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-item border border-line px-3 py-2.5">
                  <MemberDot tone={info?.tone ?? 'neutral'} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold break-words text-ink">
                      {m.display_name}
                      {info?.isMe && <span className="font-normal text-muted"> (tú)</span>}
                    </p>
                    {isOwnerRow && (
                      <p className="mt-0.5 inline-flex items-center gap-1 text-2xs font-semibold text-coral-ink">
                        <Crown aria-hidden className="size-3" /> Creó el grupo
                      </p>
                    )}
                  </div>
                  {editable ? (
                    <div className="flex items-center gap-1">
                      <div className="w-44">
                        <Select aria-label={`Rol de ${m.display_name}`} value={m.role} onChange={(e) => changeRole(m, e.target.value as GroupRole)} className="h-9 text-xs">
                          {ROLES.map((r) => (
                            <option key={r.value} value={r.value}>
                              {r.label}
                            </option>
                          ))}
                        </Select>
                      </div>
                      <IconButton
                        label={`Quitar a ${m.display_name} del grupo`}
                        variant="ghost"
                        size="sm"
                        className="hover:bg-coral-soft hover:text-coral-ink"
                        onClick={() => ask({ kind: 'remove', member: m })}
                      >
                        <UserMinus />
                      </IconButton>
                    </div>
                  ) : (
                    <Badge tone={m.role === 'admin' ? 'teal' : 'neutral'}>{roleLabel(m.role)}</Badge>
                  )}
                </li>
              )
            })}
          </ul>
          {g.isOwner && g.members.length === 1 && (
            <p className="mt-3 text-xs text-muted">Aún estás solo en el grupo. Comparte el código de invitación para que se unan los demás.</p>
          )}
        </Card>

        <div className="space-y-5">
          <InviteCard code={g.group.invite_code} />
          <Card>
            <CardHeader title={g.isOwner ? 'Borrar el grupo' : 'Salir del grupo'} icon={g.isOwner ? <Trash2 /> : <LogOut />} iconTone="coral" />
            <p className="mb-4 text-xs text-muted">
              {g.isOwner
                ? 'Nadie pierde sus tareas ni eventos: vuelven a ser privados de quien los creó.'
                : 'Tus tareas y eventos vuelven a ser privados y se te quitan las tareas asignadas.'}
            </p>
            <Button variant="outline" icon={g.isOwner ? <Trash2 aria-hidden /> : <LogOut aria-hidden />} onClick={() => ask({ kind: g.isOwner ? 'delete' : 'leave' })}>
              {g.isOwner ? 'Borrar grupo' : 'Salir del grupo'}
            </Button>
          </Card>
        </div>
      </div>
      <RolesCard />

      <ConfirmDialog
        open={pending !== null}
        title={pending?.kind === 'remove' ? 'Quitar integrante' : pending?.kind === 'leave' ? 'Salir del grupo' : 'Borrar grupo'}
        message={
          pending?.kind === 'remove'
            ? `${pending.member.display_name} dejará de ver lo del grupo. Sus tareas y eventos vuelven a ser privados.`
            : pending?.kind === 'leave'
              ? `Dejarás de ver las tareas y la agenda de «${g.group.name}».`
              : `«${g.group.name}» se borrará para todos. Las tareas y eventos no se borran: quedan privados de quien los creó.`
        }
        confirmLabel={pending?.kind === 'remove' ? 'Quitar' : pending?.kind === 'leave' ? 'Salir' : 'Borrar grupo'}
        pending={busy}
        error={dialogError}
        onConfirm={confirm}
        onCancel={() => setPending(null)}
      />
    </div>
  )
}

function InviteCard({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }
  return (
    <Card>
      <CardHeader title="Invitar" subtitle="Comparte este código para que se unan" icon={<KeyRound />} />
      <div className="flex items-center gap-2">
        <output aria-label="Código de invitación" className="flex-1 rounded-control bg-canvas px-3 py-2 text-center font-display text-xl font-semibold tracking-[0.2em] text-ink">
          {code}
        </output>
        <IconButton label={copied ? 'Código copiado' : 'Copiar código'} onClick={copy}>
          {copied ? <Check /> : <Copy />}
        </IconButton>
      </div>
      <p className="mt-2 text-xs text-muted">Entran con el rol «Recibe tareas»; luego puedes cambiarlo.</p>
    </Card>
  )
}
