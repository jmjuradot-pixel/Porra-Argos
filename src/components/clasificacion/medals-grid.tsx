import { Icon } from "@/components/icon";
import type { Medal } from "@/lib/types";

export function MedalsGrid({ medals }: { medals: Medal[] }) {
  if (!medals.length) {
    return (
      <section>
        <div className="flex items-end justify-between gap-3">
          <div>
            <h3 className="font-headline-sm text-headline-sm text-text-primary">Cuadro de honor</h3>
            <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
              Se actualiza tras cada jornada
            </p>
          </div>
          <Icon className="mb-1 text-[18px] text-text-tertiary" name="military_tech" />
        </div>

        <div className="mt-3 rounded-xl border border-dashed border-border-subtle bg-surface-card px-4 py-6 text-center">
          <Icon className="text-[22px] text-text-tertiary" name="military_tech" />
          <p className="mt-2 font-label-md text-label-md text-text-secondary">
            Todavía no hay medallas
          </p>
          <p className="mt-0.5 font-body-sm text-[11px] text-text-tertiary">
            Aparecerán cuando se puntúe la primera jornada.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-text-primary">Cuadro de honor</h3>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">Se actualiza tras cada jornada</p>
        </div>
        <Icon className="mb-1 text-[18px] text-text-tertiary" name="military_tech" />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {medals.map((medal) => (
          <div
            className="rounded-xl border border-border-subtle bg-surface-card p-3"
            key={medal.label}
          >
            <div className={`flex items-center gap-1.5 ${medal.tone}`}>
              <Icon className="text-[16px]" filled name={medal.icon} />
              <span className="font-label-badge text-[8px] uppercase tracking-[0.1em]">{medal.label}</span>
            </div>
            <p className="mt-1.5 font-label-lg text-label-lg text-text-primary">{medal.holder}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
