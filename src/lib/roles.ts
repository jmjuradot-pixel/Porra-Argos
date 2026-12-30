import { getSession, listUsers, refreshSession, setLocalUserRole } from "./auth";
import { getSupabase, isSupabaseEnabled } from "./supabase";
import type { SessionUser, UserRole } from "./types";

export const PROFILES_EVENT = "porra-argos:profiles-change";

export const ROLE_LABELS: Record<UserRole, string> = {
  owner: "Admin técnico",
  admin: "Admin operativo",
  player: "Jugador",
};

export type ProfileEntry = {
  id: string;
  name: string;
  email: string | null;
  initials: string;
  role: UserRole;
};

type ProfileRow = {
  id: string;
  name: string;
  email?: string | null;
  initials: string;
  role: string;
};

let cache: ProfileEntry[] = [];

export function isOwner(session: SessionUser | null): boolean {
  return session?.role === "owner";
}

export function canAccessAdmin(session: SessionUser | null): boolean {
  return session?.role === "owner" || session?.role === "admin";
}

function normalizeRole(role: string): UserRole {
  return role === "owner" || role === "admin" ? role : "player";
}

function rowToProfile(row: ProfileRow): ProfileEntry {
  return {
    id: row.id,
    name: row.name,
    email: row.email ?? null,
    initials: row.initials,
    role: normalizeRole(row.role),
  };
}

export async function hydrateProfiles(): Promise<void> {
  const supabase = getSupabase();

  if (!supabase) {
    return;
  }

  const columns = isOwner(getSession())
    ? "id, name, email, initials, role"
    : "id, name, initials, role";

  const { data, error } = await supabase
    .from("profiles")
    .select(columns)
    .order("created_at", { ascending: true });

  if (error) {
    console.warn("[supabase] No se pudo cargar la lista de jugadores:", error.message);
    return;
  }

  cache = ((data ?? []) as unknown as ProfileRow[]).map(rowToProfile);
  window.dispatchEvent(new Event(PROFILES_EVENT));
}

export function getProfiles(): ProfileEntry[] {
  if (isSupabaseEnabled()) {
    return cache;
  }

  return listUsers().map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email || null,
    initials: user.initials,
    role: normalizeRole(user.role),
  }));
}

/**
 * Cambia el rol de un jugador. En Supabase solo el admin técnico (`owner`) tiene
 * política RLS para modificar perfiles de terceros.
 */
export async function updateUserRole(userId: string, role: UserRole): Promise<void> {
  const supabase = getSupabase();

  if (supabase) {
    const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);

    if (error) {
      throw new Error(error.message);
    }

    await Promise.allSettled([hydrateProfiles(), refreshSession()]);
    return;
  }

  if (!setLocalUserRole(userId, role)) {
    throw new Error("No se encontró el usuario");
  }

  window.dispatchEvent(new Event(PROFILES_EVENT));
}
