"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { Toast } from "@/components/toast";
import { useConfig } from "@/hooks/use-config";
import { setConfig } from "@/lib/config";
import { formatEuro } from "@/lib/utils";

export function GameSettingsPanel() {
  const { config, ready } = useConfig();
  const [feeEuros, setFeeEuros] = useState("2");
  const [rounds, setRounds] = useState("5");
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || dirty) {
      return;
    }

    setFeeEuros(String(config.feePerRoundCents / 100));
    setRounds(String(config.roundsPerPayment));
  }, [config, dirty, ready]);

  const feeCents = Math.round(Number(feeEuros.replace(",", ".")) * 100);
  const roundsValue = Math.round(Number(rounds));
  const valid =
    Number.isFinite(feeCents) && feeCents > 0 && Number.isFinite(roundsValue) && roundsValue > 0;
  const blockCents = valid ? feeCents * roundsValue : 0;

  const handleSave = async () => {
    if (!valid) {
      setToast("Revisa la cuota y las jornadas por pago");
      window.setTimeout(() => setToast(null), 2400);
      return;
    }

    try {
      await setConfig({ feePerRoundCents: feeCents, roundsPerPayment: roundsValue });
      setDirty(false);
      setToast("Ajustes guardados");
    } catch {
      setToast("No se pudieron guardar los ajustes. Inténtalo de nuevo.");
    }

    window.setTimeout(() => setToast(null), 2400);
  };

  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-text-primary">Ajustes de la porra</h3>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            Cuota por jornada y bloque de pago
          </p>
        </div>
        <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 font-label-badge text-[9px] uppercase tracking-[0.08em] text-primary">
          Config
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="rounded-xl border border-border-subtle bg-surface-card px-3 py-2.5">
          <span className="font-label-badge text-[8px] uppercase tracking-[0.1em] text-text-tertiary">
            Cuota por jornada (€)
          </span>
          <input
            aria-label="Cuota por jornada en euros"
            className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-2 font-label-lg text-label-lg tabular-nums text-text-primary outline-none focus:border-primary/50"
            inputMode="decimal"
            onChange={(event) => {
              setDirty(true);
              setFeeEuros(event.target.value);
            }}
            value={feeEuros}
          />
        </label>

        <label className="rounded-xl border border-border-subtle bg-surface-card px-3 py-2.5">
          <span className="font-label-badge text-[8px] uppercase tracking-[0.1em] text-text-tertiary">
            Jornadas por pago
          </span>
          <input
            aria-label="Jornadas por pago"
            className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-2 font-label-lg text-label-lg tabular-nums text-text-primary outline-none focus:border-primary/50"
            inputMode="numeric"
            onChange={(event) => {
              setDirty(true);
              setRounds(event.target.value);
            }}
            value={rounds}
          />
        </label>
      </div>

      <div className="mt-2 flex items-center justify-between rounded-lg border border-border-subtle bg-surface-base/60 px-3 py-2">
        <span className="font-body-sm text-body-sm text-text-secondary">
          Bloque a cobrar por Bizum
        </span>
        <span className="font-label-lg text-label-lg tabular-nums text-golden-ball">
          {formatEuro(blockCents)}
        </span>
      </div>

      <button
        className="mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container font-label-md text-label-md text-on-primary transition-opacity disabled:opacity-40"
        disabled={!valid}
        onClick={handleSave}
        type="button"
      >
        <Icon className="text-[17px]" name="tune" />
        Guardar ajustes
      </button>

      <Toast message={toast} />
    </section>
  );
}
