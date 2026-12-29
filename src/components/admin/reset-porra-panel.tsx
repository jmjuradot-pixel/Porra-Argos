"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { Toast } from "@/components/toast";
import { useStandings } from "@/hooks/use-standings";
import { resetPorra } from "@/lib/config";
import { refreshStore } from "@/lib/store";

export function ResetPorraPanel({ onToast }: { onToast: (message: string) => void }) {
  const { pot } = useStandings();
  const [open, setOpen] = useState(false);
  const [potEuros, setPotEuros] = useState(() => String(pot.prizeCents / 100).replace(".", ","));
  const [scoring, setScoring] = useState(true);
  const [acknowledged, setAcknowledged] = useState(false);
  const [typed, setTyped] = useState("");
  const [working, setWorking] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const potCents = Math.round(Number(potEuros.replace(",", ".")) * 100);
  const confirmed =
    acknowledged && typed.trim() === "RESET" && Number.isFinite(potCents) && potCents >= 0;

  const handleOpen = () => {
    setPotEuros(String(pot.prizeCents / 100).replace(".", ","));
    setScoring(true);
    setAcknowledged(false);
    setTyped("");
    setOpen(true);
  };

  const handleConfirm = async () => {
    if (!confirmed || working) {
      return;
    }

    setWorking(true);
    try {
      await resetPorra(potCents, scoring);
      await refreshStore();
      setOpen(false);
      onToast("Porra reiniciada: bote y puntuación actualizados");
    } catch {
      setToast("No se pudo reiniciar la porra. Inténtalo de nuevo.");
      window.setTimeout(() => setToast(null), 2600);
    } finally {
      setWorking(false);
    }
  };

  return (
    <section className="rounded-xl border border-border-subtle bg-surface-card p-3">
      <div className="flex items-start gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sevilla-red/10 text-sevilla-red">
          <Icon className="text-[19px]" name="restart_alt" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-label-md text-label-md text-text-primary">Reset de porra</p>
          <p className="mt-0.5 font-body-sm text-[11px] leading-relaxed text-text-secondary">
            Borra boletos, resultados, puntos, pagos y avisos; fija el bote actual y la puntuación.
            Solo disponible para el admin técnico.
          </p>
        </div>
      </div>

      <button
        className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-sevilla-red/30 bg-sevilla-red/10 font-label-md text-label-md text-sevilla-red"
        onClick={handleOpen}
        type="button"
      >
        <Icon className="text-[17px]" name="restart_alt" />
        Reset de porra
      </button>

      {open ? (
        <div
          aria-label="Confirmar reset de porra"
          className="mt-3 space-y-3 rounded-xl border border-sevilla-red/30 bg-surface-base p-3"
          role="dialog"
        >
          <p className="font-label-md text-label-md text-sevilla-red">Confirmación de reset</p>
          <p className="font-body-sm text-[11px] leading-relaxed text-text-secondary">
            Esta acción <strong>no se puede deshacer</strong>: se eliminarán todos los boletos,
            resultados, puntos, avisos y pagos registrados hasta ahora.
          </p>

          <label className="block">
            <span className="font-label-badge text-[9px] uppercase tracking-[0.08em] text-text-tertiary">
              Bote tras el reset (€)
            </span>
            <input
              aria-label="Bote tras el reset en euros"
              className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-card px-2 font-label-lg text-label-lg tabular-nums text-text-primary outline-none focus:border-sevilla-red/50"
              inputMode="decimal"
              onChange={(event) => setPotEuros(event.target.value)}
              value={potEuros}
            />
          </label>

          <label className="flex items-start gap-2 font-body-sm text-[11px] text-text-secondary">
            <input
              checked={scoring}
              className="mt-0.5"
              onChange={(event) => setScoring(event.target.checked)}
              type="checkbox"
            />
            <span>Activar puntuación y premios (desmarcar para jugar sin puntos).</span>
          </label>

          <label className="flex items-start gap-2 font-body-sm text-[11px] text-text-secondary">
            <input
              checked={acknowledged}
              className="mt-0.5"
              onChange={(event) => setAcknowledged(event.target.checked)}
              type="checkbox"
            />
            <span>Entiendo que se borrará todo y no se puede deshacer.</span>
          </label>

          <label className="block">
            <span className="font-body-sm text-[10px] text-text-tertiary">
              Escribe <strong>RESET</strong> para habilitar el botón:
            </span>
            <input
              aria-label="Escribe RESET para confirmar"
              autoComplete="off"
              className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-card px-2 font-label-md text-label-md text-text-primary outline-none focus:border-sevilla-red/50"
              onChange={(event) => setTyped(event.target.value)}
              placeholder="RESET"
              value={typed}
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <button
              className="h-9 rounded-lg border border-border-subtle bg-surface-card font-label-md text-label-md text-text-secondary"
              onClick={() => setOpen(false)}
              type="button"
            >
              Cancelar
            </button>
            <button
              className="h-9 rounded-lg bg-sevilla-red font-label-md text-label-md text-white disabled:opacity-40"
              disabled={!confirmed || working}
              onClick={handleConfirm}
              type="button"
            >
              {working ? "Reiniciando…" : "Confirmar reset"}
            </button>
          </div>
        </div>
      ) : null}

      <Toast message={toast} />
    </section>
  );
}
