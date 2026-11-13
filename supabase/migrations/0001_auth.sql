-- Porra Argos · 0001 · Autenticación y perfiles
-- Ejecuta este archivo en el SQL Editor de Supabase (o con `supabase db push`).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Perfiles: extiende auth.users con el alias, iniciales y rol de la porra.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  email text,
  initials text not null,
  role text not null default 'player' check (role in ('admin', 'player')),
  created_at timestamptz not null default now()
);

-- Devuelve true si el usuario autenticado es administrador.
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
      and role = 'admin'
  );
$$;

-- Crea el perfil automáticamente al registrarse un usuario.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  display_name text;
begin
  display_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'name', ''),
    split_part(coalesce(new.email, 'jugador'), '@', 1)
  );

  insert into public.profiles (id, name, email, initials, role)
  values (
    new.id,
    display_name,
    new.email,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'initials', ''),
      upper(substr(display_name, 1, 2))
    ),
    'player'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Impide que un jugador se cambie el rol a sí mismo.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    new.role := old.role;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------------------------------------------------------------------------
-- Seguridad a nivel de fila (RLS)
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;

drop policy if exists "profiles visibles para autenticados" on public.profiles;
create policy "profiles visibles para autenticados"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "cada usuario edita su perfil" on public.profiles;
create policy "cada usuario edita su perfil"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "el admin gestiona perfiles" on public.profiles;
create policy "el admin gestiona perfiles"
  on public.profiles for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Cómo nombrar al primer administrador (Marta en la demo):
--   1. Registra la cuenta desde la app con ese email.
--   2. Ejecuta:  update public.profiles set role = 'admin' where email = 'tu@email.com';
-- ---------------------------------------------------------------------------
