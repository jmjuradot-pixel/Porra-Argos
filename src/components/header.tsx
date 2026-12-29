"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/hooks/use-session";
import { useStandings } from "@/hooks/use-standings";
import { logoutUser } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/roles";
import { formatEuro } from "@/lib/utils";
import { Icon } from "./icon";

export function Header({ subtitle }: { subtitle: string }) {
  const router = useRouter();
  const { session } = useSession();
  const { pot } = useStandings();
  const [menuOpen, setMenuOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleLogout = async () => {
    setClosing(true);
    try {
      await logoutUser();
      setMenuOpen(false);
      router.replace("/auth");
    } finally {
      setClosing(false);
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border-subtle bg-surface-base/85 pt-safe backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[480px] items-center justify-between px-margin">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-surface-card shadow-lg">
            <Image alt="Porra Argos" className="h-7 w-7" height={28} priority src="/logo.svg" width={28} />
          </div>
          <div className="flex flex-col">
            <h1 className="font-headline-sm text-headline-sm leading-none text-text-primary">Porra Argos</h1>
            <span className="mt-0.5 font-label-badge text-label-badge uppercase tracking-[0.16em] text-text-secondary">
              {subtitle}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex h-8 items-center gap-1.5 rounded-full border border-golden-ball/20 bg-golden-ball-subtle px-3">
            <Icon className="text-[16px] text-golden-ball" filled name="monetization_on" />
            <span className="font-label-lg text-label-lg tabular-nums text-golden-ball">
              {formatEuro(pot.prizeCents)}
            </span>
          </div>
          <button
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label={`Cuenta de ${session?.name ?? "usuario"}`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border-prominent bg-surface-interactive font-label-md text-label-md text-text-primary transition-colors hover:border-primary/50"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            {session?.initials ?? "AR"}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <>
          <button
            aria-label="Cerrar menú de cuenta"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setMenuOpen(false)}
            type="button"
          />
          <div
            aria-label="Menú de cuenta"
            className="absolute right-2 top-[calc(4rem+env(safe-area-inset-top,0px))] z-50 w-64 rounded-2xl border border-border-subtle bg-surface-card p-3 shadow-xl"
            role="menu"
          >
            <div className="flex items-center gap-3 px-1 pb-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/15 font-label-md text-label-md text-primary">
                {session?.initials ?? "AR"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-label-lg text-label-lg text-text-primary">
                  {session?.name ?? "Usuario"}
                </p>
                <p className="truncate font-body-sm text-[10px] text-text-tertiary">
                  {session?.email}
                </p>
                <p className="mt-0.5 font-label-badge text-[9px] uppercase tracking-[0.06em] text-primary">
                  {session ? ROLE_LABELS[session.role] : ""}
                </p>
              </div>
            </div>

            <div className="border-t border-border-subtle pt-2">
              <Link
                className="flex h-10 w-full items-center gap-2 rounded-xl px-2 font-label-md text-label-md text-text-primary transition-colors hover:bg-surface-elevated"
                href="/mi-bote#recordatorios"
                onClick={() => setMenuOpen(false)}
                role="menuitem"
              >
                <Icon className="text-[18px] text-primary" name="notifications" />
                Recordatorios
              </Link>
              <button
                className="flex h-10 w-full items-center gap-2 rounded-xl px-2 font-label-md text-label-md text-text-primary transition-colors hover:bg-surface-elevated disabled:opacity-50"
                disabled={closing}
                onClick={handleLogout}
                role="menuitem"
                type="button"
              >
                <Icon className="text-[18px] text-sevilla-red" name="logout" />
                {closing ? "Cerrando sesión…" : "Cerrar sesión"}
              </button>
            </div>
          </div>
        </>
      ) : null}
    </header>
  );
}
