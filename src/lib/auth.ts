import type { SessionUser, UserRole } from "./types";
import { getSupabase, isSupabaseEnabled } from "./supabase";

export const SESSION_EVENT = "porra-argos:session-change";

const USERS_KEY = "porra-argos:users";
const SESSION_KEY = "porra-argos:session";

type StoredUser = SessionUser & {
  passwordHash: string;
  createdAt: string;
};

const DEMO_PASSWORD = "argos2026";

const DEMO_USER = {
  id: "demo-marta",
  name: "Marta",
  email: "marta@porraargos.app",
  initials: "MA",
  role: "owner" as UserRole,
  createdAt: "2026-08-01T10:00:00.000Z",
};

export function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return name.trim().slice(0, 2).toUpperCase();
}

function notifySessionChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SESSION_EVENT));
  }
}

/* -------------------------------------------------------------------------- */
/*                              Modo local (demo)                             */
/* -------------------------------------------------------------------------- */

function readUsers(): StoredUser[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(USERS_KEY);

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]) {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

async function ensureSeedUser() {
  if (typeof window === "undefined") {
    return;
  }

  const users = readUsers();

  if (!users.some((user) => user.id === DEMO_USER.id)) {
    const passwordHash = await hashPassword(DEMO_PASSWORD);
    writeUsers([...users, { ...DEMO_USER, passwordHash }]);
  }
}

function toSession(user: StoredUser): SessionUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    initials: user.initials,
    role: user.role,
  };
}

function persistLocalSession(user: SessionUser) {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  notifySessionChange();
}

function fallbackHash(value: string) {
  let left = 0xdeadbeef ^ value.length;
  let right = 0x41c6ce57 ^ value.length;

  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    left = Math.imul(left ^ code, 2654435761);
    right = Math.imul(right ^ code, 1597334677);
  }

  left = Math.imul(left ^ (left >>> 16), 2246822507) ^ Math.imul(right ^ (right >>> 13), 3266489909);
  right = Math.imul(right ^ (right >>> 16), 2246822507) ^ Math.imul(left ^ (left >>> 13), 3266489909);

  return `fb:${(4294967296 * (2097151 & right) + (left >>> 0)).toString(16).padStart(14, "0")}`;
}

async function hashPassword(password: string) {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const data = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }

  return fallbackHash(password);
}

function readLocalSession(): SessionUser | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(SESSION_KEY);

    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as SessionUser;

    if (!parsed.id || !parsed.name || !parsed.role) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/*                            Modo Supabase (real)                            */
/* -------------------------------------------------------------------------- */

type SupabaseUser = {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
};

export type AuthResult =
  | { session: SessionUser }
  | { error: string }
  | { info: string };

let cachedSession: SessionUser | null = null;
let initPromise: Promise<void> | null = null;
let subscribed = false;

function translateAuthError(message: string | undefined) {
  const text = message ?? "";

  if (/invalid login credentials/i.test(text)) {
    return "Email o contraseña incorrectos.";
  }

  if (/email not confirmed/i.test(text)) {
    return "Confirma tu email antes de entrar (revisa tu correo).";
  }

  if (/already registered|already exists/i.test(text)) {
    return "Ya existe una cuenta con ese email.";
  }

  if (/at least 6 characters|password should be/i.test(text)) {
    return "La contraseña debe tener al menos 6 caracteres.";
  }

  if (/invalid format|validate email/i.test(text)) {
    return "Introduce un email válido.";
  }

  if (/rate limit|too many/i.test(text)) {
    return "Demasiados intentos. Espera un momento e inténtalo de nuevo.";
  }

  return text || "No se pudo completar la operación.";
}

function sessionFromUser(user: SupabaseUser): SessionUser {
  const meta = user.user_metadata ?? {};
  const name =
    (typeof meta.name === "string" && meta.name) || user.email?.split("@")[0] || "Jugador";
  const initials =
    (typeof meta.initials === "string" && meta.initials) || initialsFromName(name);

  return {
    id: user.id,
    name,
    email: user.email ?? "",
    initials,
    role: "player",
  };
}

async function loadProfile(user: SupabaseUser): Promise<SessionUser> {
  const supabase = getSupabase();
  const fallback = sessionFromUser(user);

  if (!supabase) {
    return fallback;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id, name, email, initials, role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    console.warn("[supabase] No se pudo cargar el perfil:", error.message);
    return fallback;
  }

  if (!data) {
    return fallback;
  }

  return {
    id: data.id,
    name: data.name,
    email: data.email ?? fallback.email,
    initials: data.initials,
    role: data.role as UserRole,
  };
}

/**
 * Inicializa la sesión de Supabase y escucha cambios de autenticación.
 * En modo local no hace nada: la sesión se lee directamente de `localStorage`.
 */
