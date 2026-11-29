-- =============================================================================
-- Modo comunidad: grupos (familia, roomies...), integrantes con rol,
-- tareas asignables y eventos compartidos en la agenda.
-- =============================================================================
-- Ejecutar DESPUÉS de schema.sql, en: SQL Editor -> New query -> Run.
-- Idempotente: se puede ejecutar varias veces sin duplicar nada.
--
-- Reglas:
--   * Cada persona pertenece como máximo a UN grupo.
--   * Quien crea el grupo es su dueño: comparte el código de invitación,
--     asigna el rol de cada integrante y puede quitar integrantes o borrar el grupo.
--   * Roles:  admin  -> "Administra tareas": puede asignar tareas a cualquiera
--                       del grupo y editar o borrar las tareas del grupo.
--             member -> "Recibe tareas": ve lo del grupo, crea sus propias
--                       tareas y marca como hechas las que le asignan.
--   * Una tarea o evento con group_id lo ven todos los integrantes.
--     Sin group_id sigue siendo privado (como hasta ahora).
--   * Entrar, salir y cambiar roles se hace SOLO con las funciones de abajo
--     (no hay INSERT/UPDATE/DELETE directo sobre groups ni group_members).
-- =============================================================================


-- -----------------------------------------------------------------------------
-- Tablas
-- -----------------------------------------------------------------------------
create table if not exists public.groups (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 1 and 80),
  invite_code  text not null unique check (invite_code ~ '^[A-Z0-9]{6,12}$'),
  created_by   uuid not null references auth.users (id) on delete cascade,
  created_at   timestamptz not null default now()
);

create table if not exists public.group_members (
  group_id      uuid not null references public.groups (id) on delete cascade,
  user_id       uuid not null references auth.users (id) on delete cascade,
  display_name  text not null check (char_length(display_name) between 1 and 60),
  role          text not null default 'member' check (role in ('admin', 'member')),
  joined_at     timestamptz not null default now(),
  primary key (group_id, user_id),
  -- Una persona, un grupo.
  constraint group_members_one_group_per_user unique (user_id)
);

-- Columnas nuevas en tablas existentes (si ya existen, no hace nada).
alter table public.tasks  add column if not exists group_id    uuid references public.groups (id) on delete set null;
alter table public.tasks  add column if not exists assigned_to uuid references auth.users (id) on delete set null;
alter table public.events add column if not exists group_id    uuid references public.groups (id) on delete set null;

create index if not exists tasks_group_idx       on public.tasks (group_id) where group_id is not null;
create index if not exists tasks_assigned_to_idx on public.tasks (assigned_to) where assigned_to is not null;
create index if not exists events_group_date_idx on public.events (group_id, event_date) where group_id is not null;


-- -----------------------------------------------------------------------------
-- Funciones auxiliares para RLS
-- -----------------------------------------------------------------------------
-- SECURITY DEFINER evita la recursión de RLS (group_members consultándose a sí
-- misma). search_path vacío evita secuestro de esquema.
create or replace function public.is_group_member(p_group uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.group_members
    where group_id = p_group and user_id = (select auth.uid())
  );
$$;

create or replace function public.is_group_admin(p_group uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.group_members
    where group_id = p_group and user_id = (select auth.uid()) and role = 'admin'
  );
$$;

create or replace function public.is_user_in_group(p_user uuid, p_group uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.group_members where group_id = p_group and user_id = p_user
  );
$$;


-- -----------------------------------------------------------------------------
-- Reglas de tareas compartidas (trigger)
-- -----------------------------------------------------------------------------
-- Lo que RLS no puede expresar por columna:
--   * Solo quien administra tareas asigna a OTRA persona, y esa persona debe ser del grupo.
--   * Quien no creó la tarea ni administra el grupo solo puede marcarla como hecha.
-- Las funciones de grupo (SECURITY DEFINER) y el SQL Editor no se ejecutan como
-- 'authenticated', así que sus limpiezas no pasan por estas validaciones.
create or replace function public.tasks_group_rules()
returns trigger language plpgsql set search_path = '' as $$
declare
  actor uuid := (select auth.uid());
