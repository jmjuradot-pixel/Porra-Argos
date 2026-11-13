import { Icon } from "@/components/icon";
import { pot } from "@/lib/mock-data";
import { formatEuro } from "@/lib/utils";

const positions = [
  { label: "1º clasificado", percent: 60, icon: "emoji_events", tone: "text-golden-ball" },
  { label: "2º clasificado", percent: 30, icon: "workspace_premium", tone: "text-text-primary" },
  { label: "3º clasificado", percent: 10, icon: "military_tech", tone: "text-primary" },
];

export function PrizeSplit() {
  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-text-primary">Reparto de premios</h3>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">Al cierre de la temporada</p>
        </div>
        <span className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-text-tertiary">
          {pot.prizeSplit}
        </span>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-border-subtle bg-surface-card">
        {positions.map((position, index) => (
          <div
            className={`flex items-center gap-3 px-4 py-2.5 ${
              index < positions.length - 1 ? "border-b border-border-subtle" : ""
            }`}
            key={position.label}
          >
            <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-surface-elevated ${position.tone}`}>
              <Icon className="text-[16px]" filled name={position.icon} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-label-md text-label-md text-text-primary">{position.label}</p>
              <p className="font-body-sm text-[10px] text-text-tertiary">{position.percent} % del bote</p>
            </div>
            <p className="font-label-lg text-label-lg tabular-nums text-text-primary">
              {formatEuro(Math.round((pot.totalCents * position.percent) / 100))}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
