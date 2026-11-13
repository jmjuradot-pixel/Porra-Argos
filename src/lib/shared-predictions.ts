import { getActiveRoundNumber, getDefaultThirdMatch } from "./fixtures";
import { extraMatches } from "./mock-data";
import type { ExtraMatch, PredictionTicket, ThirdPick } from "./types";
import { clampScore } from "./utils";

export const TICKETS_EVENT = "porra-argos:tickets-change";
export const THIRD_MATCH_EVENT = "porra-argos:third-match-change";

export function ticketsKey(round: number) {
  return `porra-argos:tickets:jornada-${round}`;
}

export function thirdMatchKey(round: number) {
  return `porra-argos:third-match-jornada-${round}`;
}

const defaultThirdMatchId = getDefaultThirdMatch().id;

type TicketScores = PredictionTicket["scores"];

const seededTickets: PredictionTicket[] = [
  {
    id: "seed-juanillo",
    userId: "seed-juanillo",
    userName: "Juanillo",
    initials: "JU",
    scores: { "sevilla": { home: 2, away: 1 }, "betis": { home: 1, away: 1 } },
    thirdMatchId: defaultThirdMatchId,
    thirdPick: "1",
    joker: null,
    submittedAt: "2026-10-22T09:14:00.000Z",
  },
  {
    id: "seed-curro",
    userId: "seed-curro",
    userName: "Curro",
    initials: "CU",
    scores: { "sevilla": { home: 1, away: 0 }, "betis": { home: 2, away: 1 } },
    thirdMatchId: defaultThirdMatchId,
    thirdPick: "X",
    joker: "sevilla",
    submittedAt: "2026-10-22T10:02:00.000Z",
  },
  {
    id: "seed-bea",
    userId: "seed-bea",
    userName: "Bea",
    initials: "BE",
    scores: { "sevilla": { home: 3, away: 1 }, "betis": { home: 0, away: 0 } },
    thirdMatchId: defaultThirdMatchId,
    thirdPick: "2",
    joker: "betis",
    submittedAt: "2026-10-22T11:26:00.000Z",
  },
  {
    id: "seed-nano",
    userId: "seed-nano",
    userName: "Nano",
    initials: "NA",
    scores: { "sevilla": { home: 2, away: 0 }, "betis": { home: 1, away: 0 } },
    thirdMatchId: defaultThirdMatchId,
    thirdPick: "1",
    joker: null,
    submittedAt: "2026-10-22T12:08:00.000Z",
  },
  {
    id: "seed-diego",
    userId: "seed-diego",
    userName: "Diego",
    initials: "DI",
    scores: { "sevilla": { home: 1, away: 1 }, "betis": { home: 2, away: 2 } },
    thirdMatchId: defaultThirdMatchId,
    thirdPick: "X",
    joker: "betis",
    submittedAt: "2026-10-22T13:41:00.000Z",
  },
  {
    id: "seed-alba",
    userId: "seed-alba",
    userName: "Alba",
    initials: "AL",
    scores: { "sevilla": { home: 0, away: 0 }, "betis": { home: 1, away: 1 } },
    thirdMatchId: defaultThirdMatchId,
    thirdPick: "2",
    joker: null,
    submittedAt: "2026-10-22T15:19:00.000Z",
  },
  {
    id: "seed-rafa",
    userId: "seed-rafa",
    userName: "Rafa",
    initials: "RA",
    scores: { "sevilla": { home: 3, away: 0 }, "betis": { home: 2, away: 1 } },
    thirdMatchId: defaultThirdMatchId,
    thirdPick: "1",
    joker: "sevilla",
    submittedAt: "2026-10-22T16:55:00.000Z",
  },
  {
    id: "seed-paco",
    userId: "seed-paco",
    userName: "Paco",
    initials: "PA",
    scores: { "sevilla": { home: 2, away: 2 }, "betis": { home: 1, away: 2 } },
    thirdMatchId: defaultThirdMatchId,
    thirdPick: "2",
    joker: null,
    submittedAt: "2026-10-22T18:20:00.000Z",
  },
  {
    id: "seed-lucia",
    userId: "seed-lucia",
    userName: "Lucía",
    initials: "LU",
    scores: { "sevilla": { home: 1, away: 2 }, "betis": { home: 0, away: 1 } },
    thirdMatchId: defaultThirdMatchId,
    thirdPick: "X",
    joker: null,
    submittedAt: "2026-10-22T19:04:00.000Z",
  },
  {
    id: "seed-manu",
    userId: "seed-manu",
    userName: "Manu",
    initials: "MN",
    scores: { "sevilla": { home: 0, away: 1 }, "betis": { home: 2, away: 0 } },
    thirdMatchId: defaultThirdMatchId,
    thirdPick: "1",
    joker: "betis",
    submittedAt: "2026-10-22T20:17:00.000Z",
  },
  {
    id: "seed-sofi",
    userId: "seed-sofi",
    userName: "Sofi",
    initials: "SO",
    scores: { "sevilla": { home: 3, away: 2 }, "betis": { home: 1, away: 0 } },
    thirdMatchId: defaultThirdMatchId,
    thirdPick: "2",
    joker: null,
    submittedAt: "2026-10-23T07:33:00.000Z",
  },
  {
    id: "seed-guille",
    userId: "seed-guille",
    userName: "Guille",
    initials: "GU",
    scores: { "sevilla": { home: 2, away: 1 }, "betis": { home: 1, away: 2 } },
    thirdMatchId: defaultThirdMatchId,
    thirdPick: "X",
    joker: null,
    submittedAt: "2026-10-23T08:12:00.000Z",
  },
  {
    id: "seed-tere",
    userId: "seed-tere",
    userName: "Tere",
    initials: "TE",
    scores: { "sevilla": { home: 1, away: 0 }, "betis": { home: 1, away: 1 } },
    thirdMatchId: defaultThirdMatchId,
    thirdPick: "2",
    joker: "sevilla",
    submittedAt: "2026-10-23T09:46:00.000Z",
  },
];

