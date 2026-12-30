-- Porra Argos · 0008 · Segundo partido configurable en caso de Derbi (Sevilla vs Betis)

alter table public.third_match_overrides
  add column if not exists second_match_id text;
