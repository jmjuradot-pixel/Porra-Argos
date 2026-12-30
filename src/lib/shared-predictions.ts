import { getActiveRoundNumber, getDefaultSecondMatch, getDefaultThirdMatch, getExtraMatches } from "./fixtures";
import { getSupabase, isSupabaseEnabled } from "./supabase";
import type { ExtraMatch, PredictionTicket, ThirdPick } from "./types";
import { clampScore } from "./utils";

export const TICKETS_EVENT = "porra-argos:tickets-change";
export const THIRD_MATCH_EVENT = "porra-argos:third-match-change";
export const SECOND_MATCH_EVENT = "porra-argos:second-match-change";

export function ticketsKey(round: number) {
  return `porra-argos:tickets:jornada-${round}`;
}

export function thirdMatchKey(round: number) {
  return `porra-argos:third-match-jornada-${round}`;
}

export function secondMatchKey(round: number) {
  return `porra-argos:second-match-jornada-${round}`;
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

/* -------------------------------------------------------------------------- */
/*                        Modo Supabase (caché en memoria)                    */
/* -------------------------------------------------------------------------- */

type ProfileEmbed = { name: string; initials: string };

type TicketRow = {
  id: string;
  user_id: string;
  round_number: number;
  scores: PredictionTicket["scores"];
  third_match_id: string;
  third_pick: ThirdPick;
  joker: string | null;
  submitted_at: string;
  profiles: ProfileEmbed | ProfileEmbed[] | null;
};

type ThirdMatchRow = {
  round_number: number;
  match_id: string;
  second_match_id?: string | null;
};

let ticketsCache: Record<number, PredictionTicket[]> | null = null;
let thirdMatchCache: Record<number, string> | null = null;
let secondMatchCache: Record<number, string> | null = null;

function rowToTicket(row: TicketRow): PredictionTicket {
  const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;

  return normalizeTicket({
    id: row.id,
    userId: row.user_id,
    userName: profile?.name ?? "Jugador",
    initials: profile?.initials ?? "??",
    scores: row.scores,
    thirdMatchId: row.third_match_id,
    thirdPick: row.third_pick,
    joker: row.joker,
    submittedAt: row.submitted_at,
  });
}

export async function hydrateTickets(): Promise<void> {
  const supabase = getSupabase();

  if (!supabase) {
    return;
  }

  const { data, error } = await supabase
    .from("tickets")
    .select(
      "id, user_id, round_number, scores, third_match_id, third_pick, joker, submitted_at, profiles(name, initials)"
    );

  if (error) {
    console.warn("[supabase] No se pudieron cargar los boletos:", error.message);
    return;
  }

  const grouped: Record<number, PredictionTicket[]> = {};

  for (const row of (data ?? []) as unknown as TicketRow[]) {
    const ticket = rowToTicket(row);
    grouped[row.round_number] ??= [];
    grouped[row.round_number].push(ticket);
  }

  ticketsCache = grouped;
  window.dispatchEvent(new Event(TICKETS_EVENT));
}

export async function hydrateThirdMatch(): Promise<void> {
  const supabase = getSupabase();

  if (!supabase) {
    return;
  }

  let rows: ThirdMatchRow[] | null = null;
  const withSecond = await supabase
    .from("third_match_overrides")
    .select("round_number, match_id, second_match_id");

  if (withSecond.error) {
    const fallback = await supabase
      .from("third_match_overrides")
      .select("round_number, match_id");
    if (fallback.error) {
      console.warn("[supabase] No se pudo cargar el partido desempate:", fallback.error.message);
      return;
    }
    rows = (fallback.data ?? []) as ThirdMatchRow[];
  } else {
    rows = (withSecond.data ?? []) as ThirdMatchRow[];
  }

  thirdMatchCache = Object.fromEntries(rows.map((row) => [row.round_number, row.match_id]));
  secondMatchCache = Object.fromEntries(
    rows
      .filter((row) => Boolean(row.second_match_id))
      .map((row) => [row.round_number, row.second_match_id as string])
  );
  window.dispatchEvent(new Event(THIRD_MATCH_EVENT));
  window.dispatchEvent(new Event(SECOND_MATCH_EVENT));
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
  if (isSupabaseEnabled()) {
    return ticketsCache?.[round] ?? [];
  }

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

export async function saveTicket(
  input: PredictionTicket
): Promise<{ ticket: PredictionTicket } | { error: string; duplicate?: PredictionTicket }> {
  const ticket = normalizeTicket(input);
  const round = getActiveRoundNumber();
  const duplicate = findDuplicate(ticket.scores, ticket.thirdPick, ticket.userId);

  if (duplicate) {
    return {
      error: `Ese boleto ya lo tiene ${duplicate.userName}.`,
      duplicate,
    };
  }

  const supabase = getSupabase();

  if (supabase) {
    const { error } = await supabase.from("tickets").insert({
      user_id: ticket.userId,
      round_number: round,
      scores: ticket.scores,
      third_match_id: ticket.thirdMatchId,
      third_pick: ticket.thirdPick,
      joker: ticket.joker,
      submitted_at: ticket.submittedAt,
    });

    if (error) {
      if (error.code === "23505") {
        return { error: "Ese boleto completo ya está registrado. Cambia un marcador o el 1X2." };
      }

      return { error: "No se pudo enviar el boleto. Inténtalo de nuevo." };
    }

    const stored: PredictionTicket = { ...ticket, id: `ticket-${ticket.userId}` };
    const current = ticketsCache?.[round] ?? [];
    ticketsCache = {
      ...(ticketsCache ?? {}),
      [round]: [...current.filter((item) => item.userId !== ticket.userId), stored],
    };
    window.dispatchEvent(new Event(TICKETS_EVENT));
    return { ticket: stored };
  }

  const tickets = getTickets().filter((item) => item.userId !== ticket.userId);
  window.localStorage.setItem(ticketsKey(round), JSON.stringify([...tickets, ticket]));
  window.dispatchEvent(new Event(TICKETS_EVENT));
  return { ticket };
}

export function getSelectedThirdMatch(): ExtraMatch {
  const extras = getExtraMatches();
  if (isSupabaseEnabled()) {
    const selectedId = thirdMatchCache?.[getActiveRoundNumber()];
    return extras.find((match) => match.id === selectedId) ?? getDefaultThirdMatch();
  }

  if (typeof window === "undefined") {
    return getDefaultThirdMatch();
  }

  const selectedId = window.localStorage.getItem(thirdMatchKey(getActiveRoundNumber()));
  return extras.find((match) => match.id === selectedId) ?? getDefaultThirdMatch();
}

export function getSelectedSecondMatchId(round = getActiveRoundNumber()): string | null {
  if (isSupabaseEnabled()) {
    return secondMatchCache?.[round] ?? null;
  }

  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(secondMatchKey(round));
}

export function getSelectedSecondMatch(): ExtraMatch {
  const extras = getExtraMatches();
  const thirdId = getSelectedThirdMatch().id;
  const selectedId = getSelectedSecondMatchId();

  return (
    (selectedId ? extras.find((match) => match.id === selectedId) : undefined) ??
    getDefaultSecondMatch(thirdId)
  );
}

export async function setSelectedThirdMatch(matchId: string): Promise<void> {
  const extras = getExtraMatches();
  const match = extras.find((candidate) => candidate.id === matchId);

  if (!match) {
    return;
  }

  const round = getActiveRoundNumber();
  const supabase = getSupabase();

  if (supabase) {
    const { error } = await supabase
      .from("third_match_overrides")
      .upsert({ round_number: round, match_id: match.id, updated_at: new Date().toISOString() });

    if (error) {
      throw new Error(error.message);
    }

    thirdMatchCache = { ...(thirdMatchCache ?? {}), [round]: match.id };
    window.dispatchEvent(new Event(THIRD_MATCH_EVENT));
    return;
  }

  window.localStorage.setItem(thirdMatchKey(round), match.id);
  window.dispatchEvent(new Event(THIRD_MATCH_EVENT));
}

export async function setSelectedSecondMatch(matchId: string): Promise<void> {
  const extras = getExtraMatches();
  const match = extras.find((candidate) => candidate.id === matchId);

  if (!match) {
    return;
  }

  const round = getActiveRoundNumber();
  const thirdId = getSelectedThirdMatch().id;
  const supabase = getSupabase();

  if (supabase) {
    const { error } = await supabase.from("third_match_overrides").upsert({
      round_number: round,
      match_id: thirdId,
      second_match_id: match.id,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      throw new Error(error.message);
    }

    secondMatchCache = { ...(secondMatchCache ?? {}), [round]: match.id };
    window.dispatchEvent(new Event(SECOND_MATCH_EVENT));
    return;
  }

  window.localStorage.setItem(secondMatchKey(round), match.id);
  window.dispatchEvent(new Event(SECOND_MATCH_EVENT));
}
