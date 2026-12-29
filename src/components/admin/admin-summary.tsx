import { Icon } from "@/components/icon";
import { formatEuro } from "@/lib/utils";

type AdminSummaryProps = {
  roundNumber: number;
  collectedCents: number;
  totalCents: number;
  paidCount: number;
  pendingCount: number;
  participants: number;
};

export function AdminSummary({
  roundNumber,
  collectedCents,
  totalCents,
  paidCount,
  pendingCount,
  participants,
}: AdminSummaryProps) {
  const percent = totalCents === 0 ? 0 : Math.round((collectedCents / totalCents) * 100);

  return (
    <>
      <section className="relative overflow-hidden rounded-2xl border border-border-subtle bg-surface-card p-5">
        <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Icon className="text-[16px] text-primary" filled name="shield_person" />
              <span className="font-label-badge text-[9px] uppercase tracking-[0.14em] text-text-secondary">
                Cobros actuales
              </span>
            </div>
            <span className="rounded-full border border-border-subtle bg-surface-elevated px-2.5 py-1 font-label-badge text-[9px] uppercase tracking-[0.08em] text-text-secondary">
              Jornada {roundNumber}
            </span>
          </div>

          <div className="mt-3 flex items-end justify-between gap-3">
            <div>
              <p className="font-display text-display tabular-nums text-text-primary">
                {formatEuro(collectedCents)}
              </p>
              <p className="mt-1 font-body-sm text-body-sm text-text-secondary">
                de {formatEuro(totalCents)} en cuotas
              </p>
            </div>
            <p className="pb-1 font-headline-md text-headline-md tabular-nums text-primary">{percent}%</p>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface-elevated">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary-container to-primary"
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-border-subtle bg-surface-base/60 px-2.5 py-2">
              <p className="font-label-badge text-[8px] uppercase tracking-[0.08em] text-text-tertiary">Cobrado</p>
              <p className="mt-0.5 font-label-lg text-label-lg tabular-nums text-status-paid">
                {formatEuro(collectedCents)}
              </p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-surface-base/60 px-2.5 py-2">
              <p className="font-label-badge text-[8px] uppercase tracking-[0.08em] text-text-tertiary">Pendiente</p>
              <p className="mt-0.5 font-label-lg text-label-lg tabular-nums text-status-pending">
                {formatEuro(totalCents - collectedCents)}
              </p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-surface-base/60 px-2.5 py-2">
              <p className="font-label-badge text-[8px] uppercase tracking-[0.08em] text-text-tertiary">Cuotas</p>
              <p className="mt-0.5 font-label-lg text-label-lg tabular-nums text-text-primary">
                {paidCount}/{participants}
              </p>
            </div>
          </div>
        </div>
      </section>

      {pendingCount > 0 ? (
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-status-pending/20 bg-status-pending/5 px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-status-pending/10 text-status-pending">
            <Icon className="text-[17px]" name="pending_actions" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-label-md text-label-md text-text-primary">
              {pendingCount} {pendingCount === 1 ? "cuota pendiente" : "cuotas pendientes"}
            </p>
            <p className="font-body-sm text-[11px] text-text-secondary">Confirma cada Bizum al recibirlo.</p>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-status-paid/20 bg-status-paid/5 px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-status-paid/10 text-status-paid">
            <Icon className="text-[17px]" filled name="task_alt" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-label-md text-label-md text-text-primary">Todas las cuotas cobradas</p>
            <p className="font-body-sm text-[11px] text-text-secondary">El bote está completo.</p>
          </div>
        </div>
      )}
    </>
  );
}