begin
  -- Sin grupo no hay a quién asignar: solo puede quedar "sin responsable" o quien la creó.
  if new.group_id is null and new.assigned_to is distinct from new.user_id then
    new.assigned_to := null;
  end if;

  if current_user <> 'authenticated' or actor is null then
    return new;
  end if;

  if tg_op = 'UPDATE' then
    if new.user_id <> old.user_id then
      raise exception 'No se puede cambiar quién creó la tarea.';
    end if;
    if actor <> old.user_id and not (old.group_id is not null and public.is_group_admin(old.group_id)) then
      if (new.title, new.description, new.category, new.due_date, new.group_id, new.assigned_to)
         is distinct from
         (old.title, old.description, old.category, old.due_date, old.group_id, old.assigned_to) then
        raise exception 'Solo puedes marcar como hecha esta tarea. Para cambiarla, pide ayuda a quien la creó o administra las tareas.';
      end if;
    end if;
  end if;

  if new.group_id is not null
     and (tg_op = 'INSERT' or new.group_id is distinct from old.group_id)
     and not public.is_group_member(new.group_id) then
    raise exception 'No perteneces a ese grupo.';
  end if;

  if new.assigned_to is not null
     and new.assigned_to <> actor
     and (tg_op = 'INSERT' or new.assigned_to is distinct from old.assigned_to) then
    if not public.is_group_admin(new.group_id) then
      raise exception 'Solo quien administra las tareas del grupo puede asignarlas a otra persona.';
    end if;
    if not public.is_user_in_group(new.assigned_to, new.group_id) then
      raise exception 'Esa persona no está en el grupo.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists tasks_group_rules on public.tasks;
create trigger tasks_group_rules
  before insert or update on public.tasks
  for each row execute function public.tasks_group_rules();


