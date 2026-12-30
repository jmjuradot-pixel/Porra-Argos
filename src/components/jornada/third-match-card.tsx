"use client";

import { Icon } from "@/components/icon";
import type { ExtraMatch, ThirdPick } from "@/lib/types";
import { cn } from "@/lib/utils";
import { TeamBadge } from "./team-badge";

const picks: Array<{ value: ThirdPick; label: string; hint: string }> = [
  { value: "1", label: "1", hint: "Local" },
  { value: "X", label: "X", hint: "Empate" },
  { value: "2", label: "2", hint: "Visitante" },
];

export function ThirdMatchCard({
  match,
  value,
  disabled = false,
  onChange,
}: {
  match: ExtraMatch;
  value: ThirdPick | null;
  disabled?: boolean;
  onChange: (value: ThirdPick) => void;
}) {
  return (
    <article className="overflow-hidden rounded-2xl border border-primary/25 bg-surface-card">
      <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <Icon className="text-[16px] text-primary" filled name="compare_arrows" />
          <p className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-primary">
            Partido desempate
          </p>
        </div>
        <span className="truncate font-body-sm text-[11px] text-text-tertiary">{match.competition}</span>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <TeamBadge
              className={match.home.badgeClass}
              crest={match.home.crest}
              label={match.home.badgeLabel}
              name={match.home.short}
            />
            <div className="min-w-0">
              <p className="truncate font-label-lg text-label-lg text-text-primary">{match.home.short}</p>
              <p className="font-body-sm text-[10px] text-text-tertiary">Local</p>
            </div>
          </div>

          <div className="shrink-0 text-center">
            <p className="font-label-badge text-[8px] uppercase tracking-[0.1em] text-text-tertiary">vs</p>
            <p className="mt-0.5 font-body-sm text-[10px] text-text-secondary">{match.kickoffLabel}</p>
          </div>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5 text-right">
            <div className="min-w-0">
              <p className="truncate font-label-lg text-label-lg text-text-primary">{match.away.short}</p>
              <p className="font-body-sm text-[10px] text-text-tertiary">Visitante</p>
            </div>
            <TeamBadge
              className={match.away.badgeClass}
              crest={match.away.crest}
              label={match.away.badgeLabel}
              name={match.away.short}
            />
          </div>
        </div>

        <p className="mt-3 text-center font-body-sm text-[11px] text-text-secondary">
          Elige el signo del partido. No se pronostica marcador.
        </p>

        <div className="mt-2 grid grid-cols-3 gap-2">
          {picks.map((pick) => {
            const active = value === pick.value;

            return (
              <button
                aria-pressed={active}
                className={cn(
                  "flex h-14 flex-col items-center justify-center rounded-xl border transition-colors disabled:opacity-50",
                  active
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border-subtle bg-surface-base text-text-secondary hover:border-border-prominent"
                )}
                disabled={disabled}
                key={pick.value}
                onClick={() => onChange(pick.value)}
                type="button"
              >
                <span className="font-score-display text-headline-sm leading-none">{pick.label}</span>
                <span className="mt-1 font-label-badge text-[8px] uppercase tracking-[0.08em]">
                  {pick.hint}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-start gap-1.5 rounded-lg border border-golden-ball/15 bg-golden-ball-subtle px-3 py-2">
          <Icon className="mt-0.5 text-[15px] text-golden-ball" filled name="emoji_events" />
          <p className="font-body-sm text-[10px] text-on-surface-variant">
            Si aciertas los dos marcadores y el 1X2 del desempate, te llevas el premio.
          </p>
        </div>
      </div>
    </article>
  );
}
