import { Icon } from "@/components/icon";
import type { Standing } from "@/lib/types";
import { cn, movementMeta } from "@/lib/utils";

export function StandingsList({ standings, showStats }: { standings: Standing[]; showStats?: boolean }) {
  return (
    <ol className="space-y-2">
      {standings.map((player) => {
        const movement = movementMeta(player.movement);

        return (
          <li
            className={cn(
              "flex items-center gap-2.5 rounded-xl border px-3 py-2.5",
              player.isMe
                ? "border-primary/25 bg-primary/5"
                : "border-border-subtle bg-surface-card"
            )}
            key={`${player.name}-${player.position}`}
          >
            <div className="flex w-6 shrink-0 flex-col items-center">
              <span
                className={cn(
                  "font-headline-sm text-headline-sm tabular-nums",
                  player.position === 1 ? "text-golden-ball" : "text-text-primary"
                )}
              >
                {player.position}
              </span>
              <span className={cn("flex items-center", movement.className)} title={movement.label}>
                <Icon className="text-[11px]" name={movement.icon} />
                {player.movement !== 0 ? (
                  <span className="text-[9px] tabular-nums">{Math.abs(player.movement)}</span>
                ) : null}
              </span>
            </div>

            <div
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-label-badge text-[10px]",
                player.isMe
                  ? "border-primary/30 bg-primary/15 text-primary"
                  : "border-border-prominent bg-surface-elevated text-text-primary"
              )}
            >
              {player.initials}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate font-label-lg text-label-lg text-text-primary">{player.name}</p>
                {player.isMe ? (
                  <span className="rounded-full bg-primary/15 px-1.5 py-0.5 font-label-badge text-[8px] uppercase tracking-[0.08em] text-primary">
                    Tú
                  </span>
                ) : null}
                {showStats && player.jokerUsed ? (
                  <Icon className="text-[13px] text-golden-ball" filled name="stars" />
                ) : null}
              </div>
              <p className="font-body-sm text-[11px] text-text-tertiary">
                {player.exact} exactos · {player.sign} signos
                {player.third ? ` · ${player.third} 1X2` : ""}
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="font-headline-sm text-headline-sm tabular-nums text-text-primary">{player.points}</p>
              <p className="font-label-badge text-[8px] uppercase tracking-[0.08em] text-text-tertiary">puntos</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
