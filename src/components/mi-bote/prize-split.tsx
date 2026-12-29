"use client";

import { Icon } from "@/components/icon";
import { useStandings } from "@/hooks/use-standings";
import { formatEuro } from "@/lib/utils";

export function PrizeSplit() {
  const { pot, scoringEnabled } = useStandings();

  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-text-primary">Premios por jornada</h3>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            {scoringEnabled
              ? "El bote se lo lleva el boleto perfecto"
              : "Juego sin puntos · sin premios asignados"}
          </p>
        </div>
        <span className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-text-tertiary">
          {pot.activeRoundDecided ? `J${pot.activeRound} decidida` : `J${pot.activeRound} en juego`}
        </span>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-golden-ball/20 bg-surface-card">
        <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-golden-ball/10 text-golden-ball">
              <Icon className="text-[16px]" filled name="emoji_events" />
            </div>
            <div>
              <p className="font-label-md text-label-md text-text-primary">
                Bote en juego J{pot.activeRound}
              </p>
              <p className="font-body-sm text-[10px] text-text-tertiary">
                {scoringEnabled
                  ? `${pot.participants} × ${formatEuro(pot.feePerRoundCents)}${pot.carryOverCents > 0 ? ` + ${formatEuro(pot.carryOverCents)} acumulado` : ""}`
                  : `Bote fijado: ${formatEuro(pot.prizeCents)}`}
              </p>
            </div>
          </div>
          <p className="font-headline-sm text-headline-sm tabular-nums text-golden-ball">
            {formatEuro(pot.prizeCents)}
          </p>
        </div>

        {pot.payouts.length ? (
          pot.payouts.map((payout, index) => (
            <div
              className={`flex items-center gap-3 px-4 py-2.5 ${
                index < pot.payouts.length - 1 ? "border-b border-border-subtle" : ""
              }`}
              key={payout.round}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-elevated text-golden-ball">
                <Icon className="text-[16px]" filled name="crown" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-label-md text-label-md text-text-primary">
                  Jornada {payout.round} · {payout.winnerName}
                </p>
                <p className="font-body-sm text-[10px] text-text-tertiary">Boleto perfecto</p>
              </div>
              <p className="font-label-lg text-label-lg tabular-nums text-text-primary">
                {formatEuro(payout.prizeCents)}
              </p>
            </div>
          ))
        ) : (
          <div className="px-4 py-5 text-center">
            <p className="font-label-md text-label-md text-text-secondary">
              Todavía no se ha pagado ningún bote
            </p>
            <p className="mt-0.5 font-body-sm text-[11px] text-text-tertiary">
              El primer premio llega cuando alguien firme un boleto perfecto.
            </p>
          </div>
        )}
      </div>

      <p className="mt-2 flex items-start gap-1.5 font-body-sm text-[11px] text-text-tertiary">
        <Icon className="mt-0.5 text-[13px] text-golden-ball" filled name="savings" />
        Si nadie acierta los dos marcadores exactos y el 1X2, el bote se acumula para la jornada
        siguiente.
      </p>
    </section>
  );
}
