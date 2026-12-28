-- Porra Argos · 0005 · Privilegios de roles
-- Supabase aplica default privileges en proyectos nuevos, pero si las tablas se
-- crearon con otro rol o se revocaron permisos, `authenticated` no puede leerlas
-- aunque las políticas RLS lo permitan. Esta migración lo deja explícito.
-- RLS sigue activo en todas las tablas: los permisos de fila los deciden las políticas.

grant usage on schema public to authenticated;

grant select, update on public.profiles to authenticated;

grant select on public.config to authenticated;
grant insert, update on public.config to authenticated;

grant select on public.round_control to authenticated;
grant insert, update, delete on public.round_control to authenticated;

grant select on public.tickets to authenticated;
grant insert, delete on public.tickets to authenticated;

grant select on public.results to authenticated;
grant insert, update, delete on public.results to authenticated;

grant select on public.third_match_overrides to authenticated;
grant insert, update, delete on public.third_match_overrides to authenticated;

grant select on public.payments to authenticated;
grant insert, update, delete on public.payments to authenticated;

grant select on public.payment_notices to authenticated;
grant insert, update, delete on public.payment_notices to authenticated;

grant execute on function public.is_admin() to authenticated;
