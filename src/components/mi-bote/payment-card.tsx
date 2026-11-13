"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { usePayments } from "@/hooks/use-payments";
import { useSession } from "@/hooks/use-session";
import {
  currentMemberPayment,
  PAYMENT_FEE_CENTS,
  paymentConcept,
} from "@/lib/payments";
import { formatEuro } from "@/lib/utils";

function formatDay(value: string) {
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(new Date(value))
    .replace(/\./g, "");
}

export function PaymentCard() {
  const [receiptOpen, setReceiptOpen] = useState(false);
  const { session } = useSession();
  const { roster, notice } = usePayments();
  const member = currentMemberPayment(roster, session);

  if (!session) {
    return null;
  }

  const paid = member?.status === "paid";
  const amountCents = member?.amountCents ?? notice?.amountCents ?? PAYMENT_FEE_CENTS;
  const concept = member?.concept ?? paymentConcept(session.name);
  const noticePending = Boolean(notice?.active && !paid);
  const statusLabel = paid ? "Al día" : noticePending ? "Pendiente" : "Sin aviso";
  const detail = paid
    ? `Pagado el ${member?.paidAt ?? "—"} por Bizum`
    : noticePending
      ? `Aviso del ${formatDay(notice?.requestedAt ?? new Date().toISOString())} · pendiente`
      : "Sin aviso de pago activo";

  return (
    <section className="rounded-2xl border border-primary/25 bg-primary/5 p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/15 font-label-lg text-primary">
          {session.initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-label-lg text-label-lg text-text-primary">Tu cuota</p>
          <p className="truncate font-body-sm text-body-sm text-text-secondary">
            Cuota por Bizum · no anual
          </p>
        </div>
        <span
          className={
            paid
              ? "flex shrink-0 items-center gap-1 rounded-full border border-status-paid/25 bg-status-paid/10 px-2 py-1"
              : noticePending
                ? "flex shrink-0 items-center gap-1 rounded-full border border-status-pending/25 bg-status-pending/10 px-2 py-1"
                : "flex shrink-0 items-center gap-1 rounded-full border border-border-subtle bg-surface-elevated px-2 py-1"
          }
        >
          <Icon
            className={
              paid
                ? "text-[13px] text-status-paid"
                : noticePending
                  ? "text-[13px] text-status-pending"
                  : "text-[13px] text-text-tertiary"
            }
            filled
            name={paid ? "check_circle" : noticePending ? "schedule" : "notifications_off"}
          />
          <span
            className={
              paid
                ? "font-label-badge text-[9px] uppercase tracking-[0.08em] text-status-paid"
                : noticePending
                  ? "font-label-badge text-[9px] uppercase tracking-[0.08em] text-status-pending"
                  : "font-label-badge text-[9px] uppercase tracking-[0.08em] text-text-tertiary"
            }
          >
            {statusLabel}
          </span>
        </span>
      </div>

      {noticePending ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-status-pending/20 bg-status-pending/5 px-3 py-2.5">
          <Icon className="mt-0.5 text-[16px] text-status-pending" filled name="campaign" />
          <div>
            <p className="font-label-md text-label-md text-text-primary">Nuevo pago solicitado</p>
            <p className="mt-0.5 font-body-sm text-[11px] text-text-secondary">
              {notice?.message} Realiza un Bizum de {formatEuro(amountCents)} al organizador.
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-3 flex items-end justify-between gap-3 border-t border-primary/10 pt-3">
        <div>
          <p className="font-headline-md text-headline-md tabular-nums text-text-primary">
            {formatEuro(amountCents)}
          </p>
          <p className="font-body-sm text-[11px] text-text-tertiary">{detail}</p>
        </div>
        {paid ? (
          <button
            className="flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-card px-3 font-label-md text-label-md text-text-secondary transition-colors hover:text-primary"
            onClick={() => setReceiptOpen((value) => !value)}
            type="button"
          >
            <Icon className="text-[15px]" name="receipt_long" />
            {receiptOpen ? "Ocultar" : "Justificante"}
          </button>
        ) : null}
      </div>

      {paid && receiptOpen ? (
        <div className="mt-3 rounded-xl border border-border-subtle bg-surface-base p-3">
          <div className="flex items-center justify-between">
            <p className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-text-tertiary">
              Justificante de cuota
            </p>
            <span className="font-label-badge text-[9px] text-status-paid">CONFIRMADO</span>
          </div>
          <div className="mt-2 space-y-1 font-body-sm text-[11px] text-text-secondary">
            <div className="flex justify-between gap-3">
              <span>Tipo</span>
              <span className="text-text-primary">Cuota no anual</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Concepto</span>
              <span className="text-text-primary">{concept}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span>Importe</span>
              <span className="text-text-primary">{formatEuro(amountCents)}</span>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
