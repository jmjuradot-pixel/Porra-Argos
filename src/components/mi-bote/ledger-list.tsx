"use client";

import { Icon } from "@/components/icon";
import { useStandings } from "@/hooks/use-standings";
import { formatEuro } from "@/lib/utils";

export function LedgerList() {
  const { ledger } = useStandings();

  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-text-primary">Movimientos</h3>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">Últimos cambios del bote</p>
        </div>
        <Icon className="mb-1 text-[18px] text-text-tertiary" name="receipt" />
      </div>

      {ledger.length ? (
        <ul className="mt-3 divide-y divide-border-subtle overflow-hidden rounded-xl border border-border-subtle bg-surface-card">
          {ledger.map((entry) => {
            const isCredit = entry.direction === "credit";

            return (
              <li className="flex items-center gap-3 px-4 py-3" key={entry.id}>
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    isCredit ? "bg-status-paid/10 text-status-paid" : "bg-sevilla-red/10 text-sevilla-red"
                  }`}
                >
                  <Icon className="text-[17px]" name={isCredit ? "south_west" : "north_east"} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-label-md text-label-md text-text-primary">{entry.label}</p>
                  <p className="truncate font-body-sm text-[10px] text-text-tertiary">
                    {entry.detail} · {entry.date}
                  </p>
                </div>
                <p
                  className={`shrink-0 font-label-lg text-label-lg tabular-nums ${
                    isCredit ? "text-status-paid" : "text-text-primary"
                  }`}
                >
                  {isCredit ? "+" : "-"}
                  {formatEuro(entry.amountCents)}
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-3 rounded-xl border border-dashed border-border-subtle bg-surface-card px-4 py-6 text-center">
          <Icon className="text-[22px] text-text-tertiary" name="receipt_long" />
          <p className="mt-2 font-label-md text-label-md text-text-secondary">Sin movimientos</p>
          <p className="mt-0.5 font-body-sm text-[11px] text-text-tertiary">
            Los cobros y premios aparecerán aquí.
          </p>
        </div>
      )}
    </section>
  );
}
