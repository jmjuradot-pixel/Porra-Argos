-- Porra Argos · 0004 · Tiempo real
-- Añade las tablas del juego a la publicación de Realtime para que los cambios
-- de un dispositivo lleguen a los demás sin recargar.

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles',
    'config',
    'round_control',
    'tickets',
    'results',
    'third_match_overrides',
    'payments',
    'payment_notices'
  ]
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = table_name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', table_name);
    end if;
  end loop;
end $$;
