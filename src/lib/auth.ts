import type { SessionUser, UserRole } from "./types";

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
  role: "admin" as UserRole,
  createdAt: "2026-08-01T10:00:00.000Z",
};

export function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return name.trim().slice(0, 2).toUpperCase();
}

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

function notifySessionChange() {
  window.dispatchEvent(new Event(SESSION_EVENT));
}

function persistSession(user: SessionUser) {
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

export function listUsers(): SessionUser[] {
  return readUsers().map(toSession);
}

export function getSession(): SessionUser | null {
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

export async function loginUser(email: string, password: string) {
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
  persistSession(session);
  return { session } as const;
}

export async function registerUser(name: string, email: string, password: string) {
  await ensureSeedUser();
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();
  const users = readUsers();

  if (normalizedName.length < 3) {
    return { error: "El alias debe tener al menos 3 caracteres." } as const;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { error: "Introduce un email válido." } as const;
  }

  if (password.length < 8) {
    return { error: "La contraseña debe tener al menos 8 caracteres." } as const;
  }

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
  persistSession(session);
  return { session } as const;
}

export function logoutUser() {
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
