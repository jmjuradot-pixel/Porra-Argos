-- Porra Argos · 0006 · Roles: admin técnico, admin operativo y jugador
-- El primer usuario registrado recibe 'owner' (admin técnico) automáticamente.
-- Después, solo un 'owner' puede cambiar roles desde la app.

-- ---------------------------------------------------------------------------
-- Ampliar el constraint de roles
-- ---------------------------------------------------------------------------
do $$
declare
  constraint_name text;
begin
  for constraint_name in
    select conname
    from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) like '%role%'
  loop
    execute format('alter table public.profiles drop constraint %I', constraint_name);
  end loop;
end $$;

alter table public.profiles
  add constraint profiles_role_check check (role in ('owner', 'admin', 'player'));

-- ---------------------------------------------------------------------------
-- Funciones de rol
--   is_admin()  -> cualquier administrador (owner o admin operativo)
--   is_owner()  -> solo el admin técnico
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('owner', 'admin')
  );
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'owner'
  );
$$;

-- ---------------------------------------------------------------------------
-- El primer registro de la porra se convierte en admin técnico
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  display_name text;
  initial_role text;
begin
  display_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'name', ''),
    split_part(coalesce(new.email, 'jugador'), '@', 1)
  );

  if exists (select 1 from public.profiles) then
    initial_role := 'player';
  else
    initial_role := 'owner';
  end if;

  insert into public.profiles (id, name, email, initials, role)
  values (
    new.id,
    display_name,
    new.email,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'initials', ''),
      upper(substr(display_name, 1, 2))
    ),
    initial_role
  )
  on conflict (id) do nothing;

  return new;
end $$;

-- Solo el admin técnico puede cambiar roles desde la app (incluido el propio).
-- Cuando auth.uid() es nulo (SQL Editor / backend) se permite, para poder
-- asignar el primer owner o recuperar el acceso si no queda ninguno.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null
     and new.role is distinct from old.role
     and not public.is_owner() then
    new.role := old.role;
  end if;

  return new;
end $$;

-- ---------------------------------------------------------------------------
-- RLS: gestionar perfiles queda reservado al admin técnico
-- ---------------------------------------------------------------------------
drop policy if exists "el admin gestiona perfiles" on public.profiles;
drop policy if exists "el owner gestiona perfiles" on public.profiles;
create policy "el owner gestiona perfiles"
  on public.profiles for all
  to authenticated
  using (public.is_owner())
  with check (public.is_owner());

grant execute on function public.is_owner() to authenticated;
