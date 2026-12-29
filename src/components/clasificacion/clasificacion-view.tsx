"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { useStandings } from "@/hooks/use-standings";
import { formatSeasonLabel } from "@/lib/fixtures";
import { cn } from "@/lib/utils";
import { MedalsGrid } from "./medals-grid";
import { Podium } from "./podium";
import { ShareInfographicButton } from "./share-infographic-button";
import { RoundKingCard } from "./round-king-card";
import { StandingsList } from "./standings-list";

type Tab = "general" | "jornada";

export function ClasificacionView() {
  const [tab, setTab] = useState<Tab>("general");
  const { activeRound, generalStandings, medals, pot, roundStandings, winner, scoringEnabled } =
    useStandings();

  const tabs: Array<{ id: Tab; label: string; icon: string }> = [
    { id: "general", label: "General", icon: "leaderboard" },
    { id: "jornada", label: `Jornada ${activeRound}`, icon: "today" },
  ];

  const standings = tab === "general" ? generalStandings : roundStandings;
  const players = generalStandings.length;
  const seasonLabel = formatSeasonLabel();

  if (!scoringEnabled) {
    return (
      <>
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-headline-md text-headline-md text-text-primary">Clasificación</h2>
            <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
              Temporada {seasonLabel} · Jornada {activeRound}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-border-subtle bg-surface-card px-4 py-8 text-center">
          <Icon className="text-[28px] text-text-tertiary" name="sports_score" />
          <p className="mt-2 font-label-md text-label-md text-text-primary">Juego sin puntos</p>
          <p className="mt-1 font-body-sm text-[11px] leading-relaxed text-text-secondary">
            La puntuación está desactivada. Puedes enviar boletos y probar resultados; cuando el
            administrador active los puntos, la clasificación y el bote se calcularán con los datos
            existentes.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-headline-md text-headline-md text-text-primary">Clasificación</h2>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            Temporada {seasonLabel} · Jornada {activeRound}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-card px-3 py-1.5">
            <Icon className="text-[14px] text-primary" name="groups" />
            <span className="font-label-md text-label-md text-text-secondary">
              {players} {players === 1 ? "jugador" : "jugadores"}
            </span>
          </div>
          <ShareInfographicButton potCents={pot.prizeCents} standings={generalStandings} />
        </div>
      </div>

      <div
        aria-label="Tipo de clasificación"
        className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-border-subtle bg-surface-card p-1"
        role="tablist"
      >
        {tabs.map((item) => {
          const active = tab === item.id;

          return (
            <button
              aria-selected={active}
              className={cn(
                "flex h-10 items-center justify-center gap-1.5 rounded-lg font-label-md text-label-md transition-colors",
                active
                  ? "bg-surface-interactive text-text-primary shadow-sm"
                  : "text-text-secondary hover:text-text-primary"
              )}
              key={item.id}
              onClick={() => setTab(item.id)}
              role="tab"
              type="button"
            >
              <Icon className="text-[16px]" filled={active} name={item.icon} />
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        {tab === "general" ? (
          generalStandings.length >= 3 ? (
            <Podium standings={generalStandings.slice(0, 3)} />
          ) : null
        ) : (
          <RoundKingCard roundNumber={activeRound} winner={winner} />
        )}
      </div>

      <section className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-label-badge text-[10px] uppercase tracking-[0.12em] text-text-tertiary">
            {tab === "general" ? "Tabla general" : "Puntos de la jornada"}
          </h3>
          <span className="font-body-sm text-[11px] text-text-tertiary">
            {tab === "general" ? `Temporada ${seasonLabel}` : `Jornada ${activeRound}`}
          </span>
        </div>

        {standings.length ? (
          <StandingsList
            showStats={tab === "general"}
            standings={standings}
          />
        ) : (
          <div className="rounded-xl border border-dashed border-border-subtle bg-surface-card px-4 py-8 text-center">
            <Icon className="text-[24px] text-text-tertiary" name="leaderboard" />
            <p className="mt-2 font-label-md text-label-md text-text-secondary">
              Aún no hay puntos
            </p>
            <p className="mt-0.5 font-body-sm text-[11px] text-text-tertiary">
              El organizador debe introducir los resultados de la jornada.
            </p>
          </div>
        )}
      </section>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-lg border border-border-subtle bg-surface-card px-3 py-2">
        <span className="flex items-center gap-1 font-body-sm text-[11px] text-text-tertiary">
          <span className="h-1.5 w-1.5 rounded-full bg-status-paid" /> 3 pts exacto
        </span>
        <span className="flex items-center gap-1 font-body-sm text-[11px] text-text-tertiary">
          <span className="h-1.5 w-1.5 rounded-full bg-status-pending" /> 1 pt signo
        </span>
        <span className="flex items-center gap-1 font-body-sm text-[11px] text-text-tertiary">
          <Icon className="text-[12px] text-primary" filled name="compare_arrows" /> 1 pt 1X2
        </span>
        <span className="flex items-center gap-1 font-body-sm text-[11px] text-text-tertiary">
          <Icon className="text-[12px] text-golden-ball" filled name="stars" /> Bola de Oro x2
        </span>
      </div>

      <div className="mt-6">
        <MedalsGrid medals={medals} />
      </div>
    </>
  );
}
