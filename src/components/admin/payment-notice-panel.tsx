"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import {
  PAYMENT_FEE_CENTS,
  publishPaymentNotice,
  withdrawPaymentNotice,
} from "@/lib/payments";
import type { PaymentNotice } from "@/lib/types";
import { formatEuro } from "@/lib/utils";

function formatDay(value: string) {
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export function PaymentNoticePanel({
  notice,
  onToast,
}: {
  notice: PaymentNotice | null;
  onToast: (message: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const amountCents = notice?.amountCents ?? PAYMENT_FEE_CENTS;

  const handlePublish = async () => {
    try {
      await publishPaymentNotice();
      setConfirming(false);
      onToast("Aviso de pago publicado en la app");
    } catch {
      onToast("No se pudo publicar el aviso. Inténtalo de nuevo.");
    }
  };

  const handleWithdraw = async () => {
    try {
      await withdrawPaymentNotice();
      onToast("Aviso de pago retirado");
    } catch {
      onToast("No se pudo retirar el aviso. Inténtalo de nuevo.");
    }
  };

  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-text-primary">Aviso de cuota</h3>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            Bizum de {formatEuro(amountCents)} · no anual
          </p>
        </div>
        <span
          className={
            notice?.active
              ? "rounded-full border border-status-pending/25 bg-status-pending/10 px-2.5 py-1 font-label-badge text-[9px] uppercase tracking-[0.08em] text-status-pending"
              : "rounded-full border border-border-subtle bg-surface-elevated px-2.5 py-1 font-label-badge text-[9px] uppercase tracking-[0.08em] text-text-tertiary"
          }
        >
          {notice?.active ? "Aviso activo" : "Sin aviso"}
        </span>
      </div>

      <div className="mt-3 rounded-xl border border-border-subtle bg-surface-card p-3">
        {notice?.active ? (
          <div className="flex items-start gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-status-pending/10 text-status-pending">
              <Icon className="text-[18px]" filled name="campaign" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-label-md text-label-md text-text-primary">
                Aviso publicado el {formatDay(notice.requestedAt)}
              </p>
              <p className="mt-0.5 font-body-sm text-[11px] text-text-secondary">
                Los jugadores con la cuota pendiente ven el aviso en la app.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-base text-text-tertiary">
              <Icon className="text-[18px]" name="notifications_off" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-label-md text-label-md text-text-primary">No hay ningún aviso activo</p>
              <p className="mt-0.5 font-body-sm text-[11px] text-text-secondary">
                Publica un aviso cuando toque realizar un nuevo pago.
              </p>
            </div>
          </div>
        )}

        {confirming ? (
          <div className="mt-3 rounded-lg border border-status-pending/25 bg-status-pending/5 p-3">
            <p className="font-label-md text-label-md text-text-primary">
              ¿Publicar un nuevo aviso de {formatEuro(amountCents)}?
            </p>
            <p className="mt-1 font-body-sm text-[11px] text-text-secondary">
              Todas las cuotas volverán a estar pendientes, incluidos los pagos ya confirmados.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                className="h-9 rounded-lg border border-border-subtle bg-surface-card font-label-md text-label-md text-text-secondary"
                onClick={() => setConfirming(false)}
                type="button"
              >
                Cancelar
              </button>
              <button
                className="h-9 rounded-lg bg-primary-container font-label-md text-label-md text-on-primary"
                onClick={handlePublish}
                type="button"
              >
                Sí, publicar
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-3 flex gap-2">
            <button
              className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary-container font-label-md text-label-md text-on-primary"
              onClick={() => setConfirming(true)}
              type="button"
            >
              <Icon className="text-[17px]" name={notice?.active ? "restart_alt" : "campaign"} />
              {notice?.active ? "Nueva cuota" : "Publicar aviso"}
            </button>
            {notice?.active ? (
              <button
                className="flex h-10 items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-surface-card px-3 font-label-md text-label-md text-text-secondary"
                onClick={handleWithdraw}
                type="button"
              >
                <Icon className="text-[16px]" name="visibility_off" />
                Retirar
              </button>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
