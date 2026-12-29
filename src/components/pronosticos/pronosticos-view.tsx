"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { useFixturesVersion } from "@/hooks/use-fixtures-version";
import { useSession } from "@/hooks/use-session";
import { useStandings } from "@/hooks/use-standings";
import { useThirdMatch } from "@/hooks/use-third-match";
import { currentRound } from "@/lib/mock-data";
import { getTickets, TICKETS_EVENT } from "@/lib/shared-predictions";
import type { PredictionTicket, ThirdPick } from "@/lib/types";
import { cn } from "@/lib/utils";

const picks: ThirdPick[] = ["1", "X", "2"];

function formatSubmittedAt(value: string) {
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function ScorePair({ ticket }: { ticket: PredictionTicket }) {
  const sevilla = ticket.scores["sevilla"];
  const betis = ticket.scores["betis"];

  return (
    <div className={cn("mt-2 grid gap-1.5", betis ? "grid-cols-2" : "grid-cols-1")}>
      {sevilla ? (
        <div className="rounded-lg border border-border-subtle bg-surface-base px-2 py-1.5">
          <p className="font-label-badge text-[8px] uppercase tracking-[0.08em] text-text-tertiary">Sevilla</p>
          <p className="font-label-lg text-label-lg tabular-nums text-text-primary">
            {sevilla.home} - {sevilla.away}
          </p>
        </div>
      ) : null}
      {betis ? (
        <div className="rounded-lg border border-border-subtle bg-surface-base px-2 py-1.5">
          <p className="font-label-badge text-[8px] uppercase tracking-[0.08em] text-text-tertiary">Betis</p>
          <p className="font-label-lg text-label-lg tabular-nums text-text-primary">
            {betis.home} - {betis.away}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function PronosticosView() {
  useFixturesVersion();
  const { session } = useSession();
  const thirdMatch = useThirdMatch();
  const { roundData, winner, scoringEnabled } = useStandings();
  const [tickets, setTickets] = useState<PredictionTicket[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setTickets(getTickets());
      setReady(true);
    };

    sync();
    window.addEventListener(TICKETS_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(TICKETS_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const scoreByUser = useMemo(
    () => new Map((roundData?.scores ?? []).map((score) => [score.ticket.userId, score])),
    [roundData]
  );

  const sortedTickets = useMemo(
    () =>
      [...tickets].sort((left, right) => {
        if (left.userId === session?.id) return -1;
        if (right.userId === session?.id) return 1;
        return new Date(right.submittedAt).getTime() - new Date(left.submittedAt).getTime();
      }),
    [session?.id, tickets]
  );

  const myTicket = tickets.find((ticket) => ticket.userId === session?.id);
  const participants = 14;
  const progress = Math.min(100, Math.round((tickets.length / participants) * 100));
  const pickCounts = picks.map((pick) => ({
    pick,
    count: tickets.filter((ticket) => ticket.thirdPick === pick).length,
  }));

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-headline-md text-headline-md text-text-primary">Pronósticos</h2>
          <p className="mt-0.5 font-body-sm text-body-sm text-text-secondary">
            Boletos enviados para la Jornada {currentRound.number}
          </p>
        </div>
        <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 font-label-badge text-[9px] uppercase tracking-[0.08em] text-primary">
          {tickets.length}/{participants}
        </span>
      </div>

      <section className="relative mt-4 overflow-hidden rounded-2xl border border-border-subtle bg-surface-card p-5">
        <div className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-1.5">
            <Icon className="text-[16px] text-primary" filled name="fact_check" />
            <p className="font-label-badge text-[9px] uppercase tracking-[0.14em] text-text-secondary">
              Boletos recibidos
            </p>
          </div>
          <div className="mt-2 flex items-end justify-between gap-3">
            <p className="font-display-mobile text-display-mobile tabular-nums text-text-primary">
              {tickets.length}
              <span className="ml-1 font-headline-sm text-headline-sm text-text-tertiary">
                / {participants}
              </span>
            </p>
            <p className="pb-1 font-label-lg text-label-lg tabular-nums text-primary">{progress}%</p>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-elevated">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary-container to-primary"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-3 flex items-start gap-1.5 rounded-lg border border-golden-ball/15 bg-golden-ball-subtle px-3 py-2">
            <Icon className="mt-0.5 text-[15px] text-golden-ball" filled name="emoji_events" />
            <p className="font-body-sm text-[10px] text-on-surface-variant">
              Gana quien acierte los dos marcadores y el 1X2. El boleto completo no puede repetirse.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-border-subtle bg-surface-card p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <Icon className="text-[16px] text-primary" name="sports_soccer" />
            <p className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-text-secondary">
              Partido desempate
            </p>
          </div>
          <span className="truncate font-body-sm text-[10px] text-text-tertiary">
            {thirdMatch.kickoffLabel}
          </span>
        </div>
        <p className="mt-2 font-label-lg text-label-lg text-text-primary">
          {thirdMatch.home.short} <span className="text-text-tertiary">vs</span> {thirdMatch.away.short}
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {pickCounts.map((item) => (
            <div
              className="rounded-lg border border-border-subtle bg-surface-base px-2 py-2 text-center"
              key={item.pick}
            >
              <p className="font-headline-sm text-headline-sm text-primary">{item.pick}</p>
              <p className="font-body-sm text-[10px] text-text-tertiary">
                {item.count} {item.count === 1 ? "voto" : "votos"}
              </p>
            </div>
          ))}
        </div>
      </section>

      {roundData ? (
        <section className="mt-4 overflow-hidden rounded-2xl border border-border-subtle bg-surface-card">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <Icon className="text-[15px] text-status-paid" filled name="task_alt" />
              <p className="font-label-badge text-[9px] uppercase tracking-[0.1em] text-text-secondary">
                Resultado oficial · Jornada {roundData.round}
              </p>
            </div>
            {winner ? (
              <span className="flex items-center gap-1 rounded-full border border-golden-ball/30 bg-golden-ball-subtle px-2 py-0.5 font-label-badge text-[8px] uppercase tracking-[0.08em] text-golden-ball">
                <Icon className="text-[12px]" filled name="emoji_events" />
                Ganador
              </span>
            ) : (
              <span className="flex items-center gap-1 rounded-full border border-status-pending/25 bg-status-pending/10 px-2 py-0.5 font-label-badge text-[8px] uppercase tracking-[0.08em] text-status-pending">
                <Icon className="text-[12px]" name="savings" />
                Bote acumulado
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 p-4">
            <div className="rounded-lg border border-border-subtle bg-surface-base px-2 py-2 text-center">
              <p className="font-label-badge text-[8px] uppercase tracking-[0.08em] text-text-tertiary">
                Sevilla
              </p>
              <p className="font-headline-sm text-headline-sm tabular-nums text-text-primary">
                {roundData.result.sevilla
                  ? `${roundData.result.sevilla.home} - ${roundData.result.sevilla.away}`
                  : "—"}
              </p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-surface-base px-2 py-2 text-center">
              <p className="font-label-badge text-[8px] uppercase tracking-[0.08em] text-text-tertiary">
                Betis
              </p>
              <p className="font-headline-sm text-headline-sm tabular-nums text-text-primary">
                {roundData.result.betis
                  ? `${roundData.result.betis.home} - ${roundData.result.betis.away}`
                  : "—"}
              </p>
            </div>
            <div className="rounded-lg border border-primary/20 bg-primary/10 px-2 py-2 text-center">
              <p className="font-label-badge text-[8px] uppercase tracking-[0.08em] text-text-tertiary">
                1X2
              </p>
              <p className="font-headline-sm text-headline-sm text-primary">
                {roundData.result.thirdPick ?? "—"}
              </p>
            </div>
          </div>

          <div className="px-4 pb-4">
            {winner ? (
              <div className="flex items-start gap-2 rounded-lg border border-golden-ball/20 bg-golden-ball-subtle px-3 py-2">
                <Icon className="mt-0.5 text-[15px] text-golden-ball" filled name="crown" />
                <p className="font-body-sm text-[11px] text-on-surface-variant">
                  <span className="font-label-md text-label-md text-golden-ball">
                    {winner.name}
                  </span>{" "}
                  firma el boleto perfecto con {winner.points} pts y se lleva el bote.
                </p>
              </div>
            ) : (
              <div className="flex items-start gap-2 rounded-lg border border-border-subtle bg-surface-base px-3 py-2">
                <Icon className="mt-0.5 text-[15px] text-text-tertiary" name="info" />
                <p className="font-body-sm text-[11px] text-text-secondary">
                  Nadie acertó los dos marcadores y el 1X2. El bote se acumula para la próxima
                  jornada.
                </p>
              </div>
            )}
          </div>
        </section>
      ) : null}

      <div className="mt-4">
        {ready && !myTicket ? (
          <div className="flex items-center gap-3 rounded-xl border border-status-pending/20 bg-status-pending/5 px-3 py-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-status-pending/10 text-status-pending">
              <Icon className="text-[17px]" name="edit_note" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-label-md text-label-md text-text-primary">Aún no has enviado tu boleto</p>
              <p className="font-body-sm text-[11px] text-text-secondary">
                Elige tus marcadores y el 1X2 del desempate.
              </p>
            </div>
            <Link
              className="flex h-8 shrink-0 items-center rounded-lg bg-primary-container px-3 font-label-md text-label-md text-on-primary"
              href="/"
            >
              Hacer
            </Link>
          </div>
        ) : null}
      </div>

      <section className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-label-badge text-[10px] uppercase tracking-[0.12em] text-text-tertiary">
            Boletos enviados
          </h3>
          <span className="font-body-sm text-[11px] text-text-tertiary">Recarga al guardar</span>
        </div>

        <ul className="space-y-2">
          {sortedTickets.map((ticket) => {
            const isMe = ticket.userId === session?.id;
            const score = scoreByUser.get(ticket.userId);

            return (
              <li
                className={cn(
                  "rounded-xl border p-3",
                  isMe ? "border-primary/25 bg-primary/5" : "border-border-subtle bg-surface-card"
                )}
                key={ticket.id}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-label-badge text-[10px]",
                      isMe
                        ? "border-primary/30 bg-primary/15 text-primary"
                        : "border-border-prominent bg-surface-elevated text-text-primary"
                    )}
                  >
                    {ticket.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate font-label-lg text-label-lg text-text-primary">{ticket.userName}</p>
                      {isMe ? (
                        <span className="rounded-full bg-primary/15 px-1.5 py-0.5 font-label-badge text-[8px] uppercase tracking-[0.08em] text-primary">
                          Tú
                        </span>
                      ) : null}
                      {ticket.joker ? (
                        <Icon className="text-[13px] text-golden-ball" filled name="stars" />
                      ) : null}
                      {score?.perfect ? (
                        <span className="flex items-center gap-0.5 rounded-full border border-golden-ball/30 bg-golden-ball-subtle px-1.5 py-0.5 font-label-badge text-[8px] uppercase tracking-[0.06em] text-golden-ball">
                          <Icon className="text-[11px]" filled name="emoji_events" />
                          Perfecto
                        </span>
                      ) : null}
                    </div>
                    <p className="font-body-sm text-[10px] text-text-tertiary">
                      {formatSubmittedAt(ticket.submittedAt)}
                    </p>
                  </div>
                  {score && scoringEnabled ? (
                    <div
                      className={cn(
                        "shrink-0 rounded-lg border px-2.5 py-1 text-center",
                        score.perfect
                          ? "border-golden-ball/30 bg-golden-ball-subtle"
                          : "border-border-subtle bg-surface-base"
                      )}
                    >
                      <p
                        className={cn(
                          "font-headline-sm text-headline-sm leading-none tabular-nums",
                          score.perfect ? "text-golden-ball" : "text-text-primary"
                        )}
                      >
                        {score.points}
                      </p>
                      <p className="mt-0.5 font-label-badge text-[7px] uppercase tracking-[0.08em] text-text-tertiary">
                        pts
                      </p>
                    </div>
                  ) : null}
                  <div className="shrink-0 rounded-lg border border-primary/20 bg-primary/10 px-2.5 py-1 text-center">
                    <p className="font-headline-sm text-headline-sm leading-none text-primary">
                      {ticket.thirdPick}
                    </p>
                    <p className="mt-0.5 font-label-badge text-[7px] uppercase tracking-[0.08em] text-text-tertiary">
                      1X2
                    </p>
                  </div>
                </div>
                <ScorePair ticket={ticket} />
              </li>
            );
          })}
        </ul>
      </section>

      <p className="mt-4 text-center font-body-sm text-[10px] text-text-tertiary">
        Para cambiar tu boleto, edítalo en Jornada y vuelve a guardarlo.
      </p>
    </>
  );
}
