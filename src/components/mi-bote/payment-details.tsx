"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { Toast } from "@/components/toast";
import { useSession } from "@/hooks/use-session";
import { organizer } from "@/lib/mock-data";
import { paymentConcept } from "@/lib/payments";

async function copyToClipboard(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand("copy");
    document.body.removeChild(textarea);
    return success;
  }
}

export function PaymentDetails() {
  const [toast, setToast] = useState<string | null>(null);
  const { session } = useSession();
  const concept = session ? paymentConcept(session.name) : "PORRA-ARGOS-TUNOMBRE";

  const handleCopy = async (value: string, label: string) => {
    const copied = await copyToClipboard(value);
    setToast(copied ? `${label} copiado` : "No se pudo copiar");
    window.setTimeout(() => setToast(null), 2000);
  };

  return (
    <section>
      <h3 className="font-headline-sm text-headline-sm text-text-primary">Cómo pagar</h3>
      <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
        Bizum al organizador cuando se publique un aviso · cuota no anual
      </p>

      <div className="mt-3 overflow-hidden rounded-xl border border-border-subtle bg-surface-card">
        <button
          className="flex w-full items-center gap-3 border-b border-border-subtle px-4 py-3 text-left"
          onClick={() => handleCopy(organizer.phone, "Teléfono")}
          type="button"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="text-[18px]" name="smartphone" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-label-badge text-[8px] uppercase tracking-[0.1em] text-text-tertiary">
              Bizum al organizador
            </p>
            <p className="truncate font-label-lg text-label-lg tabular-nums text-text-primary">{organizer.phone}</p>
          </div>
          <Icon className="text-[17px] text-text-tertiary" name="content_copy" />
        </button>

        <button
          className="flex w-full items-center gap-3 px-4 py-3 text-left"
          onClick={() => handleCopy(concept, "Concepto")}
          type="button"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-golden-ball/10 text-golden-ball">
            <Icon className="text-[18px]" name="label" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-label-badge text-[8px] uppercase tracking-[0.1em] text-text-tertiary">
              Concepto del Bizum
            </p>
            <p className="truncate font-label-lg text-label-lg text-text-primary">{concept}</p>
          </div>
          <Icon className="text-[17px] text-text-tertiary" name="content_copy" />
        </button>
      </div>

      <p className="mt-2 flex items-start gap-1.5 font-body-sm text-[11px] text-text-tertiary">
        <Icon className="mt-0.5 text-[13px] text-text-tertiary" name="info" />
        Sin el concepto correcto el pago puede tardar en validarse. Avisa al organizador tras enviarlo.
      </p>

      <Toast message={toast} />
    </section>
  );
}
