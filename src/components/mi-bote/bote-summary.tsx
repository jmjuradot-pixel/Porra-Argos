"use client";

import { Icon } from "@/components/icon";
import { usePayments } from "@/hooks/use-payments";
import { PAYMENT_FEE_CENTS } from "@/lib/payments";
import { formatEuro } from "@/lib/utils";

export function BoteSummary() {
  const { roster } = usePayments();
  const participants = roster.length;
  const paidMembers = roster.filter((member) => member.status === "paid").length;
  const feeCents = roster[0]?.amountCents ?? PAYMENT_FEE_CENTS;
  const totalCents = participants * feeCents;
  const collectedCents = roster
    .filter((member) => member.status === "paid")
    .reduce((sum, member) => sum + member.amountCents, 0);
  const pendingCents = totalCents - collectedCents;
  const paidPercent = totalCents === 0 ? 0 : Math.round((collectedCents / totalCents) * 100);
  const pendingMembers = participants - paidMembers;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-golden-ball/20 bg-surface-card p-5">
      <div className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full bg-golden-ball/10 blur-3xl" />
      <div className="relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Icon className="text-[16px] text-golden-ball" filled name="account_balance_wallet" />
            <span className="font-label-badge text-[9px] uppercase tracking-[0.14em] text-text-secondary">
              Bote actual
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
              {formatEuro(totalCents)}
            </p>
            <p className="mt-1 font-body-sm text-body-sm text-text-secondary">
              {participants} jugadores · cuota no anual de {formatEuro(feeCents)}
            </p>
          </div>
          <div className="pb-1 text-right">
            <p className="font-headline-sm text-headline-sm tabular-nums text-golden-ball">
              {formatEuro(collectedCents)}
            </p>
            <p className="font-body-sm text-[10px] text-text-tertiary">cobrado</p>
          </div>
        </div>

        <div className="mt-4">
          <div className="h-2 overflow-hidden rounded-full bg-surface-elevated">
            <div
              className="h-full rounded-full bg-gradient-to-r from-golden-ball/70 to-golden-ball"
              style={{ width: `${paidPercent}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between">
            <p className="font-body-sm text-[11px] text-text-tertiary">
              {paidMembers} de {participants} cuotas cobradas
            </p>
            <p className="font-label-badge text-[9px] uppercase tracking-[0.08em] text-status-pending">
              {pendingMembers} pendientes
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-border-subtle bg-surface-base/60 px-3 py-2">
            <p className="font-label-badge text-[8px] uppercase tracking-[0.1em] text-text-tertiary">
              Cobrado
            </p>
            <p className="mt-0.5 font-label-lg text-label-lg tabular-nums text-status-paid">
              {formatEuro(collectedCents)}
            </p>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface-base/60 px-3 py-2">
            <p className="font-label-badge text-[8px] uppercase tracking-[0.1em] text-text-tertiary">
              Pendiente
            </p>
            <p className="mt-0.5 font-label-lg text-label-lg tabular-nums text-status-pending">
              {formatEuro(pendingCents)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
