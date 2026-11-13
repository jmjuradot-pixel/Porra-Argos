import { Icon } from "@/components/icon";
import { roundKing } from "@/lib/mock-data";

export function RoundKingCard() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-golden-ball/25 bg-surface-card p-5">
      <div className="pointer-events-none absolute -right-10 -top-14 h-40 w-40 rounded-full bg-golden-ball/10 blur-3xl" />
      <div className="relative flex items-center gap-4">
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-golden-ball/30 bg-golden-ball-subtle font-headline-sm text-golden-ball">
          {roundKing.initials}
          <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border border-golden-ball/30 bg-surface-card text-golden-ball">
            <Icon className="text-[15px]" filled name="crown" />
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-label-badge text-[9px] uppercase tracking-[0.14em] text-golden-ball">
            {roundKing.label}
          </p>
          <h3 className="mt-0.5 truncate font-headline-md text-headline-md text-text-primary">
            {roundKing.name}
          </h3>
          <p className="font-body-sm text-body-sm text-text-secondary">
            {roundKing.exact} exactos · {roundKing.sign} signos
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-display-mobile text-display-mobile leading-none tabular-nums text-golden-ball">
            {roundKing.points}
          </p>
          <p className="mt-1 font-label-badge text-[8px] uppercase tracking-[0.1em] text-text-tertiary">
            puntos
          </p>
        </div>
      </div>
    </section>
  );
}
