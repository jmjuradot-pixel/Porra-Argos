"use client";

import { Icon } from "@/components/icon";
import { useStandings } from "@/hooks/use-standings";
import { formatEuro } from "@/lib/utils";

export function BoteSummary() {
  const { pot } = useStandings();
  const paidPercent =
    pot.totalCents === 0 ? 0 : Math.round((pot.collectedCents / pot.totalCents) * 100);

  return (
    <section className="relative overflow-hidden rounded-2xl border border-golden-ball/20 bg-surface-card p-5">
      <div className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full bg-golden-ball/10 blur-3xl" />
      <div className="relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Icon className="text-[16px] text-golden-ball" filled name="account_balance_wallet" />
            <span className="font-label-badge text-[9px] uppercase tracking-[0.14em] text-text-secondary">
              Bote en juego
            </span>
          </div>
          <span className="flex items-center gap-1.5 rounded-full border border-status-paid/20 bg-status-paid/10 px-2.5 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-status-paid" />
            <span className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-status-paid">
              En curso
            </span>
          </span>
        </div>

        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <p className="font-display text-display tabular-nums text-text-primary">
              {formatEuro(pot.prizeCents)}
            </p>
            <p className="mt-1 font-body-sm text-body-sm text-text-secondary">
              {pot.participants} jugadores · {formatEuro(pot.feePerRoundCents)} por jornada
            </p>
          </div>
          <div className="pb-1 text-right">
            <p className="font-headline-sm text-headline-sm tabular-nums text-golden-ball">
              {formatEuro(pot.collectedCents)}
            </p>
            <p className="font-body-sm text-[10px] text-text-tertiary">cobrado</p>
          </div>
        </div>

        {pot.carryOverCents > 0 ? (
          <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-golden-ball/20 bg-golden-ball-subtle px-3 py-2">
            <Icon className="text-[15px] text-golden-ball" filled name="savings" />
            <p className="font-body-sm text-[11px] text-on-surface-variant">
              Incluye {formatEuro(pot.carryOverCents)} acumulados de jornadas sin ganador.
            </p>
          </div>
        ) : null}

        <div className="mt-4">
          <div className="h-2 overflow-hidden rounded-full bg-surface-elevated">
            <div
              className="h-full rounded-full bg-gradient-to-r from-golden-ball/70 to-golden-ball"
              style={{ width: `${paidPercent}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <p className="font-body-sm text-[11px] text-text-tertiary">
              {pot.paidMembers} de {pot.participants} cuotas cobradas
            </p>
            <p className="font-label-badge text-[9px] uppercase tracking-[0.08em] text-status-pending">
              {pot.pendingMembers} pendientes
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-border-subtle bg-surface-base/60 px-3 py-2">
            <p className="font-label-badge text-[8px] uppercase tracking-[0.1em] text-text-tertiary">
              Cobrado
            </p>
            <p className="mt-0.5 font-label-lg text-label-lg tabular-nums text-status-paid">
              {formatEuro(pot.collectedCents)}
            </p>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-base/60 px-3 py-2">
            <p className="font-label-badge text-[8px] uppercase tracking-[0.1em] text-text-tertiary">
              Pendiente
            </p>
            <p className="mt-0.5 font-label-lg text-label-lg tabular-nums text-status-pending">
              {formatEuro(pot.pendingCents)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
