"use client";

import { Icon } from "@/components/icon";
import { useRoundControl } from "@/hooks/use-round-control";
import {
  formatRoundDeadline,
  setManualRoundState,
} from "@/lib/round-control";
import { cn } from "@/lib/utils";

const modeLabels = {
  auto: "Automático",
  open: "Abierto manualmente",
  closed: "Cerrado manualmente",
} as const;

export function RoundControlPanel() {
  const control = useRoundControl();

  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-text-primary">Cierre de apuestas</h3>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            Automático 1 h antes del inicio de la jornada
          </p>
        </div>
        <span
          className={cn(
            "flex items-center gap-1 rounded-full border px-2.5 py-1 font-label-badge text-[9px] uppercase tracking-[0.08em]",
            control.isOpen
              ? "border-status-paid/25 bg-status-paid/10 text-status-paid"
              : "border-sevilla-red/25 bg-sevilla-red/10 text-sevilla-red"
          )}
        >
          <Icon className="text-[12px]" filled name={control.isOpen ? "lock_open" : "lock"} />
          {control.isOpen ? "Abiertas" : "Cerradas"}
        </span>
      </div>

      <div className="mt-3 rounded-xl border border-border-subtle bg-surface-card p-3">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
              control.isOpen
                ? "bg-status-paid/10 text-status-paid"
                : "bg-sevilla-red/10 text-sevilla-red"
            )}
          >
            <Icon className="text-[18px]" name={control.isOpen ? "lock_open" : "lock"} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-label-md text-label-md text-text-primary">
              Cierre previsto: {formatRoundDeadline(control.lockAt)}
            </p>
            <p className="mt-0.5 font-body-sm text-[11px] text-text-secondary">
              Modo: {modeLabels[control.manual]}
              {control.manual === "open" && !control.autoOpen ? " · tiempo extra" : ""}
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-sevilla-red/25 bg-sevilla-red/5 font-label-md text-label-md text-sevilla-red disabled:opacity-40"
            disabled={control.manual === "closed"}
            onClick={() => void setManualRoundState("closed")}
            type="button"
          >
            <Icon className="text-[15px]" name="lock" />
            Cerrar ahora
          </button>
          <button
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-status-paid/25 bg-status-paid/5 font-label-md text-label-md text-status-paid disabled:opacity-40"
            disabled={control.manual === "open"}
            onClick={() => void setManualRoundState("open")}
            type="button"
          >
            <Icon className="text-[15px]" name="lock_open" />
            Abrir de nuevo
          </button>
        </div>

        {control.manual !== "auto" ? (
          <button
            className="mt-2 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-surface-base font-label-badge text-[9px] uppercase tracking-[0.06em] text-text-secondary"
            onClick={() => void setManualRoundState("auto")}
            type="button"
          >
            <Icon className="text-[14px]" name="restart_alt" />
            Volver al cierre automático
          </button>
        ) : null}

        <p className="mt-2 flex items-start gap-1.5 font-body-sm text-[10px] text-text-tertiary">
          <Icon className="mt-0.5 text-[13px]" name="info" />
          Abrir de nuevo da tiempo extra, pero los boletos ya enviados siguen bloqueados.
        </p>
      </div>
    </section>
  );
}
