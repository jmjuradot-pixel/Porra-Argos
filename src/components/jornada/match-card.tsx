"use client";

import { Icon } from "@/components/icon";
import type { Match } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ScoreStepper } from "./score-stepper";
import { TeamBadge } from "./team-badge";

type MatchCardProps = {
  match: Match;
  score: { home: number; away: number };
  isJoker: boolean;
  disabled?: boolean;
  onScoreChange: (side: "home" | "away", value: number) => void;
  onToggleJoker: () => void;
};

export function MatchCard({
  match,
  score,
  isJoker,
  disabled = false,
  onScoreChange,
  onToggleJoker,
}: MatchCardProps) {
  return (
    <article
      className={cn(
        "match-card overflow-hidden rounded-2xl border bg-surface-card",
        isJoker
          ? "border-golden-ball/40 shadow-[0_0_28px_rgba(245,158,11,0.08)]"
          : "border-border-subtle"
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-1.5 text-text-secondary">
          <Icon className="text-[15px]" name="event" />
          <span className="truncate font-label-md text-label-md">{match.kickoffLabel}</span>
          <span className="text-text-tertiary">·</span>
          <span className="truncate font-body-sm text-body-sm">{match.stadium}</span>
        </div>
        <button
          aria-label={isJoker ? "Quitar Bola de Oro" : "Marcar como Bola de Oro"}
          aria-pressed={isJoker}
          className={cn(
            "flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-2.5 transition-colors disabled:opacity-50",
            isJoker
              ? "border-golden-ball/40 bg-golden-ball-subtle text-golden-ball"
              : "border-border-subtle bg-surface-base text-text-tertiary hover:text-golden-ball"
          )}
          disabled={disabled}
          onClick={onToggleJoker}
          type="button"
        >
          <Icon className="text-[17px]" filled={isJoker} name="stars" />
          <span className="font-label-badge text-[9px] uppercase tracking-[0.08em]">
            {isJoker ? "Bola de Oro" : "Bola de Oro"}
          </span>
        </button>
      </div>

      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-center gap-3">
          <TeamBadge
            className={match.home.badgeClass}
            crest={match.home.crest}
            label={match.home.badgeLabel}
            name={match.home.short}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-label-lg text-label-lg text-text-primary">{match.home.short}</p>
            <p className="font-body-sm text-body-sm text-text-tertiary">Local</p>
          </div>
          <ScoreStepper
            disabled={disabled}
            onChange={(value) => onScoreChange("home", value)}
            team={match.home.name}
            value={score.home}
          />
        </div>

        <div className="flex items-center gap-3">
          <TeamBadge
            className={match.away.badgeClass}
            crest={match.away.crest}
            label={match.away.badgeLabel}
            name={match.away.short}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-label-lg text-label-lg text-text-primary">{match.away.short}</p>
            <p className="font-body-sm text-body-sm text-text-tertiary">Visitante</p>
          </div>
          <ScoreStepper
            disabled={disabled}
            onChange={(value) => onScoreChange("away", value)}
            team={match.away.name}
            value={score.away}
          />
        </div>
      </div>

      {isJoker ? (
        <div className="flex items-center gap-1.5 border-t border-golden-ball/20 bg-golden-ball-subtle px-4 py-2">
          <Icon className="text-[15px] text-golden-ball" filled name="bolt" />
          <p className="font-label-badge text-[9px] uppercase tracking-[0.08em] text-golden-ball">
            Bola de Oro activa · los puntos de este partido valen doble
          </p>
        </div>
      ) : null}
    </article>
  );
}
