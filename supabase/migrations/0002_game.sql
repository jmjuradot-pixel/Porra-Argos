-- Porra Argos · 0002 · Juego (configuración, boletos, resultados y tercer partido)

-- ---------------------------------------------------------------------------
-- Configuración única de la porra (una sola fila, id = 1)
-- ---------------------------------------------------------------------------
create table if not exists public.config (
  id integer primary key default 1 check (id = 1),
  fee_per_round_cents integer not null default 200 check (fee_per_round_cents > 0),
  rounds_per_payment integer not null default 5 check (rounds_per_payment > 0),
  updated_at timestamptz not null default now()
);

insert into public.config (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Control manual del cierre por jornada ("auto", "open" o "closed")
-- ---------------------------------------------------------------------------
create table if not exists public.round_control (
  round_number integer primary key,
  manual_state text not null default 'auto' check (manual_state in ('auto', 'open', 'closed')),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Boletos: un boleto por usuario y jornada. La firma evita repetir el boleto
-- completo (marcadores + 1X2) dentro de la misma jornada.
-- ---------------------------------------------------------------------------
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  round_number integer not null,
  scores jsonb not null,
  third_match_id text not null,
  third_pick text not null check (third_pick in ('1', 'X', '2')),
  joker text,
  signature text generated always as (
    third_pick || ':' ||
    coalesce(scores -> 'sevilla' ->> 'home', '') || '-' ||
    coalesce(scores -> 'sevilla' ->> 'away', '') || ':' ||
    coalesce(scores -> 'betis' ->> 'home', '') || '-' ||
    coalesce(scores -> 'betis' ->> 'away', '')
  ) stored,
  submitted_at timestamptz not null default now(),
  unique (round_number, user_id),
  unique (round_number, signature)
);

-- ---------------------------------------------------------------------------
-- Resultado oficial por jornada
-- ---------------------------------------------------------------------------
create table if not exists public.results (
  round_number integer primary key,
  sevilla_home integer,
  sevilla_away integer,
  betis_home integer,
  betis_away integer,
  third_match_id text,
  third_pick text check (third_pick in ('1', 'X', '2')),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Tercer partido elegido por el admin para cada jornada
-- ---------------------------------------------------------------------------
create table if not exists public.third_match_overrides (
  round_number integer primary key,
  match_id text not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.config enable row level security;
alter table public.round_control enable row level security;
alter table public.tickets enable row level security;
alter table public.results enable row level security;
alter table public.third_match_overrides enable row level security;

-- config
drop policy if exists "config visible" on public.config;
create policy "config visible"
  on public.config for select to authenticated using (true);

drop policy if exists "config solo admin" on public.config;
create policy "config solo admin"
  on public.config for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- round_control
drop policy if exists "round_control visible" on public.round_control;
create policy "round_control visible"
  on public.round_control for select to authenticated using (true);

drop policy if exists "round_control solo admin" on public.round_control;
create policy "round_control solo admin"
  on public.round_control for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- tickets
drop policy if exists "tickets visibles" on public.tickets;
create policy "tickets visibles"
  on public.tickets for select to authenticated using (true);

drop policy if exists "cada jugador crea su boleto" on public.tickets;
create policy "cada jugador crea su boleto"
  on public.tickets for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "el admin borra boletos" on public.tickets;
create policy "el admin borra boletos"
  on public.tickets for delete to authenticated
  using (public.is_admin());

-- results
drop policy if exists "results visibles" on public.results;
create policy "results visibles"
  on public.results for select to authenticated using (true);

drop policy if exists "results solo admin" on public.results;
create policy "results solo admin"
  on public.results for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- third_match_overrides
drop policy if exists "overrides visibles" on public.third_match_overrides;
create policy "overrides visibles"
  on public.third_match_overrides for select to authenticated using (true);

drop policy if exists "overrides solo admin" on public.third_match_overrides;
create policy "overrides solo admin"
  on public.third_match_overrides for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
