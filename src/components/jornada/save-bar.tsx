"use client";

import { Icon } from "@/components/icon";

type SaveBarProps = {
  dirty: boolean;
  saving: boolean;
  saved: boolean;
  closed: boolean;
  lastSavedAt: string;
  onSave: () => void;
};

export function SaveBar({
  dirty,
  saving,
  saved,
  closed,
  lastSavedAt,
  onSave,
}: SaveBarProps) {
  const locked = saved || closed;
  const title = saved ? "Boleto enviado" : closed ? "Apuestas cerradas" : dirty ? "Boleto sin guardar" : "Boleto sin enviar";
  const detail = saved
    ? "La apuesta ya no se puede editar"
    : closed
      ? "El organizador puede reabrir las apuestas"
      : dirty
        ? "Pulsa guardar para enviarlo"
        : "Completa tu boleto y envíalo";
  const buttonLabel = saved ? "Enviado" : closed ? "Cerrado" : saving ? "Enviando" : dirty ? "Guardar" : "Guardar";

  return (
    <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] z-40">
      <div className="mx-auto w-full max-w-[480px] px-margin pb-2">
        <div className="flex items-center gap-3 rounded-xl border border-border-prominent bg-surface-elevated/95 p-2.5 shadow-2xl backdrop-blur-xl">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                saved || (!closed && !dirty)
                  ? "bg-status-paid/10 text-status-paid"
                  : closed
                    ? "bg-sevilla-red/10 text-sevilla-red"
                    : "bg-status-pending/10 text-status-pending"
              }`}
            >
              <Icon
                className="text-[17px]"
                name={saved ? "lock" : closed ? "lock_clock" : dirty ? "edit_note" : "cloud_done"}
              />
            </div>
            <div className="min-w-0">
              <p className="truncate font-label-md text-label-md text-text-primary">{title}</p>
              <p className="truncate font-body-sm text-[11px] text-text-tertiary">
                {saved ? detail : closed ? detail : dirty ? detail : `Enviado ${lastSavedAt}`}
              </p>
            </div>
          </div>

          <button
            className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary-container px-4 font-label-md text-label-md text-on-primary transition-opacity disabled:opacity-50"
            disabled={locked || !dirty || saving}
            onClick={onSave}
            type="button"
          >
            <Icon className="text-[17px]" name={saving ? "sync" : saved ? "check_circle" : closed ? "lock" : "save"} />
            {buttonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
