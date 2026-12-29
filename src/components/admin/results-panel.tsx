"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { Toast } from "@/components/toast";
import { ScoreStepper } from "@/components/jornada/score-stepper";
import { useFixturesVersion } from "@/hooks/use-fixtures-version";
import { useSession } from "@/hooks/use-session";
import { useStandings } from "@/hooks/use-standings";
import { useThirdMatch } from "@/hooks/use-third-match";
import { currentRound } from "@/lib/mock-data";
import {
  clearRoundResult,
  getRoundResult,
  RESULTS_EVENT,
  saveRoundResult,
} from "@/lib/results";
import { rankTickets } from "@/lib/scoring";
import { getTickets, TICKETS_EVENT } from "@/lib/shared-predictions";
import { importFinishedResults } from "@/lib/sync-results";
import type { PredictionTicket, RoundResult, ThirdPick } from "@/lib/types";
import { cn } from "@/lib/utils";

const picks: Array<{ value: ThirdPick; label: string; hint: string }> = [
  { value: "1", label: "1", hint: "Local" },
  { value: "X", label: "X", hint: "Empate" },
  { value: "2", label: "2", hint: "Visitante" },
];

function initialResult(roundNumber: number): RoundResult {
  return (
    getRoundResult(roundNumber) ?? {
      roundNumber,
      sevilla: null,
      betis: null,
      thirdMatchId: "",
      thirdPick: null,
      updatedAt: null,
    }
  );
}

