import { Icon } from "@/components/icon";
import type { Standing } from "@/lib/types";
import { cn } from "@/lib/utils";

function PodiumStep({ player, place }: { player: Standing; place: 1 | 2 | 3 }) {
  const isFirst = place === 1;

  return (
    <div className={cn("flex flex-1 flex-col items-center", isFirst ? "-mt-2" : "mt-3")}>
      <div
        className={cn(
          "relative flex items-center justify-center rounded-full border font-label-lg",
          isFirst
            ? "h-16 w-16 border-golden-ball/50 bg-golden-ball/15 text-golden-ball shadow-[0_0_24px_rgba(245,158,11,0.15)]"
            : "h-12 w-12 border-border-prominent bg-surface-elevated text-text-primary"
        )}
      >
        {player.initials}
        {isFirst ? (
          <span className="absolute -top-3 flex h-6 w-6 items-center justify-center rounded-full border border-golden-ball/40 bg-surface-card text-golden-ball">
            <Icon className="text-[14px]" filled name="crown" />
          </span>
        ) : null}
        <span
          className={cn(
            "absolute -bottom-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border px-1 font-label-badge text-[9px]",
            place === 1
              ? "border-golden-ball/40 bg-golden-ball text-[#2a1700]"
              : "border-border-prominent bg-surface-card text-text-secondary"
          )}
        >
          {place}
        </span>
      </div>
      <p className="mt-3 max-w-full truncate font-label-md text-label-md text-text-primary">{player.name}</p>
      <p className={cn("font-label-badge text-[9px] uppercase tracking-[0.08em]", isFirst ? "text-golden-ball" : "text-text-tertiary")}>
        {player.points} pts
      </p>
    </div>
  );
}

export function Podium({ standings }: { standings: Standing[] }) {
  const [first, second, third] = standings;

  if (!first || !second || !third) {
    return null;
  }

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border-subtle bg-surface-card">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-golden-ball/10 to-transparent" />
      <div className="relative px-4 pb-4 pt-5">
        <div className="flex items-center justify-center gap-1.5">
          <Icon className="text-[15px] text-golden-ball" filled name="emoji_events" />
          <p className="font-label-badge text-[9px] uppercase tracking-[0.14em] text-text-secondary">
            Lucha por el liderato
          </p>
        </div>
        <div className="mt-4 flex items-end justify-center gap-2">
          <PodiumStep place={2} player={second} />
          <PodiumStep place={1} player={first} />
          <PodiumStep place={3} player={third} />
        </div>
      </div>
    </section>
  );
}
