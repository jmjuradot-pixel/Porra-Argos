"use client";

import { Icon } from "@/components/icon";
import { useFixturesVersion } from "@/hooks/use-fixtures-version";
import { useStandings } from "@/hooks/use-standings";
import { currentRound } from "@/lib/mock-data";
import { formatEuro } from "@/lib/utils";

export function RoundHero({
  countdown,
  open,
  lockLabel,
}: {
  countdown: string;
  open: boolean;
  lockLabel: string;
}) {
  useFixturesVersion();
  const { pot } = useStandings();

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border-subtle bg-surface-card">
      <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-golden-ball/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-border-subtle bg-surface-elevated px-2.5 py-1 font-label-badge text-[9px] uppercase tracking-[0.12em] text-text-secondary">
                {currentRound.competition}
              </span>
              <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 font-label-badge text-[9px] uppercase tracking-[0.12em] text-primary">
                Jornada {currentRound.number}
              </span>
            </div>
            <h2 className="mt-3 font-display-mobile text-display-mobile text-text-primary">
              Tu jornada
            </h2>
            <p className="mt-1 font-body-md text-body-md text-text-secondary">
              {currentRound.matches.length}{" "}
              {currentRound.matches.length === 1 ? "marcador" : "marcadores"} + 1 desempate · cierre
              1 h antes
            </p>
          </div>

          <div
            className={
              open
                ? "flex items-center gap-1.5 rounded-full border border-status-paid/20 bg-status-paid/10 px-2.5 py-1"
                : "flex items-center gap-1.5 rounded-full border border-sevilla-red/20 bg-sevilla-red/10 px-2.5 py-1"
            }
          >
            <span className={open ? "h-1.5 w-1.5 rounded-full bg-status-paid" : "h-1.5 w-1.5 rounded-full bg-sevilla-red"} />
            <span
              className={
                open
                  ? "font-label-badge text-[9px] uppercase tracking-[0.1em] text-status-paid"
                  : "font-label-badge text-[9px] uppercase tracking-[0.1em] text-sevilla-red"
              }
            >
              {open ? "Abierta" : "Cerrada"}
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-golden-ball/15 bg-surface-base/60 p-3">
            <div className="flex items-center gap-1.5 text-text-secondary">
              <Icon className="text-[15px] text-golden-ball" filled name="monetization_on" />
              <span className="font-label-badge text-[9px] uppercase tracking-[0.1em]">Bote en juego</span>
            </div>
            <p className="mt-1.5 font-headline-md text-headline-md tabular-nums text-golden-ball">
              {formatEuro(pot.prizeCents)}
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface-base/60 p-3">
            <div className="flex items-center gap-1.5 text-text-secondary">
              <Icon className="text-[15px] text-primary" name="timer" />
              <span className="font-label-badge text-[9px] uppercase tracking-[0.1em]">Cierra en</span>
            </div>
            <p className="mt-1.5 font-headline-md text-headline-md tabular-nums text-text-primary">
              {countdown}
            </p>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between rounded-lg border border-border-subtle bg-surface-base/40 px-3 py-2">
          <div className="flex items-center gap-1.5">
            <Icon className="text-[14px] text-text-tertiary" name="lock_clock" />
            <span className="font-body-sm text-body-sm text-text-secondary">Cierre</span>
          </div>
          <span className="font-label-md text-label-md text-text-primary">{lockLabel}</span>
        </div>

        <div className="mt-2 flex items-center justify-between rounded-lg border border-border-subtle bg-surface-base/40 px-3 py-2">
          <div className="flex items-center gap-1.5">
            <Icon className="text-[14px] text-golden-ball" name="emoji_events" />
            <span className="font-body-sm text-body-sm text-text-secondary">
              Cuota J{currentRound.number}
            </span>
          </div>
          <span className="font-label-lg text-label-lg tabular-nums text-text-primary">
            {formatEuro(pot.feePerRoundCents)}
          </span>
        </div>

        {pot.carryOverCents > 0 ? (
          <div className="mt-2 flex items-center justify-between rounded-lg border border-golden-ball/20 bg-golden-ball-subtle px-3 py-2">
            <div className="flex items-center gap-1.5">
              <Icon className="text-[14px] text-golden-ball" filled name="savings" />
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                Acumulado de jornadas anteriores
              </span>
            </div>
            <span className="font-label-lg text-label-lg tabular-nums text-golden-ball">
              {formatEuro(pot.carryOverCents)}
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
