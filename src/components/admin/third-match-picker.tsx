"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { Toast } from "@/components/toast";
import { useFixturesVersion } from "@/hooks/use-fixtures-version";
import { useSecondMatch, useThirdMatch } from "@/hooks/use-third-match";
import { isDerbyRound } from "@/lib/fixtures";
import { extraMatches } from "@/lib/mock-data";
import { setSelectedSecondMatch, setSelectedThirdMatch } from "@/lib/shared-predictions";
import { cn } from "@/lib/utils";

export function ThirdMatchPicker() {
  useFixturesVersion();
  const selected = useThirdMatch();
  const selectedSecond = useSecondMatch();
  const isDerby = isDerbyRound();
  const [choice, setChoice] = useState(selected.id);
  const [secondChoice, setSecondChoice] = useState(selectedSecond.id);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setChoice(selected.id);
  }, [selected.id]);

  useEffect(() => {
    setSecondChoice(selectedSecond.id);
  }, [selectedSecond.id]);

  const handleSave = async () => {
    try {
      await setSelectedThirdMatch(choice);
      setToast("Partido desempate actualizado");
    } catch {
      setToast("No se pudo guardar el desempate. Inténtalo de nuevo.");
    }

    window.setTimeout(() => setToast(null), 2400);
  };

  const handleSaveSecond = async () => {
    try {
      await setSelectedSecondMatch(secondChoice);
      setToast("2º partido (Derbi) actualizado");
    } catch {
      setToast("No se pudo guardar el 2º partido. Inténtalo de nuevo.");
    }

    window.setTimeout(() => setToast(null), 2400);
  };

  const changed = choice !== selected.id;
  const secondChanged = secondChoice !== selectedSecond.id;

  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-text-primary">Partido desempate</h3>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            Elige el tercer partido de la jornada
          </p>
        </div>
        <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 font-label-badge text-[9px] uppercase tracking-[0.08em] text-primary">
          1X2
        </span>
      </div>

      <p className="mt-2 font-body-sm text-[11px] text-text-secondary">
        Los jugadores no pronostican marcador: solo eligen 1, X o 2. Si alguien acierta los dos
        marcadores y este signo, se lleva el premio.
      </p>

      <div className="mt-3 space-y-2">
        {extraMatches.map((match) => {
          const active = choice === match.id;
          const saved = selected.id === match.id;

          return (
            <button
              aria-pressed={active}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors",
                active
                  ? "border-primary/40 bg-primary/5"
                  : "border-border-subtle bg-surface-card hover:border-border-prominent"
              )}
              key={match.id}
              onClick={() => setChoice(match.id)}
              type="button"
            >
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border",
                  active
                    ? "border-primary/40 bg-primary/15 text-primary"
                    : "border-border-subtle bg-surface-base text-text-tertiary"
                )}
              >
                <Icon className="text-[17px]" filled={active} name={active ? "radio_button_checked" : "radio_button_unchecked"} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate font-label-md text-label-md text-text-primary">
                    {match.home.short} <span className="text-text-tertiary">vs</span> {match.away.short}
                  </p>
                  {saved ? (
                    <span className="shrink-0 rounded-full bg-status-paid/10 px-1.5 py-0.5 font-label-badge text-[7px] uppercase tracking-[0.06em] text-status-paid">
                      Actual
                    </span>
                  ) : null}
                </div>
                <p className="truncate font-body-sm text-[10px] text-text-tertiary">
                  {match.competition} · {match.kickoffLabel} · {match.stadium}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <button
        className="mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container font-label-md text-label-md text-on-primary transition-opacity disabled:opacity-40"
        disabled={!changed}
        onClick={handleSave}
        type="button"
      >
        <Icon className="text-[17px]" name="save" />
        {changed ? "Guardar desempate" : "Desempate guardado"}
      </button>

      {isDerby ? (
        <div className="mt-6 border-t border-border-subtle pt-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h3 className="font-headline-sm text-headline-sm text-text-primary">2º Partido · Semana de Derbi</h3>
              <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
                Sevilla y Betis juegan entre sí: elige el 2º partido con marcador exacto
              </p>
            </div>
            <span className="rounded-full border border-golden-ball/30 bg-golden-ball/10 px-2.5 py-1 font-label-badge text-[9px] uppercase tracking-[0.08em] text-golden-ball">
              Derbi
            </span>
          </div>

          <div className="mt-3 space-y-2">
            {extraMatches
              .filter((match) => match.id !== choice)
              .map((match) => {
                const active = secondChoice === match.id;
                const saved = selectedSecond.id === match.id;

                return (
                  <button
                    aria-pressed={active}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors",
                      active
                        ? "border-golden-ball/40 bg-golden-ball/5"
                        : "border-border-subtle bg-surface-card hover:border-border-prominent"
                    )}
                    key={match.id}
                    onClick={() => setSecondChoice(match.id)}
                    type="button"
                  >
                    <div
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border",
                        active
                          ? "border-golden-ball/40 bg-golden-ball/15 text-golden-ball"
                          : "border-border-subtle bg-surface-base text-text-tertiary"
                      )}
                    >
                      <Icon className="text-[17px]" filled={active} name={active ? "radio_button_checked" : "radio_button_unchecked"} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate font-label-md text-label-md text-text-primary">
                          {match.home.short} <span className="text-text-tertiary">vs</span> {match.away.short}
                        </p>
                        {saved ? (
                          <span className="shrink-0 rounded-full bg-status-paid/10 px-1.5 py-0.5 font-label-badge text-[7px] uppercase tracking-[0.06em] text-status-paid">
                            Actual
                          </span>
                        ) : null}
                      </div>
                      <p className="truncate font-body-sm text-[10px] text-text-tertiary">
                        {match.competition} · {match.kickoffLabel} · {match.stadium}
                      </p>
                    </div>
                  </button>
                );
              })}
          </div>

          <button
            className="mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container font-label-md text-label-md text-on-primary transition-opacity disabled:opacity-40"
            disabled={!secondChanged}
            onClick={handleSaveSecond}
            type="button"
          >
            <Icon className="text-[17px]" name="save" />
            {secondChanged ? "Guardar 2º partido (Derbi)" : "2º partido guardado"}
          </button>
        </div>
      ) : null}

      <Toast message={toast} />
    </section>
  );
}
