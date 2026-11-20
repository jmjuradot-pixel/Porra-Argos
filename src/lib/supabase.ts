import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

// Supabase sustituye la anon key por la publishable key (`sb_publishable_...`).
// Se mantiene la variable antigua como respaldo para proyectos que sigan con anon key.
const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

let client: SupabaseClient | null = null;

/**
 * Indica si la app está configurada para usar Supabase.
 *
 * Sin las variables de entorno la app funciona en modo local (`localStorage`),
 * lo que mantiene el desarrollo y el smoke test sin depender de la red.
 */
export function isSupabaseEnabled() {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
}

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseEnabled()) {
    return null;
  }

  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return client;
}