export async function initAuth(): Promise<void> {
  const supabase = getSupabase();

  if (!supabase) {
    return;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const { data } = await supabase.auth.getSession();
    cachedSession = data.session ? await loadProfile(data.session.user) : null;
    notifySessionChange();

    if (!subscribed) {
      subscribed = true;
      supabase.auth.onAuthStateChange((_event, session) => {
        if (!session) {
          cachedSession = null;
          notifySessionChange();
          return;
        }

        // Diferimos la consulta para no bloquear el callback de Supabase.
        setTimeout(async () => {
          cachedSession = await loadProfile(session.user);
          notifySessionChange();
        }, 0);
      });
    }
  })();

  return initPromise;
}

/** Recarga el perfil del usuario actual (por ejemplo, tras un cambio de rol). */
export async function refreshSession(): Promise<SessionUser | null> {
  const supabase = getSupabase();

  if (!supabase) {
    return getSession();
  }

  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    cachedSession = null;
    notifySessionChange();
    return null;
  }

  cachedSession = await loadProfile(data.user);
  notifySessionChange();
  return cachedSession;
}

/** Cambia el rol en modo local (demo). En Supabase lo gestiona RLS. */
export function setLocalUserRole(userId: string, role: UserRole): boolean {
  if (isSupabaseEnabled()) {
    return false;
  }

  const users = readUsers();
  const next = users.map((user) => (user.id === userId ? { ...user, role } : user));

  if (next.length === users.length && !users.some((user) => user.id === userId)) {
    return false;
  }

  writeUsers(next);

  const current = readLocalSession();
  if (current && current.id === userId) {
    persistLocalSession({ ...current, role });
  } else {
    notifySessionChange();
  }

  return true;
}

/* -------------------------------------------------------------------------- */
/*                                 API común                                  */
/* -------------------------------------------------------------------------- */

export function listUsers(): SessionUser[] {
  return readUsers().map(toSession);
}

export function getSession(): SessionUser | null {
  if (isSupabaseEnabled()) {
    return cachedSession;
  }

  return readLocalSession();
}

export async function loginUser(email: string, password: string): Promise<AuthResult> {
  const supabase = getSupabase();

  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error || !data.user) {
      return { error: translateAuthError(error?.message) } as const;
    }

    const session = await loadProfile(data.user);
    cachedSession = session;
    notifySessionChange();
    return { session };
  }

  await ensureSeedUser();
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await hashPassword(password);
  const user = readUsers().find(
    (candidate) => candidate.email.toLowerCase() === normalizedEmail
  );

  if (!user || user.passwordHash !== passwordHash) {
    return { error: "Email o contraseña incorrectos." } as const;
  }

  const session = toSession(user);
  persistLocalSession(session);
  return { session } as const;
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<AuthResult> {
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedName.length < 3) {
    return { error: "El alias debe tener al menos 3 caracteres." } as const;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { error: "Introduce un email válido." } as const;
  }

  if (password.length < 8) {
    return { error: "La contraseña debe tener al menos 8 caracteres." } as const;
  }

  const supabase = getSupabase();

  if (supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          name: normalizedName,
          initials: initialsFromName(normalizedName),
        },
      },
    });

    if (error) {
      return { error: translateAuthError(error.message) } as const;
    }

    if (data.user && data.user.identities && data.user.identities.length === 0) {
      return { error: "Ya existe una cuenta con ese email." } as const;
    }

    if (!data.session || !data.user) {
      return {
        info: "Cuenta creada. Revisa tu correo para confirmarla antes de entrar.",
      } as const;
    }

    const session = await loadProfile(data.user);
    cachedSession = session;
    notifySessionChange();
    return { session };
  }

  await ensureSeedUser();
  const users = readUsers();

  if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
    return { error: "Ya existe una cuenta con ese email." } as const;
  }

  if (users.some((user) => user.name.toLowerCase() === normalizedName.toLowerCase())) {
    return { error: "Ese alias ya está en uso." } as const;
  }

  const user: StoredUser = {
    id: `local-${Date.now()}`,
    name: normalizedName,
    email: normalizedEmail,
    initials: initialsFromName(normalizedName),
    role: "player" as UserRole,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  writeUsers([...users, user]);
  const session = toSession(user);
  persistLocalSession(session);
  return { session } as const;
}

export async function logoutUser() {
  const supabase = getSupabase();

  if (supabase) {
    await supabase.auth.signOut();
    cachedSession = null;
    notifySessionChange();
    return;
  }

  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(SESSION_KEY);
  notifySessionChange();
}

export const demoCredentials = {
  email: DEMO_USER.email,
  password: DEMO_PASSWORD,
};

export function isDemoMode() {
  return !isSupabaseEnabled();
}