-- -----------------------------------------------------------------------------
-- Funciones que usa la app (RPC)
-- -----------------------------------------------------------------------------
-- Deja las tareas y eventos de una persona fuera del grupo (vuelven a ser privados)
-- y quita las asignaciones que tenía dentro del grupo. Uso interno.
create or replace function public._group_detach_user(p_group uuid, p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.tasks set assigned_to = null
    where group_id = p_group and assigned_to = p_user and user_id <> p_user;
  update public.tasks set group_id = null
    where group_id = p_group and user_id = p_user;
  update public.events set group_id = null
    where group_id = p_group and user_id = p_user;
  delete from public.group_members where group_id = p_group and user_id = p_user;
end;
$$;

create or replace function public._clean_display_name(p_name text)
returns text language sql immutable set search_path = '' as $$
  select coalesce(nullif(left(btrim(coalesce(p_name, '')), 60), ''), 'Integrante');
$$;

-- Crea un grupo y deja a quien lo crea como dueño con rol "admin". Devuelve el id.
create or replace function public.create_group(p_name text, p_display_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  clean_name text := btrim(coalesce(p_name, ''));
  alphabet constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; -- sin 0/O ni 1/I/L
  code text;
  new_id uuid;
begin
  if me is null then raise exception 'Inicia sesión para crear un grupo.'; end if;
  if char_length(clean_name) not between 1 and 80 then
    raise exception 'El nombre del grupo debe tener entre 1 y 80 caracteres.';
  end if;
  if exists (select 1 from public.group_members where user_id = me) then
    raise exception 'Ya perteneces a un grupo. Sal de él antes de crear otro.';
  end if;

  loop
    code := '';
    for i in 1..8 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.groups where invite_code = code);
  end loop;

  insert into public.groups (name, invite_code, created_by) values (clean_name, code, me)
    returning id into new_id;
  insert into public.group_members (group_id, user_id, display_name, role)
    values (new_id, me, public._clean_display_name(p_display_name), 'admin');
  return new_id;
end;
$$;

-- Se une con el código de invitación. Entra con rol "member". Devuelve el id del grupo.
create or replace function public.join_group(p_code text, p_display_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  target uuid;
begin
  if me is null then raise exception 'Inicia sesión para unirte a un grupo.'; end if;
  if exists (select 1 from public.group_members where user_id = me) then
    raise exception 'Ya perteneces a un grupo. Sal de él antes de unirte a otro.';
  end if;
  select id into target from public.groups
    where invite_code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if target is null then
    raise exception 'Ese código no corresponde a ningún grupo. Revísalo e inténtalo de nuevo.';
  end if;
  insert into public.group_members (group_id, user_id, display_name, role)
    values (target, me, public._clean_display_name(p_display_name), 'member');
  return target;
end;
$$;

-- Solo el dueño cambia roles (y no el suyo, que siempre es "admin").
create or replace function public.set_member_role(p_user uuid, p_role text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  g uuid;
begin
  select id into g from public.groups where created_by = me;
  if g is null then raise exception 'Solo quien creó el grupo puede cambiar los roles.'; end if;
  if p_user = me then raise exception 'Quien creó el grupo siempre administra las tareas.'; end if;
  if p_role not in ('admin', 'member') then raise exception 'Rol no válido.'; end if;
  update public.group_members set role = p_role where group_id = g and user_id = p_user;
  if not found then raise exception 'Esa persona no está en el grupo.'; end if;
end;
$$;

-- El dueño quita a un integrante.
create or replace function public.remove_group_member(p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  g uuid;
begin
  select id into g from public.groups where created_by = me;
  if g is null then raise exception 'Solo quien creó el grupo puede quitar integrantes.'; end if;
  if p_user = me then raise exception 'Para salir, borra el grupo.'; end if;
  if not public.is_user_in_group(p_user, g) then raise exception 'Esa persona no está en el grupo.'; end if;
  perform public._group_detach_user(g, p_user);
end;
$$;

-- Un integrante (que no es el dueño) sale del grupo.
create or replace function public.leave_group()
returns void language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  g uuid;
begin
  select group_id into g from public.group_members where user_id = me;
  if g is null then raise exception 'No perteneces a ningún grupo.'; end if;
  if exists (select 1 from public.groups where id = g and created_by = me) then
    raise exception 'Creaste este grupo: en lugar de salir, bórralo.';
  end if;
  perform public._group_detach_user(g, me);
end;
$$;

-- El dueño borra el grupo. Las tareas y eventos NO se borran: vuelven a ser
-- privados de quien los creó (y se quitan las asignaciones a otras personas).
create or replace function public.delete_group()
returns void language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  g uuid;
begin
  select id into g from public.groups where created_by = me;
  if g is null then raise exception 'Solo quien creó el grupo puede borrarlo.'; end if;
  update public.tasks set group_id = null where group_id = g;   -- el trigger limpia assigned_to
  update public.events set group_id = null where group_id = g;
  delete from public.groups where id = g;                       -- borra integrantes en cascada
end;
$$;


-- -----------------------------------------------------------------------------
-- Permisos de la Data API
-- -----------------------------------------------------------------------------
revoke all on public.groups, public.group_members from anon, authenticated;
grant select on public.groups, public.group_members to authenticated;

revoke all on function public.is_group_member(uuid), public.is_group_admin(uuid),
  public.is_user_in_group(uuid, uuid), public._group_detach_user(uuid, uuid),
  public._clean_display_name(text), public.create_group(text, text), public.join_group(text, text),
  public.set_member_role(uuid, text), public.remove_group_member(uuid), public.leave_group(),
  public.delete_group()
  from public, anon;
grant execute on function public.is_group_member(uuid), public.is_group_admin(uuid),
  public.is_user_in_group(uuid, uuid), public.create_group(text, text), public.join_group(text, text),
  public.set_member_role(uuid, text), public.remove_group_member(uuid), public.leave_group(),
  public.delete_group()
  to authenticated;
-- _group_detach_user y _clean_display_name son internas: sin permiso para la app.
revoke all on function public._group_detach_user(uuid, uuid), public._clean_display_name(text) from authenticated;


-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.groups        enable row level security;
alter table public.group_members enable row level security;

drop policy if exists "groups_select_member" on public.groups;
create policy "groups_select_member" on public.groups
  for select to authenticated
  using (public.is_group_member(id));

drop policy if exists "group_members_select_same_group" on public.group_members;
create policy "group_members_select_same_group" on public.group_members
  for select to authenticated
  using (public.is_group_member(group_id));

-- tasks: se reemplazan las políticas "own" de schema.sql por unas que también
-- abren lo compartido con el grupo y lo asignado a la persona.
drop policy if exists "tasks_select_own" on public.tasks;
drop policy if exists "tasks_select_own_or_group" on public.tasks;
create policy "tasks_select_own_or_group" on public.tasks
  for select to authenticated
  using (
    (select auth.uid()) = user_id
    or (select auth.uid()) = assigned_to
    or (group_id is not null and public.is_group_member(group_id))
  );

drop policy if exists "tasks_insert_own" on public.tasks;
create policy "tasks_insert_own" on public.tasks
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- Qué columnas puede cambiar cada quien lo decide el trigger tasks_group_rules.
drop policy if exists "tasks_update_own" on public.tasks;
drop policy if exists "tasks_update_own_or_group" on public.tasks;
create policy "tasks_update_own_or_group" on public.tasks
  for update to authenticated
  using (
    (select auth.uid()) = user_id
    or (select auth.uid()) = assigned_to
    or (group_id is not null and public.is_group_member(group_id))
  )
  with check (
    (select auth.uid()) = user_id
    or (select auth.uid()) = assigned_to
    or (group_id is not null and public.is_group_member(group_id))
  );

drop policy if exists "tasks_delete_own" on public.tasks;
drop policy if exists "tasks_delete_own_or_admin" on public.tasks;
create policy "tasks_delete_own_or_admin" on public.tasks
  for delete to authenticated
  using (
    (select auth.uid()) = user_id
    or (group_id is not null and public.is_group_admin(group_id))
  );

-- events: todos los del grupo ven lo compartido; solo quien lo creó lo cambia.
drop policy if exists "events_select_own" on public.events;
drop policy if exists "events_select_own_or_group" on public.events;
create policy "events_select_own_or_group" on public.events
  for select to authenticated
  using (
    (select auth.uid()) = user_id
    or (group_id is not null and public.is_group_member(group_id))
  );

drop policy if exists "events_insert_own" on public.events;
create policy "events_insert_own" on public.events
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and (group_id is null or public.is_group_member(group_id))
  );

drop policy if exists "events_update_own" on public.events;
create policy "events_update_own" on public.events
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (group_id is null or public.is_group_member(group_id))
  );

-- events_delete_own (de schema.sql) se queda igual: solo quien lo creó.
