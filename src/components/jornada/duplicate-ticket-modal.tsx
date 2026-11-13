"use client";

import { useEffect } from "react";
import { Icon } from "@/components/icon";

export function DuplicateTicketModal({
  holder,
  onClose,
}: {
  holder: string | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!holder) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [holder, onClose]);

  if (!holder) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        aria-labelledby="duplicate-title"
        aria-modal="true"
        className="w-full max-w-[480px] rounded-t-2xl border border-sevilla-red/30 bg-surface-card p-5 pb-8 shadow-2xl sm:rounded-2xl sm:pb-5"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border-prominent sm:hidden" />

        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sevilla-red/25 bg-sevilla-red/10 text-sevilla-red">
            <Icon className="text-[22px]" filled name="content_copy" />
          </div>
          <div className="min-w-0">
            <h3 className="font-headline-sm text-headline-sm text-text-primary" id="duplicate-title">
              Boleto repetido
            </h3>
            <p className="mt-1 font-body-sm text-body-sm text-text-secondary">
              Ese boleto completo ya lo tiene{" "}
              <span className="font-label-md text-label-md text-text-primary">{holder}</span>.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-sevilla-red/20 bg-sevilla-red/5 px-3 py-2.5">
          <p className="font-body-sm text-body-sm text-text-secondary">
            No se ha guardado tu apuesta. Cambia al menos un marcador o el 1X2 del desempate para
            tener una combinación distinta.
          </p>
        </div>

        <button
          className="mt-4 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container font-label-md text-label-md text-on-primary"
          onClick={onClose}
          type="button"
        >
          <Icon className="text-[17px]" name="edit" />
          Cambiar mi boleto
        </button>
      </div>
    </div>
  );
}
