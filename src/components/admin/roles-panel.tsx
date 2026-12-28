"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { useSession } from "@/hooks/use-session";
import { SESSION_EVENT } from "@/lib/auth";
import {
  getProfiles,
  PROFILES_EVENT,
  ROLE_LABELS,
  updateUserRole,
  type ProfileEntry,
} from "@/lib/roles";
import type { UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";

const ROLES: UserRole[] = ["owner", "admin", "player"];

export function RolesPanel() {
  const { session } = useSession();
  const [profiles, setProfiles] = useState<ProfileEntry[]>([]);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setProfiles(getProfiles());
    sync();
    window.addEventListener(PROFILES_EVENT, sync);
    window.addEventListener(SESSION_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(PROFILES_EVENT, sync);
      window.removeEventListener(SESSION_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const ownerCount = profiles.filter((profile) => profile.role === "owner").length;

  const handleChange = async (profile: ProfileEntry, role: UserRole) => {
    setError(null);
    setSavingId(profile.id);

    try {
      await updateUserRole(profile.id, role);
      setProfiles(getProfiles());
    } catch {
      setError("No se pudo cambiar el rol. Comprueba que eres admin técnico.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-text-primary">Roles y permisos</h3>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            Designa al admin operativo y gestiona quién administra la porra
          </p>
        </div>
        <span className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-primary">
          Técnico
        </span>
      </div>

      <div className="mt-3 rounded-xl border border-primary/20 bg-primary/5 p-3">
        <div className="flex items-start gap-2">
          <Icon className="mt-0.5 shrink-0 text-[15px] text-primary" name="admin_panel_settings" />
          <div className="font-body-sm text-[11px] leading-relaxed text-text-secondary">
            <p>
              <strong className="text-text-primary">Admin técnico:</strong> puede cambiar roles, además
              de toda la operativa.
            </p>
            <p className="mt-1">
              <strong className="text-text-primary">Admin operativo:</strong> pagos, avisos,
              resultados, cierre de jornada y cuota.
            </p>
            <p className="mt-1">
              <strong className="text-text-primary">Jugador:</strong> participa y envía su boleto.
            </p>
          </div>
        </div>
      </div>

      {error ? (
        <p className="mt-2 font-body-sm text-[11px] text-sevilla-red" role="alert">
          {error}
        </p>
      ) : null}

      <ul className="mt-3 space-y-2">
        {profiles.map((profile) => {
          const isMe = profile.id === session?.id;
          const isLastOwner = profile.role === "owner" && ownerCount <= 1;
          const disabled = savingId === profile.id || (isMe && isLastOwner);

          return (
            <li
              className={cn(
                "rounded-xl border p-3",
                profile.role === "owner"
                  ? "border-primary/25 bg-surface-card"
                  : "border-border-subtle bg-surface-card"
              )}
              key={profile.id}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-label-badge text-[10px]",
                    profile.role === "player"
                      ? "border-border-subtle bg-surface-elevated text-text-secondary"
                      : "border-primary/30 bg-primary/10 text-primary"
                  )}
                >
                  {profile.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate font-label-lg text-label-lg text-text-primary">
                      {profile.name}
                    </p>
                    {isMe ? (
                      <span className="rounded-full bg-primary/15 px-1.5 py-0.5 font-label-badge text-[8px] uppercase tracking-[0.08em] text-primary">
                        Tú
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate font-body-sm text-[10px] text-text-tertiary">
                    {profile.email ?? ROLE_LABELS[profile.role]}
                  </p>
                </div>

                <select
                  aria-label={`Rol de ${profile.name}`}
                  className="h-9 shrink-0 rounded-lg border border-border-subtle bg-surface-base px-2 font-label-badge text-[10px] text-text-primary outline-none disabled:opacity-50"
                  disabled={disabled}
                  onChange={(event) => handleChange(profile, event.target.value as UserRole)}
                  value={profile.role}
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
              </div>

              {isMe && isLastOwner ? (
                <p className="mt-2 flex items-center gap-1 border-t border-border-subtle pt-2 font-body-sm text-[10px] text-text-tertiary">
                  <Icon className="text-[12px]" name="info" />
                  Nombra primero a otro admin técnico antes de cambiar tu propio rol.
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>

      {profiles.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed border-border-subtle bg-surface-card px-4 py-8 text-center">
          <Icon className="text-[24px] text-text-tertiary" name="groups" />
          <p className="mt-2 font-label-md text-label-md text-text-secondary">
            Aún no hay cuentas registradas
          </p>
          <p className="mt-0.5 font-body-sm text-[11px] text-text-tertiary">
            Los jugadores aparecerán aquí al registrarse.
          </p>
        </div>
      ) : null}
    </section>
  );
}
