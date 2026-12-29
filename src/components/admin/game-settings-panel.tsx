"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { Toast } from "@/components/toast";
import { useConfig } from "@/hooks/use-config";
import { useStandings } from "@/hooks/use-standings";
import { setConfig } from "@/lib/config";
import { formatEuro } from "@/lib/utils";

function euros(cents: number) {
  return String(cents / 100).replace(".", ",");
}

export function GameSettingsPanel() {
  const { config, ready } = useConfig();
  const { pot } = useStandings();
  const [feeEuros, setFeeEuros] = useState("2");
  const [rounds, setRounds] = useState("5");
  const [potEuros, setPotEuros] = useState("0");
  const [scoring, setScoring] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || dirty) {
      return;
    }

    setFeeEuros(euros(config.feePerRoundCents));
    setRounds(String(config.roundsPerPayment));
    setPotEuros(euros(pot.prizeCents));
    setScoring(config.scoringEnabled);
  }, [config, dirty, pot.prizeCents, ready]);

  const feeCents = Math.round(Number(feeEuros.replace(",", ".")) * 100);
  const roundsValue = Math.round(Number(rounds));
  const desiredPotCents = Math.round(Number(potEuros.replace(",", ".")) * 100);
  const automaticPotCents = Math.max(0, pot.prizeCents - Math.max(0, pot.potOffsetCents));
  const potOffsetCents = Number.isFinite(desiredPotCents)
    ? Math.max(0, desiredPotCents - automaticPotCents)
    : Math.max(0, config.potOffsetCents);
  const valid =
    Number.isFinite(feeCents) && feeCents > 0 && Number.isFinite(roundsValue) && roundsValue > 0 &&
    Number.isFinite(desiredPotCents) && desiredPotCents >= automaticPotCents;
  const blockCents = Number.isFinite(feeCents) && feeCents > 0 && Number.isFinite(roundsValue) && roundsValue > 0
    ? feeCents * roundsValue
    : 0;

  const handleSave = async () => {
    if (!valid) {
      setToast(`Revisa la cuota, las jornadas y el bote (mínimo ${formatEuro(automaticPotCents)})`);
      window.setTimeout(() => setToast(null), 2400);
      return;
    }

    try {
      await setConfig({
        feePerRoundCents: feeCents,
        roundsPerPayment: roundsValue,
        potOffsetCents,
        scoringEnabled: scoring,
      });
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
            Cuota, bote y puntuación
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
        <span className="font-body-sm text-body-sm text-text-secondary">Bloque a cobrar por Bizum</span>
        <span className="font-label-lg text-label-lg tabular-nums text-golden-ball">
          {formatEuro(blockCents)}
        </span>
      </div>

      <label className="mt-3 block rounded-xl border border-golden-ball/25 bg-golden-ball-subtle px-3 py-2.5">
        <span className="font-label-badge text-[8px] uppercase tracking-[0.1em] text-text-tertiary">
          Bote actual (€) · editable
        </span>
        <div className="mt-1 flex items-center gap-2">
          <input
            aria-label="Bote actual en euros"
            className="h-9 w-full rounded-lg border border-border-subtle bg-surface-base px-2 font-label-lg text-label-lg tabular-nums text-text-primary outline-none focus:border-golden-ball/50"
            inputMode="decimal"
            onChange={(event) => {
              setDirty(true);
              setPotEuros(event.target.value);
            }}
            value={potEuros}
          />
        </div>
        <p className="mt-1 font-body-sm text-[10px] text-text-secondary">
          Fija el importe del bote ahora (por ejemplo el arrastre de la temporada pasada). Después
          sigue acumulando automáticamente las jornadas sin ganador. Mínimo ya acumulado por
          jornadas: {formatEuro(automaticPotCents)}.
        </p>
      </label>

      <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-card px-3 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="font-label-md text-label-md text-text-primary">Jugar con puntos</p>
          <p className="mt-0.5 font-body-sm text-[10px] text-text-secondary">
            Si se desactiva, se pueden probar boletos y resultados sin clasificación ni premios.
          </p>
        </div>
        <button
          aria-pressed={scoring}
          className={
            scoring
              ? "flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-primary-container px-3 font-label-md text-label-md text-on-primary"
              : "flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-base px-3 font-label-md text-label-md text-text-secondary"
          }
          onClick={() => {
            setDirty(true);
            setScoring((value) => !value);
          }}
          type="button"
        >
          <Icon className="text-[16px]" name={scoring ? "check_circle" : "toggle_off"} />
          {scoring ? "Activado" : "Sin puntos"}
        </button>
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