export function ResultsPanel() {
  useFixturesVersion();
  const { session } = useSession();
  const thirdMatch = useThirdMatch();
  const { activeRound, scoringEnabled } = useStandings();
  const [result, setResult] = useState<RoundResult>(() => initialResult(activeRound));
  const [tickets, setTickets] = useState<PredictionTicket[]>(() => getTickets());
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setResult(initialResult(activeRound));

    sync();
    window.addEventListener(RESULTS_EVENT, sync);
    return () => window.removeEventListener(RESULTS_EVENT, sync);
  }, [activeRound]);

  useEffect(() => {
    const sync = () => setTickets(getTickets());

    sync();
    window.addEventListener(TICKETS_EVENT, sync);
    return () => window.removeEventListener(TICKETS_EVENT, sync);
  }, []);

  const complete = Boolean(result.sevilla && result.betis && result.thirdPick);

  const preview = useMemo(() => {
    if (!complete) {
      return null;
    }

    const resolved: RoundResult = { ...result, thirdMatchId: thirdMatch.id };
    const ranked = rankTickets(tickets, resolved);

    return ranked[0] ?? null;
  }, [complete, result, thirdMatch.id, tickets]);

  const perfect = useMemo(() => {
    if (!complete) {
      return null;
    }

    const resolved: RoundResult = { ...result, thirdMatchId: thirdMatch.id };
    return rankTickets(tickets, resolved).find((score) => score.perfect) ?? null;
  }, [complete, result, thirdMatch.id, tickets]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2400);
  };

  const updateScore = (
    key: "sevilla" | "betis",
    side: "home" | "away",
    value: number
  ) => {
    setResult((previous) => {
      const current = previous[key] ?? { home: 0, away: 0 };
      return { ...previous, [key]: { ...current, [side]: value } };
    });
  };

  const handleSave = async () => {
    if (!complete || saving) {
      return;
    }

    setSaving(true);

    try {
      const stored = await saveRoundResult({
        ...result,
        roundNumber: activeRound,
        thirdMatchId: thirdMatch.id,
      });
      setResult(stored);
      showToast(`Resultado de la Jornada ${activeRound} guardado`);
    } catch {
      showToast("No se pudo guardar el resultado. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const handleClear = async () => {
    try {
      await clearRoundResult(activeRound);
      setResult(initialResult(activeRound));
      showToast("Resultado eliminado");
    } catch {
      showToast("No se pudo borrar el resultado. Inténtalo de nuevo.");
    }
  };

  const handleSyncLaLiga = async () => {
    if (syncing) {
      return;
    }

    setSyncing(true);

    try {
      const { checked, updated } = await importFinishedResults();
      showToast(
        updated > 0
          ? `${updated} resultado${updated === 1 ? "" : "s"} importado${updated === 1 ? "" : "s"} de LaLiga`
          : checked > 0
            ? "Los resultados de LaLiga ya están al día"
            : "Aún no hay resultados terminados para jornadas con boletos"
      );
    } catch {
      showToast("No se pudo sincronizar con LaLiga. Inténtalo de nuevo.");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="font-headline-sm text-headline-sm text-text-primary">Resultados</h3>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            Introduce el resultado oficial de la Jornada {activeRound}
          </p>
        </div>
        <span
          className={cn(
            "flex items-center gap-1 rounded-full border px-2.5 py-1 font-label-badge text-[9px] uppercase tracking-[0.08em]",
            complete
              ? "border-status-paid/25 bg-status-paid/10 text-status-paid"
              : "border-status-pending/25 bg-status-pending/10 text-status-pending"
          )}
        >
          <Icon className="text-[12px]" filled name={complete ? "task_alt" : "pending_actions"} />
          {complete ? "Completo" : "Pendiente"}
        </span>
      </div>

      <div className="mt-3 space-y-3">
        {currentRound.matches.map((match) => {
          const key = match.id === "sevilla" ? "sevilla" : "betis";
          const score = result[key] ?? { home: 0, away: 0 };

          return (
            <article
              className="overflow-hidden rounded-2xl border border-border-subtle bg-surface-card"
              key={match.id}
            >
              <div className="flex items-center gap-1.5 border-b border-border-subtle px-4 py-2.5">
                <Icon className="text-[15px] text-primary" name="sports_soccer" />
                <p className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-primary">
                  {key === "sevilla" ? "Sevilla" : "Betis"}
                </p>
              </div>

              <div className="flex flex-col gap-3 p-4">
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-label-lg text-label-lg text-text-primary">
                      {match.home.short}
                    </p>
                    <p className="font-body-sm text-[10px] text-text-tertiary">Local</p>
                  </div>
                  <ScoreStepper
                    onChange={(value) => updateScore(key, "home", value)}
                    team={match.home.name}
                    value={score.home}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-label-lg text-label-lg text-text-primary">
                      {match.away.short}
                    </p>
                    <p className="font-body-sm text-[10px] text-text-tertiary">Visitante</p>
                  </div>
                  <ScoreStepper
                    onChange={(value) => updateScore(key, "away", value)}
                    team={match.away.name}
                    value={score.away}
                  />
                </div>
              </div>
            </article>
          );
        })}

        <article className="overflow-hidden rounded-2xl border border-primary/25 bg-surface-card">
          <div className="flex items-center gap-1.5 border-b border-border-subtle px-4 py-2.5">
            <Icon className="text-[15px] text-primary" filled name="compare_arrows" />
            <p className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-primary">
              Partido desempate
            </p>
          </div>

          <div className="p-4">
            <p className="font-label-lg text-label-lg text-text-primary">
              {thirdMatch.home.short} <span className="text-text-tertiary">vs</span>{" "}
              {thirdMatch.away.short}
            </p>
            <p className="mt-0.5 font-body-sm text-[11px] text-text-tertiary">
              {thirdMatch.kickoffLabel} · {thirdMatch.stadium}
            </p>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {picks.map((pick) => {
                const active = result.thirdPick === pick.value;

                return (
                  <button
                    aria-pressed={active}
                    className={cn(
                      "flex h-14 flex-col items-center justify-center rounded-xl border transition-colors",
                      active
                        ? "border-primary/50 bg-primary/15 text-primary"
                        : "border-border-subtle bg-surface-base text-text-secondary hover:border-border-prominent"
                    )}
                    key={pick.value}
                    onClick={() =>
                      setResult((previous) => ({ ...previous, thirdPick: pick.value }))
                    }
                    type="button"
                  >
                    <span className="font-score-display text-headline-sm leading-none">{pick.label}</span>
                    <span className="mt-1 font-label-badge text-[8px] uppercase tracking-[0.08em]">
                      {pick.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </article>
      </div>

      {!scoringEnabled ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-border-subtle bg-surface-card px-3 py-2.5">
          <Icon className="mt-0.5 text-[16px] text-text-tertiary" name="info" />
          <p className="font-body-sm text-[11px] text-text-secondary">
            Juego sin puntos: puedes guardar y probar resultados, pero no se calculan puntos ni se
            otorga el bote hasta que un administrador active la puntuación.
          </p>
        </div>
      ) : complete && preview ? (
        <div
          className={cn(
            "mt-3 flex items-start gap-2 rounded-xl border px-3 py-2.5",
            perfect
              ? "border-golden-ball/25 bg-golden-ball-subtle"
              : "border-border-subtle bg-surface-card"
          )}
        >
          <Icon
            className={cn("mt-0.5 text-[16px]", perfect ? "text-golden-ball" : "text-text-tertiary")}
            filled={Boolean(perfect)}
            name={perfect ? "emoji_events" : "info"}
          />
          <div className="min-w-0 flex-1">
            {perfect ? (
              <>
                <p className="font-label-md text-label-md text-golden-ball">
                  Ganador: {perfect.ticket.userName}
                </p>
                <p className="font-body-sm text-[11px] text-text-secondary">
                  Boleto perfecto: los dos marcadores exactos y el 1X2.
                </p>
              </>
            ) : (
              <>
                <p className="font-label-md text-label-md text-text-primary">
                  Nadie ha acertado los dos marcadores y el 1X2
                </p>
                <p className="font-body-sm text-[11px] text-text-secondary">
                  El bote se acumula para la próxima jornada. Mejor puntuación:{" "}
                  {preview.ticket.userName} ({preview.points} pts).
                </p>
              </>
            )}
          </div>
        </div>
      ) : null}

      <div className="mt-3 flex gap-2">
        <button
          className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary-container font-label-md text-label-md text-on-primary transition-opacity disabled:opacity-40"
          disabled={!complete || saving}
          onClick={handleSave}
          type="button"
        >
          <Icon className="text-[17px]" name="save" />
          Guardar resultado
        </button>
        {result.updatedAt ? (
          <button
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface-card px-3 font-label-md text-label-md text-text-secondary"
            onClick={handleClear}
            type="button"
          >
            <Icon className="text-[16px]" name="delete" />
            Borrar
          </button>
        ) : null}
      </div>

      <button
        className="mt-2 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-primary/25 bg-primary/5 font-label-md text-label-md text-primary transition-colors disabled:opacity-40"
        disabled={syncing}
        onClick={handleSyncLaLiga}
        type="button"
      >
        <Icon className="text-[16px]" name="sync" />
        {syncing ? "Sincronizando con LaLiga…" : "Importar resultados de LaLiga"}
      </button>

      <p className="mt-2 flex items-start gap-1.5 font-body-sm text-[10px] text-text-tertiary">
        <Icon className="mt-0.5 text-[13px]" name="info" />
        Solo se puntúa cuando están los tres resultados. El ganador es siempre el boleto con los
        dos marcadores exactos y el 1X2. Sesión de {session?.name ?? "admin"}.
      </p>

      <Toast message={toast} />
    </section>
  );
}