function normalizeTicket(ticket: PredictionTicket): PredictionTicket {
  return {
    ...ticket,
    scores: Object.fromEntries(
      Object.entries(ticket.scores).map(([matchId, score]) => [
        matchId,
        { home: clampScore(score.home), away: clampScore(score.away) },
      ])
    ),
  };
}

function isTicket(value: unknown): value is PredictionTicket {
  if (!value || typeof value !== "object") {
    return false;
  }

  const ticket = value as PredictionTicket;
  return Boolean(
    ticket.id &&
      ticket.userId &&
      ticket.userName &&
      (ticket.scores?.["sevilla"] || ticket.scores?.["betis"]) &&
      (ticket.thirdPick === "1" || ticket.thirdPick === "X" || ticket.thirdPick === "2")
  );
}

export function ensureSeedTickets(round = getActiveRoundNumber()) {
  if (typeof window === "undefined") {
    return;
  }

  if (window.localStorage.getItem(ticketsKey(round)) === null && round === getActiveRoundNumber()) {
    window.localStorage.setItem(ticketsKey(round), JSON.stringify(seededTickets));
  }
}

export function getTicketsForRound(round: number): PredictionTicket[] {
  if (typeof window === "undefined") {
    return [];
  }

  ensureSeedTickets(round);

  try {
    const parsed = JSON.parse(window.localStorage.getItem(ticketsKey(round)) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isTicket).map(normalizeTicket) : [];
  } catch {
    return [];
  }
}

export function getTickets() {
  return getTicketsForRound(getActiveRoundNumber());
}

function sameScore(
  left: TicketScores[string] | undefined,
  right: TicketScores[string] | undefined
) {
  if (!left || !right) {
    return left === right;
  }

  return left.home === right.home && left.away === right.away;
}

function sameScores(left: TicketScores, right: TicketScores) {
  return (
    sameScore(left["sevilla"], right["sevilla"]) &&
    sameScore(left["betis"], right["betis"])
  );
}

export function findDuplicate(
  scores: TicketScores,
  thirdPick: ThirdPick,
  excludeUserId?: string
) {
  return getTickets().find(
    (ticket) =>
      ticket.userId !== excludeUserId &&
      ticket.thirdPick === thirdPick &&
      sameScores(ticket.scores, scores)
  );
}

export function saveTicket(input: PredictionTicket) {
  const ticket = normalizeTicket(input);
  const duplicate = findDuplicate(ticket.scores, ticket.thirdPick, ticket.userId);

  if (duplicate) {
    return {
      error: `Ese boleto ya lo tiene ${duplicate.userName}.`,
      duplicate,
    } as const;
  }

  const tickets = getTickets().filter((item) => item.userId !== ticket.userId);
  window.localStorage.setItem(ticketsKey(getActiveRoundNumber()), JSON.stringify([...tickets, ticket]));
  window.dispatchEvent(new Event(TICKETS_EVENT));
  return { ticket } as const;
}

export function getSelectedThirdMatch(): ExtraMatch {
  if (typeof window === "undefined") {
    return getDefaultThirdMatch();
  }

  const selectedId = window.localStorage.getItem(thirdMatchKey(getActiveRoundNumber()));
  return extraMatches.find((match) => match.id === selectedId) ?? getDefaultThirdMatch();
}

export function setSelectedThirdMatch(matchId: string) {
  const match = extraMatches.find((candidate) => candidate.id === matchId);

  if (!match) {
    return;
  }

  window.localStorage.setItem(thirdMatchKey(getActiveRoundNumber()), match.id);
  window.dispatchEvent(new Event(THIRD_MATCH_EVENT));
}
