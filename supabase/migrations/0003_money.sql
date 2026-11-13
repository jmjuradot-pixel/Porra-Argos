-- Porra Argos · 0003 · Dinero (pagos y avisos)

-- ---------------------------------------------------------------------------
-- Estado de pago de cada jugador (una fila por jugador)
-- ---------------------------------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount_cents integer not null default 1000 check (amount_cents >= 0),
  status text not null default 'pending' check (status in ('paid', 'pending', 'waived')),
  concept text,
  requested_at timestamptz,
  paid_at timestamptz,
  unique (user_id)
);

-- ---------------------------------------------------------------------------
-- Avisos globales de pago publicados por el organizador
-- ---------------------------------------------------------------------------
create table if not exists public.payment_notices (
  id uuid primary key default gen_random_uuid(),
  amount_cents integer not null check (amount_cents >= 0),
  message text not null default 'El organizador ha solicitado una nueva cuota por Bizum.',
  requested_at timestamptz not null default now(),
  active boolean not null default true
);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.payments enable row level security;
alter table public.payment_notices enable row level security;

-- payments
drop policy if exists "payments visibles" on public.payments;
create policy "payments visibles"
  on public.payments for select to authenticated using (true);

drop policy if exists "payments solo admin" on public.payments;
create policy "payments solo admin"
  on public.payments for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- payment_notices
drop policy if exists "avisos visibles" on public.payment_notices;
create policy "avisos visibles"
  on public.payment_notices for select to authenticated using (true);

drop policy if exists "avisos solo admin" on public.payment_notices;
create policy "avisos solo admin"
  on public.payment_notices for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
