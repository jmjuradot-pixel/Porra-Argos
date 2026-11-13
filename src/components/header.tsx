"use client";

import Image from "next/image";
import Link from "next/link";
import { useSession } from "@/hooks/use-session";
import { useStandings } from "@/hooks/use-standings";
import { formatEuro } from "@/lib/utils";
import { Icon } from "./icon";

export function Header({ subtitle }: { subtitle: string }) {
  const { session } = useSession();
  const { pot } = useStandings();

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
          <Link
            aria-label={`Perfil de ${session?.name ?? "usuario"}`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border-prominent bg-surface-interactive font-label-md text-label-md text-text-primary transition-colors hover:border-primary/50"
            href="/auth"
          >
            {session?.initials ?? "AR"}
          </Link>
        </div>
      </div>
    </header>
  );
}
