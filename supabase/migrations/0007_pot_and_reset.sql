-- Porra Argos · 0007 · Bote editable, jugar sin puntos y reset de porra
--
-- scoring_enabled permite jugar sin puntos (sin clasificación ni premios).
-- pot_offset_cents es el bote de arrastre / ajuste manual, editable por admin.
-- El admin técnico puede reiniciar la porra con public.reset_porra(), que borra
-- boletos, resultados, pagos y avisos y fija el bote y la puntuación en una transacción.

alter table public.config
  add column if not exists scoring_enabled boolean not null default true,
  add column if not exists pot_offset_cents integer not null default 0;

create or replace function public.reset_porra(
  p_pot_offset_cents integer default 0,
  p_scoring_enabled boolean default true
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_owner() then
    raise exception 'Solo el admin técnico puede reiniciar la porra';
  end if;

  delete from public.tickets;
  delete from public.results;
  delete from public.third_match_overrides;
  delete from public.payment_notices;
  delete from public.payments;
  delete from public.round_control;

  update public.config
    set scoring_enabled = coalesce(p_scoring_enabled, true),
        pot_offset_cents = greatest(0, least(100000000, coalesce(p_pot_offset_cents, 0))),
        updated_at = now()
    where id = 1;
end;
$$;

grant execute on function public.reset_porra(integer, boolean) to authenticated;
